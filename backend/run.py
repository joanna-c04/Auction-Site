from app import create_app
from app.config import Config, TestingConfig
from dotenv import load_dotenv
import os

# Load environment variables from .env file
load_dotenv()

app = create_app(Config)

if __name__ == "__main__":
    app.run(debug=True)
