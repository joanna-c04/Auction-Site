import API_BASE_URL from "../config";

export const fetchFavs = async (userId) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/favourites/${userId}`);
        if (response.ok) {
            const data = await response.json();
            return data.favs.map(fav => fav.id);
        } else {
            const data = await response.json();
            throw new Error(data.message || 'Error fetching favSet');
        }
    } catch (error) {
        console.error("Error fetching favSet:", error);
        return [];
    }
};

export const toggleFav = async (userId, auctionId, isFav) => {
    const apiUrl = isFav ? `${API_BASE_URL}/api/unfavourite` : `${API_BASE_URL}/api/favourite`;
    try {
        const response = await fetch(apiUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ user_id: userId, auction_id: auctionId }),
        });
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Failed to update favourite status');
        }
    } catch (error) {
        console.error("Error updating favourite status:", error);
        throw error;
    }
};