import sys
import os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

"""
Automated Auction and Authentication Request Insertion Script

This script populates the database with auction listings and authentication requests 
for users with the role 'USER'. Each user will receive exactly four auctions:
- Three of these auctions will submit an authentication request.
- One auction will not submit an authentication request.

Key Features:
- Selects all users with the 'USER' role from the database.
- Generates four unique auctions per user, with randomised details.
- Three out of the four auctions will have an authentication request assigned.
- Assigns a random image from a predefined set of URLs.
- Ensures variety in auction categories, conditions, and durations.

Prerequisites:
- Ensure there is at least one user with the 'USER' role in the database (or just run auto_registration.py).

Usage:
1. Ensure the database schema is up to date by running:
   flask db upgrade

2. Execute this script:
   python generate_auctions.py

3. Upon completion, all users with the 'USER' role will have four auctions,
   and authentication requests will be correctly assigned.
"""

import random
import decimal
from sqlalchemy.orm import sessionmaker
from sqlalchemy import create_engine
from app.models.auction import Auction
from app.models.auth_request import AuthenticationRequest, AuthStatus
from app.models.user import User, UserRole
from app.models.expert import Category

# Connect to the database
DATABASE_URL = "sqlite:///../instance/app.db"
engine = create_engine(DATABASE_URL)
Session = sessionmaker(bind=engine)
session = Session()

# Sample auction titles and descriptions
auction_samples = [
    {"title": "Vintage Watch", "description": "A classic vintage watch in mint condition."},
    {"title": "Rare Painting", "description": "An exclusive 19th-century painting by an unknown artist."},
    {"title": "Signed Football Jersey", "description": "A football jersey signed by a famous player."},
    {"title": "Antique Vase", "description": "An elegant porcelain vase from the 18th century."},
    {"title": "Limited Edition Sneakers", "description": "Exclusive sneakers, highly collectible."},
    {"title": "Classic Vinyl Record", "description": "Original pressing of a legendary album."},
]

# Image URLs provided
image_urls = [
    "https://i.ytimg.com/vi/sxrzdev5l3A/maxresdefault.jpg",
    "https://i.pinimg.com/236x/50/d1/58/50d158b1490104b3e20058cd9fc9e396.jpg",
    "https://i.ytimg.com/vi/k5_zJBQoUF0/mqdefault.jpg",
    "https://en.meming.world/images/en/7/7f/Polish_Jerry.jpg",
    "https://i.ytimg.com/vi/wVcTqW-UZGY/maxresdefault.jpg",
]

# Fetch all users with role USER
users = session.query(User).filter(User.role == UserRole.USER).all()

# Fetch all categories
categories = session.query(Category).all()
category_names = [category.name for category in categories]

# Generate four auctions per user
for user in users:
    print(f"📌 Creating auctions for user: {user.username} ({user.id})")

    auctions = []
    for i in range(4):
        auction_data = random.choice(auction_samples)
        auction = Auction(
            user_id=user.id,
            title=f"{auction_data['title']} #{i+1}",  # Unique title per user
            description=auction_data["description"],
            image_url=random.choice(image_urls),  # Random image selection
            min_price=decimal.Decimal(round(random.uniform(50, 500), 2)),  # Random min price
            duration=random.randint(1, 5),  # Random duration (1-5 days)
            condition=random.choice(["new", "mint", "used", "refurbished"]),
            category=random.choice(category_names),  # Random category selection
        )
        auctions.append(auction)

    # Commit auctions to the database
    session.add_all(auctions)
    session.commit()

    # Ensure exactly 3 out of 4 auctions have authentication requests
    auth_requests = []
    auth_request_indices = random.sample(range(4), 3) 

    for idx in auth_request_indices:
        auth_request = AuthenticationRequest(
            auction_id=auctions[idx].id,
            category=auctions[idx].category,
            status=AuthStatus.PENDING_MANAGER_ASSIGNMENT,
            notes="Authentication request submitted."
        )
        auth_requests.append(auth_request)

    # Commit authentication requests
    if auth_requests:
        session.add_all(auth_requests)
        session.commit()

print("✅ Auctions and authentication requests inserted successfully!")

# Close session
session.close()