import { useContext, useEffect, useState } from "react";
import { useParams } from "react-router";
import { AuthContext } from "../context/AuthContext";
import NotificationsList from "../components/features/NotificationsList";
import { fetchUserProfile } from "../utils/userData";
import * as styles from "./Notifications.module.css";

function NotificationsPage() {
  const { username } = useParams(); // Get username from URL
  const { user } = useContext(AuthContext);
  const [profileUser, setProfileUser] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getUserProfile = async () => {
      try {
        const userProfile = await fetchUserProfile(username);
        setProfileUser(userProfile);
        setLoading(false);
      } catch (error) {
        setError(error.message);
        setLoading(false);
      }
    };

    getUserProfile();
  }, [username]);

  if (loading) return <h2>Loading...</h2>;

  return (
    <div
      style={{
        padding: "2rem",
        width: "100vw",
      }}
    >
      {error ? (
        <h2 style={{ color: "red" }}>❌ {error}</h2>
      ) : (
        <>
          <hr></hr>

          {/* NotificationsList component */}
          {user && user.username === username && <NotificationsList />}
        </>
      )}
    </div>
  );
}

export default NotificationsPage;
