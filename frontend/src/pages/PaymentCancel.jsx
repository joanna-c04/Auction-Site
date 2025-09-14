import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';

const PaymentCancel = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const queryParams = new URLSearchParams(location.search);
    const auctionId = queryParams.get('item');

    useEffect(() => {
        if (auctionId) {
            navigate(`/checkout?item=${auctionId}`);
        }
    }, [auctionId, navigate]);

    return <p>Redirecting...</p>;
};

export default PaymentCancel;