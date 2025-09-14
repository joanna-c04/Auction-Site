import React, { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { handlePayment } from '../utils/transactionService';

const PaymentSuccess = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const queryParams = new URLSearchParams(location.search);
    const auctionId = queryParams.get('item');
    const isProcessing = useRef(false);

    useEffect(() => {
        const processPayment = async () => {
            try {
                isProcessing.current = true;
                await handlePayment(auctionId);
                navigate(`/checkout?item=${auctionId}&success=true`);
            } catch (error) {
                console.error('Error processing payment:', error);
                navigate(`/checkout?item=${auctionId}&success=false`);
            } finally {
                isProcessing.current = false;
            }
        };

        if (auctionId && !isProcessing.current) {
            processPayment();
        }
    }, [auctionId, navigate]);

    return <p>Processing payment...</p>;
};

export default PaymentSuccess;