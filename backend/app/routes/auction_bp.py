from flask import Blueprint, request, jsonify
from flask_restful import Resource, Api
from app.models.auction import Auction
from app.models.bid import Bid
from app import db
from datetime import datetime, timezone
import logging

auction_bp = Blueprint('auction', __name__)
api = Api(auction_bp)

# Convert naive datetime to UTC-aware
def make_aware(dt):
    return dt.replace(tzinfo=timezone.utc) if dt.tzinfo is None else dt

class UploadAuction(Resource):
    def post(self):
        data = request.json
        try:
            duration = int(data["duration"])
            min_price = float(data["min_price"])
        except (ValueError, TypeError) as e:
            logging.error(f"Invalid input: {e}")
            return {"error": "Invalid input. Duration must be an integer and price must be a number."}, 400

        if not data.get("title") or not data.get("min_price") or not data.get("duration"):
            return {"error": "Missing required fields"}, 400

        if duration > 5:
            return {"error": "Duration cannot exceed 5 days"}, 400

        try:
            new_auction = Auction(
                user_id=data["user_id"],
                title=data["title"],
                description=data.get("description", ""),
                image_url=data.get("image_url", ""),
                min_price=min_price,
                duration=duration,
                condition=data.get("condition", ""),
                category=data.get("category", ""),
                expert_id=""
            )

            db.session.add(new_auction)
            db.session.commit()

            return {"message": "Item listed successfully", "auction_id": new_auction.id}, 201
        except Exception as e:
            db.session.rollback()
            logging.error(f"Error creating auction: {e}")
            return {"error": "An error occurred while creating the auction"}, 500

class GetAuctionDetails(Resource):
    def get(self, auction_id):
        now = datetime.now(timezone.utc)
        try:
            auction = Auction.query.get(auction_id)
            if not auction:
                return {"error": "Item not found"}, 404

            highest_bid = auction.highest_bid()
            highest_bid_amount = str(highest_bid.amount) if highest_bid else None  # Convert Decimal to string

            bids = [{
                "user_id": bid.user_id,
                "username": bid.user.username,
                "amount": str(bid.amount),  # Convert Decimal to string
                "created_at": bid.created_at.isoformat()  # Ensure created_at is in ISO 8601 format
            } for bid in auction.bids]

            return {
                "id": auction.id,
                "user_id": auction.user_id,
                "title": auction.title,
                "description": auction.description,
                "image_url": auction.image_url,
                "min_price": str(auction.min_price),  # Convert Decimal to string
                "highest_bid": highest_bid_amount,
                "highest_bidder": auction.highest_bid().user_id if auction.highest_bid() else None,
                "duration": auction.duration,
                "end_time": auction.end_time.isoformat(),  # Ensure end_time is in ISO 8601 format
                "username": auction.user.username,
                "condition": auction.condition,
                "category": auction.category,
                "status": auction.status.value,
                "bids": bids
            }, 200
        except Exception as e:
            logging.error(f"Error fetching auction {auction_id}: {e}")
            return {"error": "An error occurred while fetching the auction"}, 500

class GetAuctionCategory(Resource):
    def get(self, auction_id):
        try:
            auction = Auction.query.get(auction_id)
            if not auction:
                return {"error": "Item not found"}, 404
            
            return { "category": auction.category, }, 200
        except Exception as e:
            logging.error(f"Error fetching auction category {auction_id}: {e}")
            return {"error": "An error occurred while fetching the auction's category"}, 500

class GetAuctions(Resource):
    def get(self):
        category = request.args.get('category')  # Get the 'category' parameter from the query string
        status = request.args.get('status', 'active').upper()  # Get the 'status' parameter from the query string, default to 'active' if not provided
        search = request.args.get('search')  # Get the 'search' parameter from the query string
        user_id = request.args.get('user_id')  # Get the 'user_id' parameter from the query string

        if status not in ['ACTIVE', 'COMPLETED', 'PENDING', 'ALL']:
            return {"error": "Invalid status parameter. Allowed values are 'active', 'completed', 'pending', and 'all'."}, 400

        try:
            # Start building the query by filtering auctions based on the provided status
            query = Auction.query

            if status != 'ALL':
                query = query.filter(Auction.status == status)

            # If a category is provided, further filter the auctions to include only those in the specified category
            if category:
                query = query.filter(Auction.category == category)

            # If a search is provided, further filter the auctions to include only those with titles containing the search
            if search:
                query = query.filter(Auction.title.ilike(f'%{search}%'))

            # If status is ACTIVE and a user ID is provided, filter auctions to include only those whose associated user ID matches the provided user ID
            if status == 'ACTIVE' and user_id:
                query = query.filter(Auction.user_id == user_id)

            # If status is PENDING, filter auctions where the highest bidder's user ID matches the provided user ID
            if status == 'PENDING' and user_id:
                subquery = db.session.query(Bid.auction_id, db.func.max(Bid.amount).label('max_amount')).group_by(Bid.auction_id).subquery()
                query = query.join(subquery, Auction.id == subquery.c.auction_id).join(Bid, (Bid.auction_id == Auction.id) & (Bid.amount == subquery.c.max_amount)).filter(Bid.user_id == user_id)

            # If status is COMPLETED, filter auctions where the highest bidder's user ID matches the provided user ID
            if status == 'COMPLETED' and user_id:
                subquery = db.session.query(Bid.auction_id, db.func.max(Bid.amount).label('max_amount')).group_by(Bid.auction_id).subquery()
                query = query.join(subquery, Auction.id == subquery.c.auction_id).join(Bid, (Bid.auction_id == Auction.id) & (Bid.amount == subquery.c.max_amount)).filter(Bid.user_id == user_id)

            # Execute the query to get the list of auctions
            auctions = query.all()

            # Build the response list of auctions with the required fields
            auctions_list = [{
                "id": auction.id,
                "title": auction.title,
                "description": auction.description,
                "image_url": auction.image_url,
                "min_price": str(auction.min_price),  # Convert Decimal to string
                "highest_bid": str(auction.highest_bid().amount) if auction.highest_bid() else None,  # Convert Decimal to string
                "highest_bidder": auction.highest_bid().user_id if auction.highest_bid() else None,
                "end_time": auction.end_time.isoformat(),  # Ensure end_time is in ISO 8601 format
                "username": auction.user.username,
                "condition": auction.condition,
                "category": auction.category,
                "num_bids": len(auction.bids)  # Add the number of bids
            } for auction in auctions]

            # Return the list of auctions as a JSON response
            return {"auctions": auctions_list}, 200
        except Exception as e:
            # Log any errors that occur and return an error response
            logging.error(f"Error fetching auctions: {e}")
            return {"error": "An error occurred while fetching auctions"}, 500

api.add_resource(UploadAuction, '/upload_auction', methods=['POST'])
api.add_resource(GetAuctions, '/auctions', methods=['GET'])
api.add_resource(GetAuctionDetails, '/auctions/<string:auction_id>', methods=['GET'])
api.add_resource(GetAuctionCategory, '/auctions/category/<string:auction_id>', methods=['GET'])