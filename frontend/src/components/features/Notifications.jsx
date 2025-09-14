import React, { useEffect, useState, useContext } from 'react';
import io from 'socket.io-client';
import styles from './Notifications.module.css';
import { AuthContext } from '../../context/AuthContext';
import API_BASE_URL from '../../config';

const socket = io(API_BASE_URL); // Use API_BASE_URL for the socket connection

const Notifications = () => {
    const { user } = useContext(AuthContext); // Get the current user from AuthContext
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        const handleNotification = (data) => {
            if (data.user_id === user?.id) {
                setNotifications((prevNotifications) => [
                    ...prevNotifications,
                    { message: data.message, type: data.type, id: Date.now() }
                ]);

                // Remove the notification after 5 seconds
                setTimeout(() => {
                    setNotifications((prevNotifications) =>
                        prevNotifications.filter((notification) => notification.id !== data.id)
                    );
                }, 5000);
            }
        };

        socket.on('outbid_notification', handleNotification);
        socket.on('auction_won', handleNotification);
        socket.on('auction_ended', handleNotification);

        return () => {
            socket.off('outbid_notification', handleNotification);
            socket.off('auction_won', handleNotification);
            socket.off('auction_ended', handleNotification);
        };
    }, [user]);

    return (
        <div className={styles.notificationsContainer}>
            {notifications.map((notification) => (
                <div key={notification.id} className={styles.notification}>
                    {notification.message}
                </div>
            ))}
        </div>
    );
};

export default Notifications;