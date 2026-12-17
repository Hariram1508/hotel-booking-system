const crypto = require('crypto');

const TAX_RATE = 0.12;

const PROMO_CODES = {
  WELCOME10: {
    code: 'WELCOME10',
    type: 'percent',
    value: 10,
    minSubtotal: 0,
    description: '10% off your stay',
  },
  STAY500: {
    code: 'STAY500',
    type: 'flat',
    value: 500,
    minSubtotal: 3000,
    description: '₹500 off bookings of ₹3,000 or more',
  },
};

const parseDateOnly = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;

  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return null;

  return date;
};

const parseGuestCount = (value) => {
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  if (typeof value === 'string' && !/^\d+$/.test(value.trim())) return null;

  const guests = Number(value);
  return Number.isInteger(guests) && guests >= 1 && guests <= 10 ? guests : null;
};

const isValidEmail = (value) =>
  typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

/**
 * Compute subtotal, promo discount, 12% GST tax, and final total for a stay.
 */
const calculateBookingPricing = ({ pricePerNight, nights, promoCode = '' }) => {
  const subtotal = Math.max(0, Math.round(pricePerNight * nights));
  const normalizedCode = typeof promoCode === 'string' ? promoCode.trim().toUpperCase() : '';

  let discountAmount = 0;
  let appliedPromoCode = '';
  let promoError = '';

  if (normalizedCode) {
    const promo = PROMO_CODES[normalizedCode];
    if (!promo) {
      promoError = 'Invalid promo code';
    } else if (subtotal < promo.minSubtotal) {
      promoError = `${promo.code} requires a minimum subtotal of ₹${promo.minSubtotal.toLocaleString('en-IN')}`;
    } else {
      appliedPromoCode = promo.code;
      discountAmount =
        promo.type === 'percent'
          ? Math.round((subtotal * promo.value) / 100)
          : Math.min(subtotal, promo.value);
    }
  }

  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const taxAmount = Math.round(discountedSubtotal * TAX_RATE);
  const totalPrice = discountedSubtotal + taxAmount;

  return {
    nights,
    subtotal,
    discountAmount,
    appliedPromoCode,
    promoError,
    taxAmount,
    totalPrice,
  };
};

const generateBookingRef = () =>
  `SE-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

module.exports = {
  TAX_RATE,
  PROMO_CODES,
  parseDateOnly,
  parseGuestCount,
  isValidEmail,
  calculateBookingPricing,
  generateBookingRef,
};
