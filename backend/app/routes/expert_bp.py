from flask import request, jsonify, Blueprint
from flask_restful import Resource, Api
from app.models.expert import ExpertAvailability, Expertise, Category
from app.models.user import User, UserRole
from app import db
from datetime import datetime, timezone, timedelta
import logging
from dateutil.relativedelta import relativedelta, SU

expert_bp = Blueprint('expert', __name__)
api = Api(expert_bp)

def fetch_user(username):
    user = User.query.filter_by(username=username).first()
    if not user:
        raise ValueError("User not found")
    return user

class ExpertAvailabilityResource(Resource):
    # Add expert availability
    def post(self):
        try:
            data = request.json
            logging.info(f"Received data: {data}")
            user = fetch_user(data["username"])
            
            user.unavailable = data.get("unavailable", False)

            now = datetime.now(timezone.utc)
            next_sunday = datetime.now(timezone.utc).date() + relativedelta(weekday=SU(+1))

            # delete all availabilities except the ones between now and next sunday (those can't be edited)
            ExpertAvailability.query.filter(
                ExpertAvailability.user_id == user.id,
                ~(
                    (ExpertAvailability.start_time >= now) & 
                    (ExpertAvailability.end_time <= next_sunday)
                )
            ).delete()

            new_availabilities_entries = []

            for slot in data["availabilities"]:
                # Parse the input times as local times
                start_time = datetime.fromisoformat(slot["start_time"])
                end_time = datetime.fromisoformat(slot["end_time"])

                # Convert to UTC only if they are naive (no timezone info)
                if start_time.tzinfo is None:
                    start_time = start_time.replace(tzinfo=timezone.utc)
                if end_time.tzinfo is None:
                    end_time = end_time.replace(tzinfo=timezone.utc)

                new_availabilities_entries.append(
                    ExpertAvailability(
                        user_id=user.id,
                        start_time=start_time,
                        end_time=end_time
                    )
                )
            
            db.session.bulk_save_objects(new_availabilities_entries)
            db.session.commit()

            return {"message": "Availability set successfully"}, 201
        except Exception as e:
            logging.error(f"Error setting availability: {e}")
            return {"error": str(e)}, 500

    # Get expert availability
    def get(self):
        username = request.args.get('username')
        user = fetch_user(username)
        availabilities = []

        for a in user.availabilities:
            slot = {
                "start_time": a.start_time.isoformat(),
                "end_time": a.end_time.isoformat()
            }
            availabilities.append(slot)
        
        return {
            "availability": availabilities,
            "unavailable": user.unavailable
        }, 200

class SetExpertise(Resource):
    def post(self):
        data = request.json
        Expertise.query.filter_by(user_id=data["user_id"]).delete()

        new_expertise_entries = [Expertise(user_id=data["user_id"], category_id=category_id) for category_id in data['category_ids']]
        db.session.bulk_save_objects(new_expertise_entries)
        db.session.commit()
        
        return {"message": "Expertise set successfully"}, 201

    def get(self):
        username = request.args.get('username')
        user = fetch_user(username)
        categories = []

        for e in user.expertise:
            categories.append(e.category.id)
        
        return {"categoriesOfExpertise": categories}, 200

class GetCategories(Resource):
    def get(self):
        try:
            categories = Category.query.all()
            if not categories:
                return {"error": "No categories found"}, 404
            return [{"id": c.id, "name": c.name} for c in categories], 200
        except Exception as e:
            logging.error(f"Error fetching categories: {e}")
            return {"error": "Could not fetch categories"}, 500

class GetAllExperts(Resource):
    def get(self):
        try:
            experts = User.query.filter_by(role=UserRole.EXPERT).all()
            expert_list = []
            current_time = datetime.now(timezone.utc)
            seven_days_from_now = current_time + timedelta(days=7)

            for expert in experts:
                categories = [e.category.name for e in expert.expertise]
                availabilities = [
                    {
                        "start_time": a.start_time.isoformat(),
                        "end_time": a.end_time.isoformat()
                    }
                    for a in expert.availabilities if a.end_time.astimezone(timezone.utc) > current_time and a.start_time.astimezone(timezone.utc) <= seven_days_from_now
                ]

                if availabilities:
                    expert_data = {
                        "id": expert.id,
                        "username": expert.username,
                        "categories": categories,
                        "availabilities": availabilities,
                        "next_availability": min(availabilities, key=lambda x: x["start_time"])["start_time"]
                    }
                    expert_list.append(expert_data)

            # Sort experts by their next availability
            expert_list.sort(key=lambda x: x["next_availability"])

            return {"experts": expert_list}, 200
        except Exception as e:
            logging.error(f"Error fetching experts: {e}")
            return {"error": "Could not fetch experts"}, 500

api.add_resource(ExpertAvailabilityResource, '/availability')
api.add_resource(SetExpertise, '/expertise')
api.add_resource(GetCategories, '/categories')
api.add_resource(GetAllExperts, '/experts')