from app import db
import uuid
from flask_login import UserMixin
from enum import Enum as PyEnum
from sqlalchemy import Enum as SQLEnum
from app.models.favourites import favourites

def generate_uuid():
    return str(uuid.uuid4())

# WARNING: This table only allows values in the role field to be all uppercase otherwise it will throw an error
class UserRole(PyEnum):
    USER = "user"
    EXPERT = "expert"
    MANAGER = "manager"

class User(UserMixin, db.Model):
    __tablename__ = 'users'
    id = db.Column(db.String(36), primary_key=True, default=generate_uuid)
    username = db.Column(db.String(100), nullable=False, unique=True)
    email = db.Column(db.String(100), nullable=False, unique=True)
    password = db.Column(db.String(255), nullable=False)
    role = db.Column(SQLEnum(UserRole), default=UserRole.USER)

    bids = db.relationship('Bid', backref='user', lazy=True)
    transactions = db.relationship('Transaction', backref='user', lazy=True)
    notifications = db.relationship('Notification', backref='user', lazy=True)
    availabilities = db.relationship('ExpertAvailability', backref='user', lazy=True)
    unavailable = db.Column(db.Boolean, default = False)
    expertise = db.relationship('Expertise', backref='user', lazy=True)
    favourites = db.relationship('Auction', secondary=favourites, backref='favourited_by')

    auctions = db.relationship('Auction', back_populates='user', foreign_keys='Auction.user_id', overlaps="auctions")
    assigned_auctions = db.relationship('Auction', back_populates='expert', foreign_keys='Auction.expert_id', overlaps="user, auctions")