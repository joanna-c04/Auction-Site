import { useState, useContext } from "react";
import { useNavigate } from "react-router";
import { AuthContext } from "../context/AuthContext";
import { editProfile } from "../utils/userData";

function EditProfile() {
  const { user } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    user_id: "",
    email: "",
    username: "",
    current_password: "",
    new_password: "",
    confirm_password: "",
  });

  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate(); // Initialise navigation

  const handleChange = (e, userId) => {
    setFormData({
      ...formData,
      user_id: userId,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    console.log("📤 Sending edit request...");
    const data = await editProfile(formData);
    if (data.success) {
      console.log("✅ Edit successful:", data);
      setFormData({
        user_id: "",
        email: "",
        username: "",
        current_password: "",
        new_password: "",
        confirm_password: "",
      });
      navigate("/profile");
      window.location.reload();
    } else {
      console.error("❌ Editing failed1:", data.message);
      setErrorMessage(data.message);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
      }}
    >
      <div style={{ width: "50%" }}>
        <h1>
          <strong>User Settings</strong>
        </h1>
        {errorMessage && <p style={{ color: "red" }}>{errorMessage}</p>}
        <hr></hr>
        <h2>Your Account:</h2>
        <p>
          Please fill in the field you would like to change and click 'Save
          Changes', leave the others blank.
        </p>
        <form onSubmit={handleSubmit}>
          <p>
            Username:<br></br>
            <input
              id="accIn"
              type="text"
              name="username"
              placeholder="Username"
              value={formData.username}
              onChange={(e) => handleChange(e, user.id)}
            />
          </p>
          <p>
            Email Address:<br></br>
            <input
              id="accIn"
              type="email"
              name="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={(e) => handleChange(e, user.id)}
            />
          </p>
          <p>
            Password:<br></br>
            <input
              id="accIn"
              type="password"
              name="current_password"
              placeholder="Current Password"
              value={formData.current_password}
              onChange={(e) => handleChange(e, user.id)}
            />
          </p>
          <p>
            <input
              id="accIn"
              type="password"
              name="new_password"
              placeholder="New Password"
              value={formData.new_password}
              onChange={(e) => handleChange(e, user.id)}
            />
          </p>
          <p>
            <input
              id="accIn"
              type="password"
              name="confirm_password"
              placeholder="Confirm Password"
              value={formData.confirm_password}
              onChange={(e) => handleChange(e, user.id)}
            />
          </p>
          <hr></hr>
          <button id="accIn" type="submit" className="mb-2">
            Save Changes
          </button>
          <br />
        </form>
      </div>
    </div>
  );
}

export default EditProfile;
