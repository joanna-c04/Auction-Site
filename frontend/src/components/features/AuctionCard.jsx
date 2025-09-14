import React from "react";
import * as styles from "./AuctionCard.module.css";
import CountdownTimer from "./CountdownTimer";
import AuthStatusBadge from "./AuthStatusBadge";

const AuctionCard = ({ auction, authStatus, goToAuction, customButtons }) => {
    console.log("AuctionCard props:", { auction, authStatus, goToAuction, customButtons }); // Log the props

    const currentPrice = auction.highest_bid !== null && auction.highest_bid !== undefined ? auction.highest_bid : auction.min_price;

    return (
        <div className={`col ${styles.cardHolder}`} key={auction.id}>
            <div className={`${styles.cardBody}`}>
                <div className={`${styles.cardImage}`}>
                    {auction.image_url ? (
                        <img src={auction.image_url} alt={auction.title} />
                    ) : (
                        <div className={styles.placeholder}>
                            <span className={styles.cross}>x</span>
                        </div>
                    )}
                    <div className={styles.authStatusBadge}>
                        <AuthStatusBadge authStatus={authStatus} />
                    </div>
                </div>
                <div className={`${styles.cardHeading}`}>
                    {auction.title}
                </div>
                <div className={`${styles.priceBidsContainer}`}>
                    <div className={`${styles.priceText}`}>
                        <strong>£{currentPrice}</strong> {/* Display current price of the item */}
                    </div>
                    <div className={`${styles.bidsText}`}>
                        {auction.num_bids} bids {/* Display number of bids */}
                    </div>
                </div>
                <div className={`${styles.timeText}`}>
                    <CountdownTimer endTime={auction.end_time} /> {/* Display time left for the auction */}
                </div>
                <div className={`${styles.buttonContainer}`}>
                    {/* Default buttons */}
                    <button
                        className={`${styles.cardDetailsButton}`}
                        onClick={() => goToAuction(auction.id)}
                    >
                        See More
                    </button>

                    {/* Render custom buttons if provided, otherwise render default buttons */}
                    {customButtons && customButtons(auction)}
                </div>
            </div>
        </div>
    );
};

export default AuctionCard;