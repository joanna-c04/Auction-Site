import React from 'react';
import { loadStripe } from '@stripe/stripe-js';

// Your Stripe publishable test key (safe to expose on frontend)
const stripePromise = loadStripe('pk_test_your_public_key_here');

const StripeCheckoutButton = () => {
  const handleCheckout = async () => {
    const response = await fetch('http://localhost:5000/api/create-checkout-session', {
      method: 'POST',
    });

    const session = await response.json();

    const stripe = await stripePromise;
    const result = await stripe.redirectToCheckout({
      sessionId: session.id,
    });

    if (result.error) {
      console.error(result.error.message);
    }
  };

  return (
    <button onClick={handleCheckout}>
      Pay with Stripe
    </button>
  );
};

export default StripeCheckoutButton;
