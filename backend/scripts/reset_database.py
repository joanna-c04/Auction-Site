import sys
import os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

"""
This script resets the database for the AuctionApp.

It drops all existing tables and recreates them based on the latest migration.
Use this script with caution as it will delete all existing data.

Usage:
    Run this script to reset the database to its initial state:
    $ python reset_database.py
"""

from app import create_app, db  # Import Flask app and database instance
from initialise_database import initialise_database

app = create_app()

with app.app_context():  # Ensure you're in the app context
    db.drop_all()  # Drops all tables
    db.create_all()  # Recreates all tables (based on latest migration)
    initialise_database()  # Populates the database with initial data
