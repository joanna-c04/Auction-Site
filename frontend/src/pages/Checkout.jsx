import React, { useState, useEffect, useContext } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { fetchAuction } from '../utils/auctionService';
import * as styles from './Checkout.module.css';
import { loadStripe } from '@stripe/stripe-js';
import API_BASE_URL from "../config";

const stripePromise = loadStripe('pk_test_51R6w3O2eTerO7GjX1EZNrKHk1QJLbmOiZjLanmymP0IZdsRi4laXdjD85CJPf4KTxUlcTlYOsa9DT3UEmKIox9KA00v2ynYMaT');

const Checkout = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const queryParams = new URLSearchParams(location.search);
    const auctionId = queryParams.get('item');
    const [auction, setAuction] = useState(null);
    const { user } = useContext(AuthContext);
    const [paymentStatus, setPaymentStatus] = useState(null); // 'success', 'error', 'cancel'
    const [loading, setLoading] = useState(true);
    const [processingPayment, setProcessingPayment] = useState(false);

    useEffect(() => {
        if (!auctionId) {
            console.error('Auction ID is undefined');
            setLoading(false);
            return;
        }

        const getAuction = async () => {
            try {
                const data = await fetchAuction(auctionId);
                setAuction(data);
                setLoading(false);
            } catch (err) {
                console.error('Failed to fetch auction:', err);
                setLoading(false);
            }
        };
        getAuction();
    }, [auctionId]);

    useEffect(() => {
        const paymentSuccess = queryParams.get('success');
        if (paymentSuccess === 'true') {
            setPaymentStatus('success');
        } else if (paymentSuccess === 'false') {
            setPaymentStatus('error');
        } else if (location.pathname === '/cancel') {
            setPaymentStatus('cancel');
        }
    }, [location, queryParams]);

    const handleCheckout = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/create-checkout-session`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: auction.title,
                    amount: Math.round(auction.highest_bid * 100), // Stripe expects pence
                    success_url: `${window.location.origin}/success?item=${auctionId}`,
                    cancel_url: `${window.location.origin}/cancel?item=${auctionId}`,
                }),
            });

            const session = await response.json();
            const stripe = await stripePromise;

            const result = await stripe.redirectToCheckout({ sessionId: session.id });
            if (result.error) {
                console.error(result.error.message);
            }
        } catch (error) {
            console.error('Checkout error:', error);
        }
    };

    if (loading) return <p>Loading auction...</p>;
    if (!auction) return <p>Auction not found.</p>;

    if (paymentStatus === 'success') {
        return (
            <Container className="py-5 text-center">
                <h2>🎉 Payment Successful!</h2>
                <p>You’ve successfully paid for <strong>{auction.title}</strong>.</p>
            </Container>
        );
    }

    if (paymentStatus === 'error') {
        return (
            <Container className="py-5 text-center">
                <h2>❌ Payment Failed</h2>
                <p>There was an error processing your payment for <strong>{auction.title}</strong>. Please try again.</p>
            </Container>
        );
    }

    if (paymentStatus === 'cancel') {
        return (
            <Container className="py-5 text-center">
                <h2>⚠️ Payment Cancelled</h2>
                <p>Your payment for <strong>{auction.title}</strong> was cancelled.</p>
            </Container>
        );
    }

    return (
        <Container className="py-4">
            <h2 className="mb-4">Checkout</h2>
            <Row>
                {/* Auction Summary */}
                <Col md={6}>
                    <div style={{ border: "1px solid #ddd", borderRadius: "6px", padding: "16px", marginBottom: "16px" }}>
                        {auction.image_url && (
                            <img
                                src={auction.image_url}
                                alt={auction.title}
                                style={{ width: "100%", height: "auto", marginBottom: "12px", borderRadius: "4px" }}
                            />
                        )}
                        <h4>{auction.title}</h4>
                        <h5><strong>£{auction.highest_bid}</strong></h5>
                        <p>{auction.description}</p>
                    </div>
                </Col>

                {/* Payment Form */}
                <Col md={6}>
                    <h4 className="mb-3">Payment Details</h4>
                    <Button variant="primary" onClick={handleCheckout} className="w-100" disabled={processingPayment}>
                        {processingPayment ? 'Processing...' : 'Pay with Stripe'}
                    </Button>
                </Col>
            </Row>
        </Container>
    );
};

export default Checkout;