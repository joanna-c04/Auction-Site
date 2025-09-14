import API_BASE_URL from '../config';

/**
 * Assigns or reassigns an auction to an expert
 * @returns {Promise<Object>} A promise that resolves to the updated auction request.
 * @throws Will throw an error if the network response is not ok.
 */
export const assignAuctionToExpert = async (auctionId, expertId) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/assign_to_expert`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ user_id: expertId, auction_id: auctionId }),
        });
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        return await response.json();
    } catch (err) {
        console.log('Error assigning auction to expert', err);
        throw err;
    }
};

/**
 * Assigns an auction to an expert with AI
 * @returns {Promise<Object>} A promise that resolves to a message confirming whether or assignment was successful.
 * @throws Will throw an error if the network response is not ok.
 */
export const assignAuctionToExpertWithAI = async (auctionId, auctionCategory) => {
    try {
        const result = await getAllExperts();
        const experts = result.experts.filter((expert) => expert.categories.includes(auctionCategory));
        const response = await fetch(`${API_BASE_URL}/api/assign_to_expert_with_ai`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ auction_id: auctionId, experts: experts }),
        });
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        return await response.json();
    } catch (err) {
        console.log('Error assigning auction to expert', err);
        throw err;
    }
};

/**
 * Fetches the list of all expert-level users from the API.
 * @returns {Promise<Array>} A promise that resolves to an array of expert-level users.
 * @throws Will throw an error if the network response is not ok.
 */
export const getAllExperts = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/experts`);
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        return await response.json();
    } catch (err) {
        console.log('Error fetching all experts', err);
        throw err;
    }
};