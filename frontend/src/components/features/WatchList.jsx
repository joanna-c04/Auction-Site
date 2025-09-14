import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import AuctionList from "../layout/AuctionList";
import FavButton from "../ui/FavButton";
import { fetchFavs } from '../../utils/watchListService';

function WatchList({ auctionSet, favChanged, onFavChange }) {
    const { user } = useContext(AuthContext);
    const [favAuctions, setFavAuctions] = useState([]);

    useEffect(() => {
        const getFavAuctions = async () => {
            if (!user) {
                // console.error("User is not authenticated.");
                return;
            }

            try {
                const favAucIDs = await fetchFavs(user.id);
                const favAuctions = auctionSet.filter(auction => favAucIDs.includes(auction.id));
                setFavAuctions(favAuctions);
            } catch (error) {
                console.error("Error fetching favSet:", error);
            }
        };

        getFavAuctions();
    }, [user, auctionSet, favChanged]); // Add favChanged as a dependency

    if (!user) {
        return <div>Please log in to view your favourite auctions.</div>;
    }

    // Creates AuctionList component but filters original set 
    return (
        <div>
            <AuctionList 
                auctions={favAuctions} 
                title={"Saved Auctions"} 
                customButtons={(auction) => (
                    <FavButton key={auction.id} auctionID={auction.id} onFavChange={onFavChange} />
                )}
            />
        </div>
    );
}

export default WatchList;
