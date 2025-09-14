from flask import Blueprint, jsonify, request
from flask_restful import Resource, Api
from app.models.user import User, UserRole
from app.routes.expert_bp import fetch_user
from werkzeug.security import generate_password_hash, check_password_hash
from app import db
import logging

profile_bp = Blueprint("profile", __name__)
api = Api(profile_bp)

class UserProfile(Resource):
    def get(self, username):
        try:
            user = fetch_user(username)

            return {
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "email": user.email,
                    "role": user.role.value
                }
            }, 200
        except Exception as e:
            logging.error(f"Error fetching user profile for {username}: {e}")
            return {"error": "An error occurred while fetching the user profile"}, 500
        
class EditProfile(Resource):
    def post(self):
        pass
        
class GetRoles(Resource):
    def get(self):
        users = User.query.all()
        role_list = [{'user_id': user.id, 'username': user.username, 'role': user.role.value} for user in users]
        return {"roles": role_list}, 200

class ChangeRole(Resource):
    def post(self):
        data = request.json
        try:
            user_id = data["user_id"]
            role = data["role"]
        except (ValueError, TypeError) as e:
            logging.error(f"Invalid input: {e}")
            return {"error": "Invalid input."}, 400

        try:
            user = User.query.get(user_id)
            user.role = UserRole(role)
            db.session.commit()

            return {"message": "Role changed successfully", "new_role": user.role.value}, 201
        except Exception as e:
            db.session.rollback()
            logging.error(f"Error changing role: {e}")
            return {"error": "An error occurred while changing role"}, 500
        
class ChangeInfo(Resource):
    def post(self):
        data = request.json
        try:
            user_id = data["user_id"]
            email = data["email"]
            username = data["username"]
            current_password = data["current_password"]
            new_password = data["new_password"]
            confirm_password = data["confirm_password"]
        except (ValueError, TypeError) as e:
            logging.error(f"Invalid input: {e}")
            return jsonify({"error": "Invalid input."}), 400

        try:
            user = User.query.get(user_id)
            if email != "":
                user.email = email
            if username != "":
                user.username = username
            if current_password != "" and new_password != "" and confirm_password != "":
                if check_password_hash(user.password, current_password):
                    if new_password == confirm_password:
                        user.password = generate_password_hash(new_password)
                    elif new_password != confirm_password:
                        return {"error": "New password and confirm password dont match."}, 500
                elif not check_password_hash(user.password, current_password):
                    return {"error": "Current password is incorrect."}, 500
            db.session.commit()

            return {"message": "Profile editted successfully"}, 201
        except Exception as e:
            db.session.rollback()
            logging.error(f"Error editing profile: {e}")
            return {"error": "An error occurred while editting profile"}, 500

api.add_resource(UserProfile, '/profile/<string:username>', methods=['GET'])
api.add_resource(GetRoles, '/edit-roles', methods=['GET'])
api.add_resource(ChangeRole, '/change-role', methods=['POST'])
api.add_resource(ChangeInfo, '/edit-profile', methods=['POST'])
