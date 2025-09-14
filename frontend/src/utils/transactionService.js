import API_BASE_URL from "../config";

export const handlePayment = async (auctionID) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/checkout`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ auction_id: auctionID }),
            credentials: 'include'  // Include credentials (cookies)
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Payment failed:', response.status, errorText);
            throw new Error('Payment failed');
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error processing payment:', error);
        throw error;
    }
};