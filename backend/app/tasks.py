from app import db, socketio
from app.models.auction import Auction, AuctionStatus
from app.models.notification import Notification
from app.models.favourites import favourites
from datetime import datetime, timezone
from app.emails import send_winning_email  # Sends email to winner

def check_auction_expiration(app, db, socketio):
    with app.app_context():
        now = datetime.now(timezone.utc)
        auctions = Auction.query.filter(Auction.end_time <= now, Auction.status == AuctionStatus.ACTIVE).all()

        completed_auction_ids = []

        for auction in auctions:
            highest_bid = max(auction.bids, key=lambda bid: bid.amount, default=None)
            if highest_bid:
                # Notify the highest bidder
                winner_notification = Notification(
                    user_id=highest_bid.user_id,
                    auction_id=auction.id,
                    message=f'Congratulations! You have won the auction for {auction.title}.',
                    type='WIN'
                )
                db.session.add(winner_notification)
                socketio.emit('auction_won', {'user_id': highest_bid.user_id, 'auction_id': auction.id, 'message': winner_notification.message})
                print(f"{datetime.now(timezone.utc)} - Notification sent to highest bidder: {winner_notification.message}")
                send_winning_email(app, highest_bid.user_id, auction.title, highest_bid.amount)

                # Notify the seller
                seller_notification = Notification(
                    user_id=auction.user_id,
                    auction_id=auction.id,
                    message=f'Your auction for {auction.title} has ended. The winning bid is {highest_bid.amount}.',
                    type='AUCTION_END'
                )
                db.session.add(seller_notification)
                socketio.emit('auction_ended', {'user_id': auction.user_id, 'auction_id': auction.id, 'message': seller_notification.message})
                print(f"{datetime.now(timezone.utc)} - Notification sent to seller: {seller_notification.message}")

                # Mark the auction as pending
                auction.status = AuctionStatus.PENDING
            else:
                # Mark the auction as completed
                auction.status = AuctionStatus.COMPLETED

            # Notify users who have favourited the auction
            favourite_users = db.session.query(favourites).filter_by(auction_id=auction.id).all()
            for favourite in favourite_users:
                favourite_notification = Notification(
                    user_id=favourite.user_id,
                    auction_id=auction.id,
                    message=f'The auction for {auction.title} that you favourited has ended.',
                    type='AUCTION_END'
                )
                db.session.add(favourite_notification)
                socketio.emit('auction_ended', {'user_id': favourite.user_id, 'auction_id': auction.id, 'message': favourite_notification.message})
                print(f"{datetime.now(timezone.utc)} - Notification sent to favourite user: {favourite_notification.message}")

            completed_auction_ids.append(auction.id)

        # Commit all changes after processing all auctions
        db.session.commit()