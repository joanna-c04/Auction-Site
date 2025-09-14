# Personal Development Copy

This repository is a **personal fork** of the [COMP2913 Software Engineering Project Team 34 repo](https://github.com/COMP2913-24-25/software-engineering-project-team-34).  
The original project belongs to the University of Leeds COMP2913 course (2024–25).  

I’ve cloned it to work on **additional improvements and features** as a personal project beyond the coursework.  
This repo will showcase my contributions, experiments, and refinements.

# 🛠️ Guide to Run the AuctionApp

This guide will walk you through setting up both the **backend (Flask)** and **frontend (React)** for the AuctionApp project.

---

## 📥 1. Clone the Repository

```bash
git clone https://github.com/COMP2913-24-25/software-engineering-project-team-34.git

cd software-engineering-project-team-34
```

## 🔧 2. Backend Setup (Flask API)

```bash
cd backend
```

### Install Python Dependencies

Install all required backend packages using pip:

```bash
pip install -r requirements.txt
```

### Initialize the Database with Flask-Migrate

Run the following commands to set up the databse schema:

```bash
flask db init
flask db migrate
flask db upgrade
```

### Populate Database with Initial Data

Switch into the scripts folder and run the initial data script

```bash
cd scripts
python initialise_database.py
```

This will insert base data like categories and fee settings.

### Start the Flask (Backend) Server

```bash
python run.py
```
- The backend will be running at: http://127.0.0.1:5000

## 💻 3. Frontend Setup (React)

### Navigate to the Frontend Directory

Open a new terminal tab or window, then run:

```bash
cd frontend
```

### Install Node & npm (recommended with NVM)

Using Node Version Manager (NVM) is recommended for managing Node versions consistently across machines.

To install:

```bash
nvm install --lts
nvm use --lts
```

✅ Tested with:

- Node.js: v18.x (or latest LTS)
- npm: v9.x or v10.x
  
### Install All Node Packages
```bash
npm install
```

### Run the Frontend
```bash
npm run dev
```
- The frontend will be available at: http://localhost:5173
  
## 🌐 4. Access the Application
Make sure that both the Flask backend and frontend servers are running in separate terminals for full functionality.
- Backend API: http://127.0.0.1:5000/
- Frontend API: http://127.0.0.1:5173/

## 📂 Helper Files in `backend/scripts`

1. `reset_database.py`  
   Wipes all data from the database based on the latest schema in `backend/migrations`, then runs `initialise_database()` to repopulate it.

2. `initialise_database.py`  
   Populates the database with essential data (e.g., categories and fee percentages) required for the app to function correctly.

3. `generate_users.py`  
   Creates four sample users for each role type.

4. `generate_auctions.py`  
   Creates four sample auctions for each user with the General User role.

5. `update_auction_end_time.py`  
   Sets all active auctions to end 10 seconds from now — useful for testing auction expiration.