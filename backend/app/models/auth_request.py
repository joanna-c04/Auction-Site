from app import db
import uuid
from enum import Enum as PyEnum
from sqlalchemy import Enum as SQLEnum
from datetime import datetime, timezone

def generate_uuid():
    return str(uuid.uuid4())

# WARNING: This table only allows values in the status field to be all uppercase otherwise it will throw an error
class AuthStatus(PyEnum):
    PENDING_MANAGER_ASSIGNMENT = "pending_manager_assignment"
    PENDING_EXPERT_APPROVAL = "pending_expert_approval"
    APPROVED = "approved"
    REJECTED = "rejected"

class AuthenticationRequest(db.Model):
    __tablename__ = 'auth_requests'
    id = db.Column(db.String(36), primary_key=True, default=generate_uuid)
    auction_id = db.Column(db.String(36), db.ForeignKey('auctions.id'), nullable=False)
    expert_id = db.Column(db.String(36), db.ForeignKey('users.id'))
    category = db.Column(db.String(50), nullable=False)
    status = db.Column(SQLEnum(AuthStatus), default=AuthStatus.PENDING_MANAGER_ASSIGNMENT)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    notes = db.Column(db.Text, nullable=True)

    # Relationships
    expert = db.relationship('User', foreign_keys=[expert_id])