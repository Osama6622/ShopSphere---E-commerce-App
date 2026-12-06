import { Coupon, DeliveryMethod } from '../models';

export const SEED_COUPONS: Coupon[] = [
  {
    code: 'WELCOME10',
    type: 'percentage',
    value: 10,
    minSubtotal: 50,
    description: '10% off orders of $50 or more',
    active: true,
  },
  {
    code: 'SPHERE25',
    type: 'fixed',
    value: 25,
    minSubtotal: 150,
    description: '$25 off orders of $150 or more',
    active: true,
  },
  {
    code: 'VIP20',
    type: 'percentage',
    value: 20,
    minSubtotal: 200,
    description: '20% off orders of $200 or more',
    active: true,
  },
];

export const DELIVERY_METHODS: DeliveryMethod[] = [
  {
    id: 'standard',
    name: 'Standard Shipping',
    description: 'Free on orders over $120. Tracked doorstep delivery.',
    estimatedDays: '3–5 business days',
    cost: 9.99,
  },
  {
    id: 'express',
    name: 'Express Air Delivery',
    description: 'Priority fulfillment with next-day dispatch.',
    estimatedDays: '1–2 business days',
    cost: 19.99,
  },
  {
    id: 'pickup',
    name: 'Storefront Pickup',
    description: 'Ready for pickup at our downtown showroom.',
    estimatedDays: 'Ready in 2 hours',
    cost: 0,
  },
];
