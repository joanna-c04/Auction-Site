import React, { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import NotificationsList from "../components/features/NotificationsList";

function Notifications() {
  const { user } = useContext(AuthContext);

  // Check if the user is logged in
  if (user) {
    return (
      <div
        style={{
          padding: "2rem",
          width: "100vw",
        }}
      >
        <h2>Your Notifications</h2>
        <NotificationsList />
      </div>
    );
  } else {
    return <h2>You are not authorised to view these notifications.</h2>;
  }
}

export default Notifications;
