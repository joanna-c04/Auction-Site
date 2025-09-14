from app import db

class Fees(db.Model):
    __tablename__ = 'fees'
    id = db.Column(db.Integer, primary_key=True)
    listingFee = db.Column(db.Float, nullable=False)
    expertFee = db.Column(db.Float, nullable=False)
