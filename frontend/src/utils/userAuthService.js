import API_BASE_URL from "../config";

export const handleLogout = async (setUser, navigate) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/logout`, {
            method: "POST",
            credentials: "include",  // Ensure session logout works
        });

        const data = await response.json();
        if (response.ok) {
            console.log("✅ Logged out successfully:", data);
            setUser(null);  // Clear user state on logout
            navigate("/");  // Redirect to home page
        } else {
            throw new Error(data.message || 'Logout failed');
        }
    } catch (error) {
        console.error("❌ Logout error:", error);
        throw error;
    }
};

export const login = async (formData) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(formData),
            credentials: "include",  // Ensures session persists
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Login failed');
        }

        return data;
    } catch (error) {
        console.error("❌ Network error:", error);
        throw error;
    }
};

export const register = async (formData) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(formData),
            credentials: "include",  // Ensures session persists
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Registration failed');
        }

        return data;
    } catch (error) {
        console.error("❌ Network error:", error);
        throw error;
    }
};