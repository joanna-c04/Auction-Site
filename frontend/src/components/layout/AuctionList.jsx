import React, { useEffect, useState } from "react";
import * as styles from "./AuctionList.module.css";
import AuctionCard from "../features/AuctionCard";
import { useNavigate } from "react-router";

import fetchAuthStatus from "../../utils/itemAuthService";

const AuctionList = ({ auctions, customButtons, showTitle = true, title }) => {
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
                // Display message if there are no AuctionCards to display
                <p className={`${styles.empty}`}>No Auctions</p>
            ) : (
                // Display the list of active auctions
                <div className="container" style={{ marginTop: "50px" }}>
                    <div className="row" style={{ maxHeight: '75vh', flexWrap: 'nowrap', overflowX: 'auto' }}>
                        {auctions?.map((auction) => (
                            <div className={styles.cardWidth} key={auction.id}>
                                <AuctionCard
                                    auction={auction}
                                    authStatus={authStatuses[auction.id]}
                                    goToAuction={goToAuction}
                                    customButtons={customButtons}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AuctionList;
