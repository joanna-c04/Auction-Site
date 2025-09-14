import { useContext, useEffect } from "react";
import { useNavigate } from "react-router";
import { AuthContext } from "../../context/AuthContext";

const RedirectIfAuthenticated = ({ children }) => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        if (user) {
            navigate("/profile");  // ✅ Redirect if user is already logged in
        }
    }, [user, navigate]);

    return user ? null : children;  // ✅ Only render the children if the user is NOT logged in
};

export default RedirectIfAuthenticated;
