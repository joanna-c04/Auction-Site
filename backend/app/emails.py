from flask_mail import Message
from app import mail, db
from app.models.user import User
from flask import current_app
import threading

# Sends user of winning bid a confirmation email
def send_winning_email(app, winner_id, auction_title, winning_bid):
    def send_email():
        # Push the application context to the thread
        with app.app_context():
            # Get winner's email
            winner = User.query.get(winner_id)
            if not winner:
                app.logger.warning(f"User with ID {winner_id} not found, email not sent.")
                return
            try:
                # Body of email
                message = Message(
                    subject="You've Won an Auction!",
                    recipients=[winner.email],
                    body=(
                        f"Hi {winner.username},\n\n"
                        f"Congratulations! You have won the auction for **{auction_title}** with a bid of £{winning_bid:.2f}.\n\n"
                        f"Please proceed to your profile page to complete your purchase.\n\n"
                        f"Thanks,\nAntique Auctions Team"
                    )
                )
                mail.send(message)
                app.logger.info(f"✅ Email sent to {winner.email} for auction: {auction_title}")
            except Exception as e:
                app.logger.error(f"❌ Failed to send winner email to {winner.email}: {e}")

    # Run the email-sending logic in a separate thread
    email_thread = threading.Thread(target=send_email)
    email_thread.start()