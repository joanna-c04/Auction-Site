import API_BASE_URL from "../config";

const fetchAuthStatus = async (id) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/auth_status/${id}`);
        if (response.status === 404) {
            return "Unknown";
        } else if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || `Error fetching authentication status (ID: ${id})`);
        } else {
            const data = await response.json();
            return data.status;
        }
    } catch (err) {
        console.error("Error fetching authentication status:", err);
        return "Error"; // Default to Error on failure
    }
};

export const fetchAuthRequests = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/auth_requests`);
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Network response was not ok');
        }
        return await response.json();
    } catch (error) {
        console.error('There was an error fetching the auth requests!', error);
        throw error;
    }
};

export const handleApprove = async (id) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/auth_requests/${id}/approve`, {
            method: 'PUT',
        });
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Network response was not ok');
        }
        return await response.json();
    } catch (error) {
        console.error('There was an error approving the auth request!', error);
        throw error;
    }
};

export const handleReject = async (id) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/auth_requests/${id}/reject`, {
            method: 'PUT',
        });
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Network response was not ok');
        }
        return await response.json();
    } catch (error) {
        console.error('There was an error rejecting the auth request!', error);
        throw error;
    }
};

export const requestAuthentication = async (id, category) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/request_authentication/${id}/${category}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.message || 'Failed to request authentication');
        }
        alert(data.message); // Show feedback message to user
        return response;
    } catch (error) {
        console.error("Error requesting authentication:", error);
        alert("Failed to request authentication. Please try again.");
        return { ok: false };
    }
};

export default fetchAuthStatus;