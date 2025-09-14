import React from "react";
import * as styles from "./AuthStatusBadge.module.css";

const AuthStatusBadge = ({ authStatus }) => {
    return (
        <div className={`${styles.authStatusBadge}`}>
            {authStatus === "approved" ? (
                <span className={`${styles.authenticBadge}`}>✅ Authentic</span>
            ) : authStatus === "rejected" || authStatus === "Unknown" ? (
                <span className={`${styles.unknownBadge}`}>❓ Unknown</span>
            ) : authStatus === "pending_manager_assignment" || authStatus === "pending_expert_approval" ? (
                <span className={`${styles.pendingBadge}`}>⏳ Pending</span>
            ) : (
                <span className={`${styles.loadingBadge}`}>🔄 Loading</span>
            )}
        </div>
    );
};

export default AuthStatusBadge;