import API_BASE_URL from "../config";

export const placeBid = async (auctionId, userId, bidAmount) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/place_bid`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                auction_id: auctionId,
                user_id: userId,
                amount: bidAmount,
            }),
        });

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message);
        }

        return await response.json();
    // Catch and rethrow error with custom message from server; otherwise, throw generic error
    } catch (error) {
        throw new Error(error.message || 'An error occurred while placing the bid.');
    }
};