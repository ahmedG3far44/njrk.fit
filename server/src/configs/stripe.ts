import { env } from './env';
import Stripe from 'stripe';

// Stripe throws at construction without a key. An inert placeholder lets the
// API boot locally; real keys/price IDs are needed for billing features.
const stripe = new Stripe(env.STRIPE_SECRET_KEY || 'sk_test_local_dev_placeholder', {
    apiVersion: '2026-03-25.dahlia',
});

export default stripe;
