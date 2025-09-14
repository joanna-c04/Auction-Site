from flask import request, Blueprint, jsonify
from flask_restful import Resource, Api
from app import db
from app.models.transaction import Transaction, TransactionType
from datetime import datetime, timedelta
from sqlalchemy import select
import logging

finance_bp = Blueprint('finance', __name__)
api = Api(finance_bp)

class GetStatsWeek(Resource):
    def get(self, yearWeek):
        totalListing, totalAuth, totalBid = 0,0,0
        if not yearWeek:
            return {"error": "week param needed (YYYY-WWW)"}, 400
        transactions = Transaction.query.all()
        if not transactions:
            return {"error": "failed to find transactions"}, 404
        for transaction in transactions:
            if transaction.created_at.strftime("%Y-W%V") == yearWeek:
                if transaction.type == TransactionType.LISTING_FEE:
                    totalListing += transaction.amount
                elif transaction.type == TransactionType.AUTH_FEE:
                     totalAuth += transaction.amount
                elif transaction.type == TransactionType.WINNING_BID:
                     totalBid += transaction.amount
        chartData = [
                        { "name": "Listing Fee", "value": float(totalListing)},
                        { "name": "Expert Fee", "value": float(totalAuth)},
                        { "name": "Bids", "value": float(totalBid)}
                    ]
        return chartData

api.add_resource(GetStatsWeek, '/getStatsWeek/<string:yearWeek>', methods=['GET'])
