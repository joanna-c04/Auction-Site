import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router";
import { AuthContext } from "../context/AuthContext";  
import { login as handleLogin } from "../utils/userAuthService";
import * as styles from "./Login.module.css";

function Login() {
    console.log("✅ Login component is rendering...");

    const { setUser, fetchUser } = useContext(AuthContext);  
    console.log("✅ AuthContext available:", { setUser });

    const [formData, setFormData] = useState({ email: "", password: "" });
    const [errorMessage, setErrorMessage] = useState("");
    const navigate = useNavigate();  // Initialise navigation

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        console.log("📤 Sending login request...");
        try {
            const data = await handleLogin(formData);

            console.log("✅ Login successful:", data);
            setUser(data.user);  // Update global auth state
            fetchUser();  // Ensure AuthContext updates immediately
            navigate("/profile");  // Redirect user to profile
        } catch (error) {
            console.error("❌ Login failed:", error.message);
            setErrorMessage(error.message);
        }
    };

    return (
        <div className="container-fluid justify-content-center text-center py-5">
            <h2 className="my-5">Welcome Back!</h2>
            {errorMessage && <p style={{ color: "red" }}>{errorMessage}</p>}
            <form onSubmit={handleSubmit}>
                <p>Email Address<br/>
                <input id="accIn" type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} required /></p>
                <p>Password<br/>
                <input id="accIn" type="password" name="password" placeholder="Password" value={formData.password} onChange={handleChange} required /></p>
                <button id="accIn" type="submit">Login</button><br/><br/>
                <p>Don't have an account? <Link to="/register" style={{ color: "#0000FF" }}>Sign Up</Link></p>
            </form>
        </div>
    );
}

export default Login;
