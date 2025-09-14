from app import db
import uuid
from enum import Enum as PyEnum
from sqlalchemy import Enum as SQLEnum
from datetime import datetime, timezone

def generate_uuid():
    return str(uuid.uuid4())

class TransactionType(PyEnum):
    WINNING_BID = "winning_bid"
    AUTH_FEE = "auth_fee"
    LISTING_FEE = "listing_fee"

class TransactionMethod(PyEnum):
    CARD = "card"
    PAYPAL = "paypal"

class TransactionStatus(PyEnum):
    PENDING = "pending"
    COMPLETED = "completed"
    FAILED = "failed"

class Transaction(db.Model):
    __tablename__ = 'transactions'
    id = db.Column(db.String(36), primary_key=True, default=generate_uuid)
    user_id = db.Column(db.String(36), db.ForeignKey('users.id'), nullable=False)
    auction_id = db.Column(db.String(36), db.ForeignKey('auctions.id'), nullable=False)
    amount = db.Column(db.Numeric(10, 2), nullable=False)
    type = db.Column(SQLEnum(TransactionType), nullable=False)
    method = db.Column(SQLEnum(TransactionMethod), nullable=False)
    status = db.Column(SQLEnum(TransactionStatus), nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))