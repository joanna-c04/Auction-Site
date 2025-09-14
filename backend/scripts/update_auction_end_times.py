import sys
import os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

"""
This script updates the end times of all auctions in the database to a new time
that is 10 seconds from the current time. It is intended to be used for testing
purposes to quickly expire auctions.

Usage:
    Run this script directly to update the end times of all auctions:
    $ python update_auction_end_times.py
"""

from datetime import datetime, timedelta, timezone
from app import create_app, db
from app.models.auction import Auction

def update_auction_end_times():
    app = create_app()
    with app.app_context():
        now = datetime.now(timezone.utc)
        new_end_time = now + timedelta(seconds=10)
        
        auctions = Auction.query.all()
        for auction in auctions:
            auction.end_time = new_end_time
            print(f"Updated auction {auction.id} end time to {new_end_time}")

        db.session.commit()
        print("All auction end times have been updated.")

if __name__ == "__main__":
    update_auction_end_times()