from app import db
import uuid
from enum import Enum as PyEnum
from sqlalchemy import Enum as SQLEnum
from datetime import datetime, timezone

def generate_uuid():
    return str(uuid.uuid4())

class NotificationType(PyEnum):
    OUTBID = "outbid"
    WIN = "win"
    AUCTION_END = "auction_end"
    AUTHENTICATION = "authentication"

class NotificationStatus(PyEnum):
    UNREAD = "unread"
    READ = "read"

class Notification(db.Model):
    __tablename__ = 'notifications'
    id = db.Column(db.String(36), primary_key=True, default=generate_uuid)
    user_id = db.Column(db.String(36), db.ForeignKey('users.id'), nullable=False)
    auction_id = db.Column(db.String(36), db.ForeignKey('auctions.id'), nullable=True) # Set to nullable=True for potential message notifications
    message = db.Column(db.Text, nullable=False)
    type = db.Column(SQLEnum(NotificationType), nullable=False)
    status = db.Column(SQLEnum(NotificationStatus), nullable=False, default=NotificationStatus.UNREAD)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))