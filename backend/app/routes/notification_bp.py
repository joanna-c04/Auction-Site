from flask import Blueprint, jsonify, request
from flask_restful import Resource, Api
from app.models.notification import Notification, NotificationType
from app import db
import logging
from datetime import datetime, timezone

notification_bp = Blueprint('notification', __name__)
api = Api(notification_bp)

class GetUserNotifications(Resource):
    def get(self, user_id):
        try:
            notifications = Notification.query.filter_by(user_id=user_id).order_by(Notification.created_at.desc()).all()
            notifications_list = [{
                "id": notification.id,
                "message": notification.message,
                "type": notification.type.value,  # Convert enum to string
                "auction_id": notification.auction_id,
                "created_at": notification.created_at.isoformat()
            } for notification in notifications]

            return jsonify(notifications_list)
        except Exception as e:
            logging.error(f"Error fetching notifications for user {user_id}: {e}")
            return {"error": "An error occurred while fetching notifications"}, 500
        

class CreateNotification(Resource):
    def post(self):
        try:
            data = request.get_json()
            logging.info(f"Received data for new notification: {data}")
            
            # Map the type string to the NotificationType enum
            type_str = data['type'].lower()
            if type_str == 'outbid':
                notification_type = NotificationType.OUTBID
            elif type_str == 'win':
                notification_type = NotificationType.WIN
            elif type_str == 'auction_end':
                notification_type = NotificationType.AUCTION_END
            elif type_str == 'authentication':
                notification_type = NotificationType.AUTHENTICATION
            else:
                raise ValueError(f"Invalid notification type: {type_str}")

            notification = Notification(
                user_id=data['user_id'],
                auction_id=data['auction_id'],
                message=data['message'],
                type=notification_type
            )
            db.session.add(notification)
            db.session.commit()
            
            # Logging the notification creation
            logging.info(f"{datetime.now(timezone.utc)} - Notification ({notification.type.value}) sent to user: {notification.user_id}")
            print(f"{datetime.now(timezone.utc)} - Notification ({notification.type.value}) sent to user: {notification.user_id}")

            return {"message": "Notification created successfully"}, 201
        except ValueError as ve:
            logging.error(f"Error creating notification: {ve}")
            return {"error": str(ve)}, 400
        except Exception as e:
            logging.error(f"Error creating notification: {e}")
            return {"error": "An error occurred while creating the notification"}, 500

api.add_resource(GetUserNotifications, '/notifications/<string:user_id>')
api.add_resource(CreateNotification, '/create_notification')