import { useState, useEffect } from 'react';
import { fetchAuctions } from '../utils/auctionService';
import AuctionList from "../components/layout/AuctionList";
import WatchList from "../components/features/WatchList";
import FavButton from '../components/ui/FavButton';

const Home = () => {
    const [auctions, setAuctions] = useState([]);
    const [favChanged, setFavChanged] = useState(false); // State variable to trigger re-fetch

    useEffect(() => {
        fetchAuctions(setAuctions); // Fetch auctions when component mounts or favChanged changes
    }, [favChanged]); // Add favChanged as a dependency

    const handleFavChange = () => {
        setFavChanged(prevState => !prevState); // Toggle the state variable to trigger re-fetch
    };

    return (
        <div>
            <AuctionList auctions={auctions} title="Active Auctions" customButtons={(auction) => (
                <FavButton key={auction.id} auctionID={auction.id} onFavChange={handleFavChange} favChanged={favChanged} />
            )}/>  {/* List of Active Auctions */}
            <hr />
            <WatchList auctionSet={auctions} favChanged={favChanged} onFavChange={handleFavChange}/> {/* List of favourited Auctions. Filtering applied within. */}
        </div>
    );
};

export default Home;
