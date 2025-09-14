from flask import request, Blueprint, jsonify
from flask_restful import Resource, Api
from flask_login import login_user, logout_user, login_required, current_user
from flask_cors import cross_origin
from werkzeug.security import generate_password_hash, check_password_hash
from app.models.user import User, UserRole
from app import db
import logging

user_auth_bp = Blueprint('user_auth', __name__)
api = Api(user_auth_bp)

class Login(Resource):
    def post(self):
        data = request.json

        email = data.get('email')
        password = data.get('password')
        user = User.query.filter_by(email=email).first()

        if not user or not check_password_hash(user.password, password):
            return {"error": "Invalid email or password"}, 401
        
        login_user(user)

        return {
            "message": "Logged in successfully",
            "user": {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "role": user.role.value
            }
        }, 200

class Logout(Resource):
    @login_required
    def post(self):
        logout_user()
        return {"message": "Logged out successfully"}, 200

class Register(Resource):
    def post(self):
        data = request.json

        email = data.get('email')
        username = data.get('username')
        password = data.get('password')
        role = data.get('role').lower()

        if role not in UserRole._value2member_map_:
            return {"error": "Invalid role"}, 400

        user_by_email = User.query.filter_by(email=email).first()
        user_by_username = User.query.filter_by(username=username).first()

        if user_by_email:
            return {"error": "Email already in use"}, 400
        elif user_by_username:
            return {"error": "Username already in use"}, 400
        else:
            try:
                new_user = User(
                    email=email,
                    username=username,
                    password=generate_password_hash(password),
                    role=UserRole(role)
                )
                db.session.add(new_user)
                db.session.commit()

                login_user(new_user)

                return {"message": "User registered successfully"}, 201
            except Exception as e:
                db.session.rollback()
                logging.error(f"Error registering user: {e}")
                return {"error": "An error occurred while registering the user"}, 500

class CurrentUserInfo(Resource):
    @cross_origin(supports_credentials=True)
    def get(self):
        if not current_user.is_authenticated:
            return {"user": None}
        
        return {
            "user": {
                "id": current_user.id,
                "username": current_user.username,
                "email": current_user.email,
                "role": current_user.role.value
            }
        }

api.add_resource(Login, '/login', methods=['POST'])
api.add_resource(Logout, '/logout', methods=['POST'])
api.add_resource(Register, '/register', methods=['POST'])
api.add_resource(CurrentUserInfo, '/current_user', methods=['GET'])