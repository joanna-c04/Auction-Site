from app import db

# All expert related models
class ExpertAvailability(db.Model):
    __tablename__ = 'availabilities'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.String(36), db.ForeignKey('users.id'), nullable=False)
    start_time = db.Column(db.DateTime, nullable=False)  # Changed to DateTime
    end_time = db.Column(db.DateTime, nullable=False)    # Changed to DateTime

class Expertise(db.Model):
    __tablename__ = 'expertise'
    user_id = db.Column(db.String(36), db.ForeignKey('users.id'), primary_key=True)
    category_id = db.Column(db.Integer, db.ForeignKey('categories.id'), primary_key=True)
    category = db.relationship('Category')

class Category(db.Model):
    __tablename__ = 'categories'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), unique=True, nullable=False)