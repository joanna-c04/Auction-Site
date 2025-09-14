import sys
import os
import requests
from datetime import datetime, timedelta, timezone
from sqlalchemy import create_engine, MetaData, Table
from sqlalchemy.orm import sessionmaker

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

"""
Automated User Registration Script

This script registers multiple users into the database via the Flask registration 
endpoint. It simulates user sign-ups by sending HTTP POST requests to the 
'/register' API, ensuring that new accounts are created automatically.

Key Features:
- Sends registration requests for a predefined set of users.
- Supports different user roles, including 'USER', 'MANAGER', and 'EXPERT'.
- Ensures duplicate accounts are not created by checking API responses.
- Uses secure password hashing as required by the authentication system.
- Sets availability for expert users from 8 AM to 8 PM every day of the currently 
  occurring week starting from the most recent Sunday.

Usage:
1. Ensure the Flask server is running:
   flask run

2. Execute this script:
   python generate_users.py

3. Upon completion, all specified users will be registered and can log in 
   via the standard authentication system.
"""

# API endpoint for registration
REGISTER_URL = "http://127.0.0.1:5000/api/register"

# Sample users to register
users_to_register = [
    {"username": "user1", "email": "user1@example.com", "password": "password", "role": "user"},
    {"username": "user2", "email": "user2@example.com", "password": "password", "role": "user"},
    {"username": "user3", "email": "user3@example.com", "password": "password", "role": "user"},
    {"username": "user4", "email": "user4@example.com", "password": "password", "role": "user"},
    {"username": "manager1", "email": "manager1@example.com", "password": "password", "role": "manager"},
    {"username": "manager2", "email": "manager2@example.com", "password": "password", "role": "manager"},
    {"username": "manager3", "email": "manager3@example.com", "password": "password", "role": "manager"},
    {"username": "manager4", "email": "manager4@example.com", "password": "password", "role": "manager"},
    {"username": "expert1", "email": "expert1@example.com", "password": "password", "role": "expert"},
    {"username": "expert2", "email": "expert2@example.com", "password": "password", "role": "expert"},
    {"username": "expert3", "email": "expert3@example.com", "password": "password", "role": "expert"},
    {"username": "expert4", "email": "expert4@example.com", "password": "password", "role": "expert"},
]

# Database setup
DATABASE_URL = 'sqlite:///../instance/app.db'
engine = create_engine(DATABASE_URL)
metadata = MetaData()
metadata.reflect(bind=engine)
Session = sessionmaker(bind=engine)
session = Session()

# Reflect the existing tables
ExpertAvailability = Table('availabilities', metadata, autoload_with=engine)
User = Table('users', metadata, autoload_with=engine)

# Function to register users
def register_user(user_data):
    response = requests.post(REGISTER_URL, json=user_data)
    if response.status_code == 201:
        print(f"✅ Registered {user_data['username']} successfully!")
    else:
        print(f"❌ Failed to register {user_data['username']}: {response.json()}")

# Function to get the most recent Sunday
def get_most_recent_sunday():
    today = datetime.now()
    if today.weekday() == 6:  # Sunday
        most_recent_sunday = today
    else:
        most_recent_sunday = today - timedelta(days=today.weekday() + 1)
    return most_recent_sunday

# Function to generate availability slots for the current week
def generate_availability_slots():
    most_recent_sunday = get_most_recent_sunday()
    slots = []
    for i in range(7):
        date = (most_recent_sunday + timedelta(days=i)).strftime('%Y-%m-%d')
        for hour in range(8, 20):
            slots.append({"date": date, "start_time": hour, "end_time": hour + 1})
    return slots

# Function to set availability for expert users
def set_expert_availability(user_id):
    availability_slots = generate_availability_slots()
    for slot in availability_slots:
        date = datetime.strptime(slot["date"], '%Y-%m-%d').replace(tzinfo=timezone.utc)
        start_time = datetime.combine(date, datetime.min.time(), tzinfo=timezone.utc) + timedelta(hours=slot["start_time"])
        end_time = datetime.combine(date, datetime.min.time(), tzinfo=timezone.utc) + timedelta(hours=slot["end_time"])
        new_availability = ExpertAvailability.insert().values(user_id=user_id, start_time=start_time, end_time=end_time)
        session.execute(new_availability)
    session.commit()
    print(f"✅ Set availability for user_id {user_id} successfully!")

# Register all users and set availability for experts
for user in users_to_register:
    register_user(user)
    if user["role"] == "expert":
        # Fetch the user ID from the database
        user_record = session.query(User).filter_by(username=user["username"]).first()
        if user_record:
            set_expert_availability(user_record.id)
