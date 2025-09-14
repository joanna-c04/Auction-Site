import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router";
import { AuthContext } from "../context/AuthContext";  
import { register } from "../utils/userAuthService";
import * as styles from "./Register.module.css";

function Register() {
    console.log("✅ Register component is rendering...");

    const { setUser, fetchUser } = useContext(AuthContext);  // Ensure AuthContext updates
    console.log("✅ AuthContext available in Register:", { setUser });

    const [userRole, setUserRole] = useState("User"); // Default to User

    const handleUserRoleChange = (role) => {
        setUserRole(role);
        setFormData({ ...formData, role });
    };

    const [formData, setFormData] = useState({
        email: "",
        username: "",
        password: "",
        role: "User"
    });

    const [errorMessage, setErrorMessage] = useState("");
    const navigate = useNavigate();  // Initialise navigation

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const data = await register(formData);

            console.log("✅ Registration successful:", data);
            console.log("✅ User data:", data.user);
            setUser(data.user);  // Update global auth state immediately
            console.log("🚀 Fetching user data...");
            fetchUser();  // Ensure AuthContext updates
            console.log("🚀 Navigating to profile page...");
            navigate(`/profile`);  // Redirect to profile page
        } catch (error) {
            console.error("❌ Registration failed:", error.message);
            setErrorMessage(error.message);
        }
    };

    return (
        <div className="container-fluid text-center py-5">
            <h2 className="py-3">Create Account</h2>
            {errorMessage && <p style={{ color: "red" }}>{errorMessage}</p>}
            <form onSubmit={handleSubmit}>
                <p>Email Address<br/>
                <input id="accIn" type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} required /></p>
                <p>Username<br/>
                <input id="accIn" type="text" name="username" placeholder="Username" value={formData.username} onChange={handleChange} required /></p>
                <p>Password<br/>
                <input id="accIn" type="password" name="password" placeholder="Password" value={formData.password} onChange={handleChange} required /></p>
                <div className="container-fluid">
                    <h5>Role:</h5>
                    {["User", "Manager", "Expert"].map((role) => (
                        <div key={role} style={{ alignItems: 'center', marginBottom: '8px' }}>
                            <input
                                type="checkbox"
                                id={role}
                                checked={userRole === role}
                                onChange={() => handleUserRoleChange(role)}
                            />
                            <label htmlFor={role} style={{ marginLeft: '8px' }}>
                                {role}
                            </label>
                        </div>
                    ))}
                </div>
                <button id="accIn" type="submit" className="mb-2">Register</button><br/>
                <p>Already have an account? <Link to="/login" style={{color: "#0000FF"}}>Sign In</Link></p>
            </form>
        </div>
    );
}

export default Register;
