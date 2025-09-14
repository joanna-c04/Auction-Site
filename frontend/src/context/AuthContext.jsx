import React, { createContext, useState, useEffect } from "react";
import { fetchCurrentUser } from "../utils/userData";

console.log("✅ AuthContext is loading...");

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    console.log("✅ AuthProvider is rendering...");

    const [user, setUser] = useState(null);

    const fetchUser = async () => {
        const currentUser = await fetchCurrentUser();
        setUser(currentUser);
    };

    useEffect(() => {
        fetchUser();  // ✅ Fetch user on initial load
    }, []);

    return (
        <AuthContext.Provider value={{ user, setUser, fetchUser }}>
            {children}
        </AuthContext.Provider>
    );
};