const test = require('node:test');
const assert = require('node:assert/strict');
const {
  parseDateOnly,
  parseGuestCount,
  isValidEmail,
  calculateBookingPricing,
  generateBookingRef,
} = require('../utils/bookingValidation');
const {
  hashPassword,
  verifyPassword,
  signToken,
  verifyToken,
} = require('../utils/auth');

test('parseDateOnly accepts valid ISO calendar dates', () => {
  assert.equal(
    parseDateOnly('2028-02-29').toISOString(),
    '2028-02-29T00:00:00.000Z'
  );
});

test('parseDateOnly rejects malformed and impossible dates', () => {
  for (const value of ['2027-02-29', '2026-02-31', '2026-2-01', '2026-01-01T00:00:00Z']) {
    assert.equal(parseDateOnly(value), null);
  }
});

test('parseGuestCount accepts whole numbers from 1 through 10', () => {
  assert.equal(parseGuestCount('2'), 2);
  assert.equal(parseGuestCount(' 2 '), 2);
  assert.equal(parseGuestCount(10), 10);
});

test('parseGuestCount rejects invalid counts', () => {
  for (const value of ['0', '-1', '1.5', '11', 'abc', true]) {
    assert.equal(parseGuestCount(value), null);
  }
});

test('isValidEmail checks for a usable email address', () => {
  assert.equal(isValidEmail('guest+stay@example.com'), true);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(isValidEmail('guest @example.com'), false);
});

test('calculateBookingPricing computes subtotal, 12% GST, and promo discounts', () => {
  const standard = calculateBookingPricing({ pricePerNight: 2500, nights: 2 });
  assert.equal(standard.subtotal, 5000);
  assert.equal(standard.discountAmount, 0);
  assert.equal(standard.taxAmount, 600);
  assert.equal(standard.totalPrice, 5600);

  const percentPromo = calculateBookingPricing({
    pricePerNight: 2500,
    nights: 2,
    promoCode: 'welcome10',
  });
  assert.equal(percentPromo.appliedPromoCode, 'WELCOME10');
  assert.equal(percentPromo.discountAmount, 500);
  assert.equal(percentPromo.taxAmount, 540);
  assert.equal(percentPromo.totalPrice, 5040);

  const invalidPromo = calculateBookingPricing({
    pricePerNight: 1500,
    nights: 1,
    promoCode: 'STAY500',
  });
  assert.ok(invalidPromo.promoError.includes('minimum subtotal'));
});

test('generateBookingRef produces formatted SE-XXXXXX reference codes', () => {
  const ref = generateBookingRef();
  assert.match(ref, /^SE-[0-9A-F]{6}$/);
});

test('password hashing and JWT signing verify cleanly', () => {
  const hash = hashPassword('Admin@123');
  assert.equal(verifyPassword('Admin@123', hash), true);
  assert.equal(verifyPassword('wrong-pass', hash), false);

  const token = signToken({ id: '123', role: 'admin', email: 'admin@stayeasy.com' });
  const decoded = verifyToken(token);
  assert.equal(decoded.id, '123');
  assert.equal(decoded.role, 'admin');
  assert.equal(verifyToken(`${token}tamper`), null);
});
