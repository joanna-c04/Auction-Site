from app import db
import uuid
from datetime import datetime, timedelta

def generate_uuid():
    return str(uuid.uuid4())

class Bid(db.Model):
    __tablename__ = 'bids'
    id = db.Column(db.String(36), primary_key=True, default=generate_uuid)
    auction_id = db.Column(db.String(36), db.ForeignKey('auctions.id'), nullable=False)
    user_id = db.Column(db.String(36), db.ForeignKey('users.id'), nullable=False)
    amount = db.Column(db.Numeric(10, 2), nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(datetime.timezone.utc))