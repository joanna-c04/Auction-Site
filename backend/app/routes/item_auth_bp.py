from flask import request, Blueprint, jsonify
from flask_restful import Resource, Api
from flask_cors import cross_origin
from app.models.auth_request import AuthenticationRequest, AuthStatus
from app.models.auction import Auction
from app.models.user import User
from app import db
import logging

item_auth_bp = Blueprint('item_auth', __name__)
api = Api(item_auth_bp)

class RequestAuthentication(Resource):
    @cross_origin()
    def put(self, auction_id, category):
        """API for users to request authentication of an auction item"""
        try:
            auth_request = AuthenticationRequest(
                auction_id=auction_id,
                status=AuthStatus.PENDING_MANAGER_ASSIGNMENT,
                category=category
            )
            db.session.add(auth_request)
            db.session.commit()

            return {"message": "Authentication request submitted. Awaiting expert approval."}
        except Exception as e:
            db.session.rollback()
            logging.error(f"Error requesting authentication for auction_id {auction_id}: {e}")
            return {"error": str(e)}, 500

class GetAuthStatus(Resource):
    @cross_origin()
    def get(self, auction_id):
        """API to get authentication status of an auction item"""
        try:
            auth_request = AuthenticationRequest.query.filter_by(auction_id=auction_id).first()

            if not auth_request:
                return {"status": "Unknown"}

            return {"status": auth_request.status.value}
        except Exception as e:
            logging.error(f"Error fetching authentication status for auction_id {auction_id}: {e}")
            return {"error": str(e)}, 500

class GetAllAuthRequests(Resource):
    @cross_origin()
    def get(self):
        """API to get all authentication requests"""
        try:
            auth_requests = AuthenticationRequest.query.all()
            return jsonify([{
                "id": auth_request.id,
                "category": auth_request.category,
                "auction_id": auth_request.auction_id,
                "expert_id": auth_request.expert_id,
                "status": auth_request.status.value,
                "created_at": auth_request.created_at
            } for auth_request in auth_requests])
        except Exception as e:
            logging.error(f"Error fetching authentication requests: {e}")
            return {"error": str(e)}, 500

class ApproveAuthRequest(Resource):
    @cross_origin()
    def put(self, id):
        try:
            auth_request = AuthenticationRequest.query.get(id)
            if not auth_request:
                return {"error": "Authentication request not found"}, 404
            auth_request.status = AuthStatus.APPROVED
            db.session.commit()
            return {"message": "Authentication request approved"}
        except Exception as e:
            db.session.rollback()
            logging.error(f"Error approving authentication request {id}: {e}")
            return {"error": str(e)}, 500

class RejectAuthRequest(Resource):
    @cross_origin()
    def put(self, id):
        try:
            auth_request = AuthenticationRequest.query.get(id)
            if not auth_request:
                return {"error": "Authentication request not found"}, 404
            auth_request.status = AuthStatus.REJECTED
            db.session.commit()
            return {"message": "Authentication request rejected"}
        except Exception as e:
            db.session.rollback()
            logging.error(f"Error rejecting authentication request {id}: {e}")
            return {"error": str(e)}, 500
        
class AssignToExpert(Resource):
    @cross_origin()
    def post(self):
        data = request.get_json()
        auction_id = data.get('auction_id')
        user_id = data.get('user_id')
        try:
            auth_request = AuthenticationRequest.query.filter_by(auction_id=auction_id).first()
            if not auth_request:
                return {"error": "Authentication request not found"}, 404
            auth_request.status = AuthStatus.PENDING_EXPERT_APPROVAL
            auth_request.expert_id = user_id
            user = User.query.get(user_id)
            auction = Auction.query.get(auction_id)
            if auction not in user.assigned_auctions:
                user.assigned_auctions.append(auction)
            db.session.commit()
            return {"message": "Successfully assigned auction to expert", "auth_request": auth_request.id}, 200
        except Exception as e:
            db.session.rollback()
            logging.error(f"Error assigning auction to expert {auction_id}: {e}")
            return {"error": str(e)}, 500

class AssignToExpertWithAI(Resource):
    @cross_origin()
    def post(self):
        data = request.get_json()
        auction_id = data.get('auction_id')
        experts = data.get('experts')
        expert_items = {}

        if len(experts) == 0:
            return {"message": "Unable to assign item. There are currently no available experts in that category."}, 404

        try:
            auth_request = AuthenticationRequest.query.filter_by(auction_id=auction_id).first()
            if not auth_request:
                return {"error": "Authentication request not found"}, 404
            
            # load expert_items with amount of items currently assigned to each expert with expertise in auction's category
            for expert in experts:
                print(expert['id'])
                user = User.query.get(expert['id'])
                expert_assigned_items = len(user.assigned_auctions)
                expert_items[expert['id']] = expert_assigned_items
            
            # Sorts experts in category by:
            # 1. Earliest next availability
            # 2. Fewest number of items assigned (that way we don't bombard a single expert with a bunch of items)
            sorted_experts = sorted(
                experts, 
                key=lambda x: (x['next_availability'], expert_items[x['id']])
            )
            
            auth_request.status = AuthStatus.PENDING_EXPERT_APPROVAL
            expert_id = sorted_experts[0]['id']
            auth_request.expert_id = expert_id
            user = User.query.get(expert_id)
            auction = Auction.query.get(auction_id)
            user.assigned_auctions.append(auction)
            db.session.commit()
            return {"message": "Successfully assigned auction to expert: " + sorted_experts[0]['username'] + " with AI", "auth_request": auth_request.id}, 200
        except Exception as e:
            db.session.rollback()
            logging.error(f"Error assigning auction to expert {auction_id}: {e}")
            return {"error": str(e)}, 500

api.add_resource(RequestAuthentication, '/request_authentication/<string:auction_id>/<string:category>', methods=['PUT'])
api.add_resource(GetAuthStatus, '/auth_status/<string:auction_id>', methods=['GET'])
api.add_resource(GetAllAuthRequests, '/auth_requests', methods=['GET'])
api.add_resource(ApproveAuthRequest, '/auth_requests/<string:id>/approve', methods=['PUT'])
api.add_resource(RejectAuthRequest, '/auth_requests/<string:id>/reject', methods=['PUT'])
api.add_resource(AssignToExpert, '/assign_to_expert', methods=['POST'])
api.add_resource(AssignToExpertWithAI, '/assign_to_expert_with_ai', methods=['POST'])