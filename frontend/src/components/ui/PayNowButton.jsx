import React from "react";
import { useNavigate } from "react-router";
import { Button } from "react-bootstrap";
import * as styles from "./PayNowButton.module.css";

const PayNowButton = ({ auctionID }) => {
    const navigate = useNavigate();

    const handlePayNow = () => {
        navigate(`/checkout?item=${auctionID}`);
    };

    return (
        <Button className={styles.payNowButton} onClick={handlePayNow}>
            Pay Now
        </Button>
    );
};

export default PayNowButton;