import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate, Link } from "react-router";
import { fetchAuction } from "../utils/auctionService";
import fetchAuthStatus from "../utils/itemAuthService";
import CountdownTimer from "../components/features/CountdownTimer";
import BidForm from "../components/ui/BidForm";
import BiddingHistory from "../components/features/BiddingHistory";
import io from "socket.io-client";
import { AuthContext } from "../context/AuthContext"; // Import AuthContext
import API_BASE_URL from "../config";
import AuthStatusBadge from "../components/features/AuthStatusBadge"; // Import AuthStatusBadge
import { Card } from "react-bootstrap"; // Import Card component from react-bootstrap

import * as styles from "./AuctionDetails.module.css";
import { Form, Button } from "react-bootstrap";
import FavButton from "../components/ui/FavButton";

const socket = io(API_BASE_URL); // Use API_BASE_URL for the socket connection

const AuctionDetails = () => {
    const { id } = useParams();  // Get auction ID from the URL
    const { user } = useContext(AuthContext); // Get the current user from AuthContext
    const [auction, setAuction] = useState(null);  // Store auction details
    const [error, setError] = useState(null);  // Store any fetch errors
    const [authStatus, setAuthStatus] = useState("Unknown");  // Store authentication status
    const [showBidForm, setShowBidForm] = useState(false);  // State to control the BidForm modal
    const [notification, setNotification] = useState(null);  // State to store notifications
    const navigate = useNavigate();

    useEffect(() => {
        const fetchAuctionDetails = async () => {
            try {
                const data = await fetchAuction(id);
                console.log("Fetched auction data:", data); // Print the JSON data
                setAuction(data);
            } catch (err) {
                setError(err.message);
            }
        };

        fetchAuctionDetails(); // Initial fetch

        if (user) {
            fetchAuthStatus(id).then(setAuthStatus); // Fetch authentication status

            // Listen for real-time updates
            socket.on("new_bid", (data) => {
                if (data.auction_id === id) {
                    fetchAuctionDetails();
                }
            });

            socket.on("outbid_notification", (data) => {
                if (data.auction_id === id && data.user_id === user.id) {
                    setNotification(data.message);
                    fetchAuctionDetails();
                }
            });

            socket.on("auction_ended", (data) => {
                if (data.auction_id === id) {
                    fetchAuctionDetails();
                }
            });

            return () => {
                // Cleanup socket listeners
                socket.off("new_bid");
                socket.off("outbid_notification");
                socket.off("auction_ended");
            };
        }
    }, [id, user]);

    // Show error message if fetch fails
    if (error) return <p style={{ color: "red" }}>Error: {error}</p>;

    // Show loading state while fetching
    if (!auction) return <p>Loading...</p>;

    const currentPrice = auction.highest_bid !== null && auction.highest_bid !== undefined ? auction.highest_bid : auction.min_price;

    const handleBidClick = () => {
        if (user) {
            setShowBidForm(true);
        } else {
            navigate("/login");
        }
    };

    const handleFavClick = () => {
        if (!user) {
            navigate("/login");
        }
    };

    return (
        <div className={`${styles.container}`}>
            {/* Winner Notification Card */}
            {user && (auction.status === "pending" || auction.status === "completed") && auction.highest_bidder === user.id && (
                <Card className={`${styles.winnerCard}`}>
                    <Card.Body>
                        <Card.Title>Congratulations!</Card.Title>
                        <Card.Text>
                            You have won the auction for <strong>{auction.title}</strong> with a bid of <strong>£{currentPrice}</strong>.
                        </Card.Text>
                    </Card.Body>
                </Card>
            )}

            {/* Loser Notification Card */}
            {user && (auction.status === "pending" || auction.status === "completed") && auction.highest_bidder !== user.id && auction.bids.some(bid => bid.user_id === user.id) && (
                <Card className={`${styles.loserCard}`}>
                    <Card.Body>
                        <Card.Title>Sorry!</Card.Title>
                        <Card.Text>
                            You have lost the auction for <strong>{auction.title}</strong>. Better luck next time!
                        </Card.Text>
                    </Card.Body>
                </Card>
            )}

            <div className={`${styles.topContainer}`}>
                <div className={`${styles.leftSide}`}>
                    <div className={`${styles.imageContainer}`}>
                        {auction.image_url ? (
                            <img src={auction.image_url} alt={auction.title} />
                        ) : (
                            <div className={styles.placeholder}>
                                <span className={styles.cross}>x</span>
                            </div>
                        )}
                    </div>
                </div>

                <div className={`${styles.rightSide}`}>
                    <br />
                    <div><h2><strong>{auction.title}</strong></h2></div>
                    <hr />
                    <div>Listed by <Link to={`/profile/${auction.username}`}><strong>{auction.username}</strong></Link></div>
                    <div><AuthStatusBadge authStatus={authStatus} /> {/* Use AuthStatusBadge component */}</div>

                    <hr />

                    <div>
                        <div style={{ fontSize: "24px" }}><strong>£{currentPrice}</strong></div> {/* Increased font size */}
                        <div>{auction.bids.length} bids</div>
                        <div style={{ display: "flex", alignItems: "center" }}>
                            Ends in&nbsp;<strong><CountdownTimer endTime={auction.end_time} /></strong>&nbsp;({new Date(auction.end_time).toLocaleString()}) {/* Use CountdownTimer component and display end time */}
                        </div>
                    </div>

                    <hr />

                    <div>Condition: <strong>{auction.condition}</strong></div>
                    <br />
                    {/* Display the bid form if the auction is active and the user is not the owner */}
                    {auction.status === "active" && auction.user_id !== user?.id && (
                        <div>
                            <div style={{ marginBottom: '5px' }}>
                                <Button
                                    onClick={handleBidClick}
                                    className={`${styles.submitBidButton}`} // Use the new CSS class
                                >
                                    Submit Bid
                                </Button>
                            </div>
                            <FavButton auctionID={auction.id} className={`${styles.favButton}`} onClick={handleFavClick} />
                        </div>
                    )}

                    <hr />

                    <h5><strong>Item Description</strong></h5>
                    <div>{auction.description}</div>

                </div>
            </div>

            <hr />

            {/* Bidding History */}
            <h4><strong>Bidding History</strong></h4>
            <div style={{ marginBottom: '10px' }}>
                <div>
                    Starting Bid: <strong>£{auction.min_price}</strong>
                </div>
                <div>
                    Duration: <strong>{auction.duration} {auction.duration > 1 ? 'days' : 'day'}</strong>
                </div>
            </div>
            <BiddingHistory startingPrice={auction.min_price} bids={auction.bids} />

            {/* BidForm Modal */}
            {user && (
                <BidForm
                    show={showBidForm}
                    handleClose={() => setShowBidForm(false)}
                    auctionId={auction.id}
                    highestBid={currentPrice} // Pass the highest bid to the BidForm component
                />
            )}

            {/* Notification */}
            {notification && <p style={{ color: "red" }}>{notification}</p>}
        </div>
    );
};

export default AuctionDetails;
