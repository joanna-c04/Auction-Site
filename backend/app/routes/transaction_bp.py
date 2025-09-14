from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from flask_restful import Resource, Api
from app.models.auction import Auction, AuctionStatus
from app.models.transaction import Transaction, TransactionType, TransactionMethod, TransactionStatus
from app.models.fees import Fees
from app import db
import logging
from decimal import Decimal, ROUND_HALF_UP

transaction_bp = Blueprint('transaction_bp', __name__)
api = Api(transaction_bp)

class ProcessCheckout(Resource):
    @login_required
    def post(self):
        logging.info(f"Received {request.method} request at /checkout")
        data = request.get_json()
        auction_id = data.get('auction_id')
        
        if not auction_id:
            return {"error": "auction_id is required"}, 400

        auction = Auction.query.filter_by(id=auction_id).first()
        
        if not auction:
            return {"error": "Auction not found"}, 404

        highest_bid = auction.highest_bid()

        if auction.status != AuctionStatus.PENDING:
            return {"error": "Auction is not pending"}, 400

        if not highest_bid or highest_bid.user_id != current_user.id:
            return {"error": "You are not the highest bidder"}, 403

        try:
            transaction = Transaction(
                user_id=current_user.id,
                auction_id=auction.id,
                amount=highest_bid.amount,
                type=TransactionType.WINNING_BID,
                method=TransactionMethod.CARD,
                status=TransactionStatus.PENDING
            )

            db.session.add(transaction)
            db.session.commit()

            # Since payment is simulated, we can mark the transaction and auction as completed
            transaction.status = TransactionStatus.COMPLETED
            auction.status = AuctionStatus.COMPLETED

            # Fetch fees
            fees = Fees.query.first()
            if not fees:
                raise Exception("Fees not configured")

            # Calculate and round AUTH_FEE amount
            auth_fee_amount = (highest_bid.amount * (Decimal(fees.expertFee) / 100)).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
            # Create AUTH_FEE transaction
            auth_fee_transaction = Transaction(
                user_id=current_user.id,
                auction_id=auction.id,
                amount=auth_fee_amount,
                type=TransactionType.AUTH_FEE,
                method=TransactionMethod.CARD,
                status=TransactionStatus.COMPLETED
            )
            db.session.add(auth_fee_transaction)

            # Calculate and round LISTING_FEE amount
            listing_fee_amount = (highest_bid.amount * (Decimal(fees.listingFee) / 100)).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
            # Create LISTING_FEE transaction
            listing_fee_transaction = Transaction(
                user_id=current_user.id,
                auction_id=auction.id,
                amount=listing_fee_amount,
                type=TransactionType.LISTING_FEE,
                method=TransactionMethod.CARD,
                status=TransactionStatus.COMPLETED
            )
            db.session.add(listing_fee_transaction)

            db.session.commit()

            return {"message": "Transaction created successfully", "transaction_id": transaction.id}, 201
        except Exception as e:
            logging.error(f"Error processing checkout for auction_id {auction_id}: {e}")
            db.session.rollback()
            return {"error": "An error occurred while processing the transaction"}, 500

api.add_resource(ProcessCheckout, '/checkout')