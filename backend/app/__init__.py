from flask import Flask
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_login import LoginManager
from apscheduler.schedulers.background import BackgroundScheduler
from flask_socketio import SocketIO
from flask_mail import Mail
import atexit
from .config import Config

db = SQLAlchemy()
migrate = Migrate()
login_manager = LoginManager()
socketio = SocketIO(cors_allowed_origins="*")  # Allow all origins
mail = Mail() # Used to send user winning email

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(Config)

    # Enable CORS (allows frontend to communicate with backend)
    CORS(app, supports_credentials=True)

    db.init_app(app)
    migrate.init_app(app, db)
    login_manager.init_app(app)
    socketio.init_app(app)
    mail.init_app(app)

    login_manager.login_view = 'user_auth.login'

    # Import and register blueprints
    from app.routes.auction_bp import auction_bp
    from app.routes.user_auth_bp import user_auth_bp
    from app.routes.profile_bp import profile_bp
    from app.routes.item_auth_bp import item_auth_bp
    from app.routes.favourites_bp import favourites_bp
    from app.routes.bid_bp import bid_bp
    from app.routes.notification_bp import notification_bp
    from app.routes.expert_bp import expert_bp
    from app.routes.fee_bp import fee_bp
    from app.routes.finance_bp import finance_bp
    from app.routes.transaction_bp import transaction_bp
    from app.routes.stripe_bp import stripe_bp

    app.register_blueprint(auction_bp, url_prefix='/api')
    app.register_blueprint(user_auth_bp, url_prefix='/api')
    app.register_blueprint(profile_bp, url_prefix='/api')
    app.register_blueprint(item_auth_bp, url_prefix='/api')
    app.register_blueprint(favourites_bp, url_prefix='/api')
    app.register_blueprint(bid_bp, url_prefix='/api')
    app.register_blueprint(notification_bp, url_prefix='/api')
    app.register_blueprint(expert_bp, url_prefix='/api')
    app.register_blueprint(transaction_bp, url_prefix='/api')
    app.register_blueprint(fee_bp, url_prefix='/api')
    app.register_blueprint(finance_bp, url_prefix='/api')
    app.register_blueprint(stripe_bp, url_prefix='/api')

    # Initialise the scheduler
    from app.tasks import check_auction_expiration
    scheduler = BackgroundScheduler()
    scheduler.add_job(func=lambda: check_auction_expiration(app, db, socketio), trigger="interval", seconds=1)
    scheduler.start()

    # Shut down the scheduler when exiting the app
    atexit.register(lambda: scheduler.shutdown())

    return app


@login_manager.user_loader
def load_user(user_id):
    from app.models.user import User
    return User.query.get(user_id)
