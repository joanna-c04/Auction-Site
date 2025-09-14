import sys
import os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

"""
This script populates the database with necessary data for the AuctionApp to function.

Currently, it seeds the Category table with predefined categories and sets default fees.

Usage:
    Run this script to populate the database with initial categories and fees:
    $ python initialise_database.py
"""

from app import create_app, db  # Import Flask app and database instance
from app.models.expert import Category
from app.models.fees import Fees

app = create_app()

def default_categories():
    categories = ["furniture", "art", "clothes", "books", "toys", "jewellery", "other"]
    for name in categories:
        if not Category.query.filter_by(name=name).first():
            db.session.add(Category(name=name))
    db.session.commit()

def default_fees():
    if not Fees.query.first():
        db.session.add(Fees(listingFee=1, expertFee=5))
        db.session.commit()

# Array of populating functions
functions = [default_categories, default_fees]

def initialise_database():
    """Populate the database with initial data."""
    for func in functions:
        func()
    print("Database has been populated with initial data.")

if __name__ == "__main__":
    with app.app_context():  # Ensure you're in the app context
        initialise_database()  # Populate the database with initial data