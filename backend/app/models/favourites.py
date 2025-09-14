from app import db

# Association table for the many-to-many relationship between User and Auction
favourites = db.Table(
    'favourites',
    db.Column('user_id', db.String, db.ForeignKey('users.id', ondelete='CASCADE'), primary_key=True),
    db.Column('auction_id', db.String, db.ForeignKey('auctions.id', ondelete='CASCADE'), primary_key=True)
)
