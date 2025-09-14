import API_BASE_URL from "../config";

export const fetchNotifications = async (userId) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/notifications/${userId}`);
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Error fetching notifications');
        }
        const data = await response.json();
        console.log('🔔 Fetched notifications:', data);
        if (Array.isArray(data)) {
            return data; // Ensure data is an array
        } else {
            console.error('Fetched data is not an array:', data);
            return [];
        }
    } catch (error) {
        console.error('Error fetching notifications:', error);
        return [];
    }
};

export const createNotification = async (userId, auctionId, message, type) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/create_notification`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                user_id: userId,
                auction_id: auctionId,
                message: message,
                type: type
            })
        });

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Error creating notification');
        }

        return await response.json();
    } catch (error) {
        console.error('Error creating notification:', error);
        throw error;
    }
};