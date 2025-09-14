import API_BASE_URL from "../config";
import { requestAuthentication } from "../utils/itemAuthService";

/**
 * Fetches auctions from the backend.
 * 
 * @param {function} setAuctions - The function to set the auctions state.
 * @param {string} [category] - The optional category to filter auctions by.
 * @param {string} [status] - The optional status to filter auctions by.
 * @param {string} [search] - The optional search text to filter auctions by.
 * @param {string} [user_id] - The optional user ID to filter auctions by.
 * @returns {Promise<void>} - A promise that resolves when the auctions are fetched.
 * 
 * @example
 * await fetchAuctions(setAuctions);
 * await fetchAuctions(setAuctions, "Electronics");
 * await fetchAuctions(setAuctions, "Electronics", "active");
 * await fetchAuctions(setAuctions, "Electronics", "active", "vintage");
 * await fetchAuctions(setAuctions, "Electronics", "active", "vintage", "user123");
 */
export const fetchAuctions = async (setAuctions, category, status, search, user_id) => {
    try {
        let url = `${API_BASE_URL}/api/auctions`;
        const params = new URLSearchParams();

        if (category) {
            params.append('category', category);
        }

        if (status) {
            params.append('status', status);
        }

        if (search) {
            params.append('search', search);
        }

        if (user_id) {
            params.append('user_id', user_id);
        }

        if (params.toString()) {
            url += `?${params.toString()}`;
        }

        console.log("Fetching auctions from URL:", url); // Add log

        const response = await fetch(url);
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Error fetching auctions');
        }
        const data = await response.json();
        if (data.auctions) {
            console.log("Fetched auctions:", data.auctions); // Add log
            setAuctions(data.auctions);
        } else {
            console.error("Unexpected response:", data);
        }
    } catch (err) {
        console.error("Error fetching auctions:", err);
    }
}

/**
 * Fetches auction details from the backend.
 * 
 * @param {string} id - The ID of the auction to fetch.
 * @returns {Promise<Object>} - The auction details.
 * @throws {Error} - If the auction is not found or invalid data is received.
 * 
 * @example
 * const auction = await fetchAuction("123");
 * console.log(auction);
 */
export const fetchAuction = async (id) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/auctions/${id}`);
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || `Auction not found (ID: ${id})`);
        }
        const data = await response.json();
        if (data) {
            return data;
        } else {
            throw new Error("Invalid auction data received.");
        }
    } catch (err) {
        console.error("Error fetching auction:", err);
        throw err;
    }
};

export const uploadAuction = async (formData, userId, requestAuth) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/upload_auction`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                ...formData,
                user_id: userId,  // Use the logged-in user's ID
            }),
        });

        const data = await response.json();

        const auctionId = data.auction_id || data.id;
        if (auctionId) {
            if (requestAuth) {
                const authResponse = await requestAuthentication(auctionId, formData["category"]); // Request authentication if checkbox is ticked
                if (!authResponse.ok) {
                    return { success: false, message: "Failed to request authentication. Auction creation aborted." };
                }
            }
            return { success: true, auctionId };
        } else {
            console.error("Auction ID not found.");
            return { success: false, message: "Auction created but unable to redirect." };
        }

        if (response.ok) {
            return { success: true, message: "Auction item listed successfully!" };
        } else {
            return { success: false, message: `Error: ${data.error}` };
        }
    } catch (error) {
        console.error("Error submitting auction:", error);
        return { success: false, message: "Failed to submit auction." };
    }
};