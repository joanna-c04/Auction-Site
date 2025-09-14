import React, { useEffect, useState } from "react";
import * as styles from "./AuctionList.module.css";
import AuctionCard from "../features/AuctionCard";
import { useNavigate } from "react-router";
import { Row, Col } from "react-bootstrap";
import fetchAuthStatus from "../../utils/itemAuthService";

const AuctionGrid = ({ auctions, customButtons, showTitle = true, title }) => {
    const navigate = useNavigate(); // Initialise navigation
    const [authStatuses, setAuthStatuses] = useState({});

    useEffect(() => {
        const fetchAuthStatuses = async () => {
            const statuses = {};
            for (const auction of auctions) {
                const status = await fetchAuthStatus(auction.id);
                statuses[auction.id] = status;
            }
            setAuthStatuses(statuses);
        };

        fetchAuthStatuses();
    }, [auctions]);

    // Function to navigate to the item details page
    const goToAuction = (id) => {
        navigate(`/item/${id}`);
    };

    return (
        <div className={`${styles.auctionContainer}`}>
            {showTitle && <h2 className={`${styles.title}`}>{title}</h2>}
            {auctions?.length === 0 ? (
                // Display message if there are no active auctions
                <p className={`${styles.empty}`}>No Active Auctions</p>
            ) : (
                // Display the list of active auctions in a responsive grid
                <div className="container" style={{ marginTop: "50px" }}>
                    <Row>
                        {auctions?.map((auction) => (
                            <Col key={auction.id} xs={12} sm={6} md={4} lg={3} className="mb-4">
                                <div className={styles.auctionCard}>
                                    <div className={styles.auctionCardContent}>
                                        <AuctionCard
                                            auction={auction}
                                            authStatus={authStatuses[auction.id]}
                                            goToAuction={goToAuction}
                                            customButtons={customButtons}
                                        />
                                    </div>
                                </div>
                            </Col>
                        ))}
                    </Row>
                </div>
            )}
        </div>
    );
};

export default AuctionGrid;