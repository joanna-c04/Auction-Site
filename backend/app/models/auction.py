from app import db
import uuid
from enum import Enum as PyEnum
from sqlalchemy import Enum as SQLEnum
from datetime import datetime, timedelta, timezone

def generate_uuid():
    return str(uuid.uuid4())

class AuctionStatus(PyEnum):
    ACTIVE = "active"
    COMPLETED = "completed"
    PENDING = "pending"
    CANCELLED = "cancelled"

class Auction(db.Model):
    __tablename__ = 'auctions'
    id = db.Column(db.String(36), primary_key=True, default=generate_uuid)
    user_id = db.Column(db.String(36), db.ForeignKey('users.id'), nullable=False)
    expert_id = db.Column(db.String(36), db.ForeignKey('users.id'), nullable=True)     # Assigned expert
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text, nullable=True)
    image_url = db.Column(db.String(500), nullable=True)
    min_price = db.Column(db.Numeric(10, 2), nullable=False)
    duration = db.Column(db.Integer, nullable=False)  # Duration in days (max 5)
    condition = db.Column(db.String(50), nullable=True)
    category = db.Column(db.String(50), nullable=True)
    start_time = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    end_time = db.Column(db.DateTime, nullable=False)
    status = db.Column(SQLEnum(AuctionStatus), default=AuctionStatus.ACTIVE)

    # Relationships
    auth_requests = db.relationship('AuthenticationRequest', backref='auction', lazy=True)
    bids = db.relationship('Bid', backref='auction', lazy=True)
    transactions = db.relationship('Transaction', backref='auction', lazy=True)
    user = db.relationship('User', back_populates='auctions', foreign_keys=[user_id], overlaps="auctions")
    expert = db.relationship('User', back_populates='assigned_auctions', foreign_keys=[expert_id], overlaps="user, auctions")

    def __init__(self, user_id, title, description, image_url, min_price, duration, condition=None, category=None, expert_id=None):
        self.user_id = user_id
        self.title = title
        self.description = description
        self.image_url = image_url
        self.min_price = min_price
        self.duration = duration
        self.condition = condition
        self.category = category
        self.start_time = datetime.now(timezone.utc)
        self.end_time = (self.start_time + timedelta(days=duration)).replace(tzinfo=timezone.utc)
        self.expert_id = expert_id

    def is_open(self):
        if self.end_time.tzinfo is None:
            self.end_time = self.end_time.replace(tzinfo=timezone.utc)
        return datetime.now(timezone.utc) < self.end_time and self.status == AuctionStatus.ACTIVE

    def highest_bid(self):
        return max(self.bids, key=lambda bid: bid.amount, default=None)