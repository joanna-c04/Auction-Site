import { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router";
import { fetchAuctions } from "../utils/auctionService"; // Import fetchAuctions function

import * as styles from "./Buy.module.css";
import AuctionGrid from "../components/layout/AuctionGrid";
import FavButton from "../components/ui/FavButton"; // Import FavButton

// Capitalize first letter of category name
const formatCategoryName = (name) =>
  name.charAt(0).toUpperCase() + name.slice(1);

const Buy = () => {
  const { category: paramCategory } = useParams();
  const location = useLocation();
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true); // Add loading state
  const [error, setError] = useState(null); // Optional error state

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true); // Start loading
        const params = new URLSearchParams(location.search);
        const search = params.get("query");
        const category = params.get("category") || paramCategory;
        await fetchAuctions(setAuctions, category, "active", search); // Use fetchAuctions function
        setError(null);
      } catch (error) {
        console.error("Unable to fetch auctions", error);
        setError("Failed to load auctions.");
      } finally {
        setLoading(false); // End loading
      }
    };

    fetchData();
  }, [paramCategory, location.search]);

  // Function to render custom buttons
  const renderCustomButtons = (auction) => (
    <FavButton className={styles.cardFavButton} auctionID={auction.id} />
  );

  return (
    <div>
      <h2 className={styles.title}>
        {paramCategory ? formatCategoryName(paramCategory) : "All Items"}
      </h2>

      {loading ? (
        <p className={styles.noResults}>Loading auctions...</p>
      ) : error ? (
        <p className={styles.noResults}>{error}</p>
      ) : auctions.length === 0 ? (
        <div className={styles.noResults}>
          <p>
            {paramCategory
              ? `There are currently no listings for "${formatCategoryName(
                  paramCategory
                )}".`
              : "There are no items available at the moment."}
          </p>
        </div>
      ) : (
        <AuctionGrid
          auctions={auctions}
          showTitle={false}
          customButtons={renderCustomButtons}
        />
      )}
    </div>
  );
};

export default Buy;
