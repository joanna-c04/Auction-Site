import React, { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router";
import { AuthContext } from "../../context/AuthContext";
import { fetchFavs, toggleFav } from "../../utils/watchListService";
import { FaHeart, FaRegHeart } from "react-icons/fa"; // Import heart icon
import * as styles from "./FavButton.module.css"; // Import stylesheet

const FavButton = ({ auctionID, onFavChange, favChanged }) => {
  const { user } = useContext(AuthContext);
  const [isFav, setIsFav] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    const getFavStatus = async () => {
      try {
        const favAucIDs = await fetchFavs(user.id);
        const favCheck = favAucIDs.includes(auctionID);
        setIsFav(favCheck);
      } catch (error) {
        console.error("Error fetching favourite status:", error);
      }
    };
    getFavStatus();
  }, [user, auctionID, favChanged]); // Add favChanged as a dependency

  const handleClick = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      await toggleFav(user.id, auctionID, isFav);
      setIsFav(!isFav);
      if (onFavChange) {
        onFavChange(); // Call the callback function to notify the parent component
      }
    } catch (error) {
      console.error("Error updating favourite status:", error);
    }
  };

  return (
    <button
      onClick={handleClick}
      className={styles.iconButton}
      aria-label="Toggle favourite"
    >
      {/* Render the button based on the favourite status */}
      {isFav ? <FaHeart color="red" size={30} /> : <FaRegHeart size={30} />}
    </button>
  );
};

export default FavButton;
