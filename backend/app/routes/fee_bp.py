from flask import request, Blueprint, jsonify
from flask_restful import Resource, Api
from app import db
from app.models.fees import Fees
import logging

fee_bp = Blueprint('fee', __name__)
api = Api(fee_bp)

class GetFees(Resource):
    def get(self):
        feesDb = Fees.query.first()

        if not feesDb:
            return {"error": "Fees not found"}, 404

        fees = {"listingFee": feesDb.listingFee, "expertFee": feesDb.expertFee}
        return {"fees": fees}, 200

class EditListingFee(Resource):
    def post(self):
        data = request.json
        feesDb = Fees.query.first()
        newListingFee = data.get('newListing')
        if not feesDb:
            return {"error": "Fees not found"}, 404

        feesDb.listingFee = newListingFee
        db.session.commit()

        return {"message": "Listing fee updated successfully"}, 200

class EditExpertFee(Resource):
    def post(self):
        data = request.json
        feesDb = Fees.query.first()
        newExpertFee = data.get('newExpert')
        if not feesDb:
            return {"error": "Fees not found"}, 404

        feesDb.expertFee = newExpertFee
        db.session.commit()

        return {"message": "Expert fee updated successfully"}, 200

api.add_resource(GetFees, '/getFees', methods=['GET'])
api.add_resource(EditListingFee, '/editListingFee', methods=['POST'])
api.add_resource(EditExpertFee, '/editExpertFee', methods=['POST'])
