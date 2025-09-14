import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { Link } from 'react-router';
import styles from './NotificationsList.module.css';
import { fetchNotifications } from '../../utils/notificationService';

const NotificationsList = () => {
    const { user } = useContext(AuthContext); // Get the current user from AuthContext
    const [notifications, setNotifications] = useState([]); // Ensure initial state is an empty array

    useEffect(() => {
        const getNotifications = async () => {
            if (user) {
                const data = await fetchNotifications(user.id);
                setNotifications(data);
            }
        };

        getNotifications();
    }, [user]);

    return (
        <div className={styles.notificationsContainer}>
            <h2>Notifications</h2>
            {notifications.length === 0 ? (
                <p>No Notifications</p>
            ) : (
                <ul>
                    {notifications.map((notification) => (
                        <li key={notification.id} className={styles.notification}>
                            <Link to={`/item/${notification.auction_id}`}>
                                {new Date(notification.created_at).toLocaleString()} - {notification.message}
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default NotificationsList;