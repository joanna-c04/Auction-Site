from flask import Blueprint, request, jsonify
from flask_restful import Resource, Api
from app import db, socketio
from app.models.bid import Bid
from app.models.auction import Auction
from app.models.notification import Notification
from datetime import datetime, timezone
from decimal import Decimal, InvalidOperation
import logging

bid_bp = Blueprint('bid', __name__)
api = Api(bid_bp)

class PlaceBid(Resource):
    def post(self):
        data = request.get_json()
        auction_id = data.get('auction_id')
        user_id = data.get('user_id')
        amount = data.get('amount')

        if not auction_id or not user_id or not amount:
            return {'message': 'Missing required fields'}, 400

        auction = Auction.query.get(auction_id)
        if not auction:
            return {'message': 'Auction not found'}, 404

        if auction.user_id == user_id:
            return {'message': 'Owners cannot bid on their own auctions'}, 400

        if not auction.is_open():
            return {'message': 'Auction is closed'}, 400

        try:
            amount = Decimal(amount)
        except InvalidOperation:
            return {'message': 'Invalid bid amount'}, 400

        highest_bid = max(auction.bids, key=lambda bid: bid.amount, default=None)
        if highest_bid and amount <= highest_bid.amount:
            return {'message': 'Bid must be higher than the current highest bid'}, 400

        if amount < auction.min_price:
            return {'message': 'Bid must be at least the minimum price'}, 400

        new_bid = Bid(
            auction_id=auction_id,
            user_id=user_id,
            amount=amount,
            created_at=datetime.now(timezone.utc)
        )
        db.session.add(new_bid)
        db.session.commit()

        if highest_bid and highest_bid.user_id != user_id:
            notification = Notification(
                user_id=highest_bid.user_id,
                auction_id=auction_id,  # Include auction_id in the notification
                message=f'You have been outbid on auction "{auction.title}".',
                type='OUTBID',  # Set the notification type to 'outbid'
            )
            db.session.add(notification)
            db.session.commit()
            socketio.emit('outbid_notification', {
                'auction_id': auction_id,
                'user_id': highest_bid.user_id,
                'message': notification.message,
                'type': notification.type.value
            })

            # Log and print the outbid notification
            log_message = f'Outbid notification sent to user: {highest_bid.user_id}'
            logging.info(log_message)
            print(log_message)

        socketio.emit('new_bid', {'auction_id': auction_id, 'user_id': user_id, 'amount': str(amount)})

        return {'message': 'Bid placed successfully'}, 201

class BidHistory(Resource):
    def get(self, auction_id):
        bids = Bid.query.filter_by(auction_id=auction_id).order_by(Bid.created_at.desc()).all()
        bid_list = [{'id': bid.id, 'user_id': bid.user_id, 'amount': str(bid.amount), 'created_at': bid.created_at} for bid in bids]
        return jsonify(bid_list)
    
api.add_resource(PlaceBid, '/place_bid')
api.add_resource(BidHistory, '/bid_history/<string:auction_id>')