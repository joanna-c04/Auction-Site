from flask import request, Blueprint, jsonify
from flask_restful import Resource, Api
from app import db
from app.models.user import User
from app.models.auction import Auction
import logging

favourites_bp = Blueprint('favourites', __name__)
api = Api(favourites_bp)

class AddFavourite(Resource):
    def post(self):
        data = request.json
        user = User.query.get(data.get('user_id'))
        auction = Auction.query.get(data.get('auction_id'))

        if not user or not auction:
            return {"error": "User or Auction not found"}, 404

        if auction not in user.favourites:
            user.favourites.append(auction)
            db.session.commit()

        return {"message": "Auction favourited successfully"}, 200

class RemoveFavourite(Resource):
    def post(self):
        data = request.json
        user = User.query.get(data.get('user_id'))
        auction = Auction.query.get(data.get('auction_id'))

        if not user or not auction:
            return {"error": "User or Auction not found"}, 404

        if auction in user.favourites:
            user.favourites.remove(auction)
            db.session.commit()

        return {"message": "Auction unfavourited successfully"}, 200

class GetFavourites(Resource):
    def get(self, user_id):
        user = User.query.get(user_id)

        if not user:
            return {"error": "User not found"}, 404

        favourites = [{"id": auction.id} for auction in user.favourites]
        return {"favs": favourites}, 200

api.add_resource(AddFavourite, '/favourite', methods=['POST'])
api.add_resource(RemoveFavourite, '/unfavourite', methods=['POST'])
api.add_resource(GetFavourites, '/favourites/<string:user_id>', methods=['GET'])
