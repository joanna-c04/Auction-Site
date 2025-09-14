import API_BASE_URL from "../config";

export const fetchUserProfile = async (username) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/profile/${username}`);
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || `User not found (${response.status})`);
        }
        const data = await response.json();
        return data.user;
    } catch (error) {
        console.error("❌ Failed to fetch profile:", error);
        throw error;
    }
};

export const fetchCurrentUser = async () => {
    console.log("🔍 Fetching current user...");
    try {
        const response = await fetch(`${API_BASE_URL}/api/current_user`, {
            method: 'GET',
            credentials: "include",  // Ensure cookies are sent
        });

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || "Network response was not ok");
        }

        const data = await response.json();
        console.log("✅ User data received:", data);
        return data.user;
    } catch (error) {
        console.error("❌ Failed to fetch user:", error);
        return null;
    }
};

export const fetchRoles = async (setRoles) => {
    try {
        let url = `${API_BASE_URL}/api/edit-roles`;

        console.log("Fetching roles from URL:", url); // Add log

        const response = await fetch(url);
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Error fetching roles');
        }
        const data = await response.json();
        if (data.roles) {
            console.log("Fetched Roles:", data.roles); // Add log
            setRoles(data.roles);
        } else {
            console.error("Unexpected response:", data);
        }
    } catch (err) {
        console.error("Error fetching roles:", err);
    }
}

export const changeRole = async (roleChange) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/change-role`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                ...roleChange
            }),
        });

        const data = await response.json();

        if (response.ok) {
            return { success: true, message: "Role changed successfully!" };
        } else {
            return { success: false, message: `Error: ${data.error}` };
        }
    } catch (error) {
        console.error("Error changing role:", error);
        return { success: false, message: "Failed to change role." };
    }
};

export const editProfile = async (formData) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/edit-profile`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                ...formData
            }),
        });

        const data = await response.json();

        if (response.ok) {
            return { success: true, message: "Profile edited successfully!" };
        } else {
            return { success: false, message: `Error: ${data.error}`};
        }
    } catch (error) {
        console.error("Error editing profile: ", error);
        return { success: false, message: "Failed to edit profile." };
    }
}
