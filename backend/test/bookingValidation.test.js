const test = require('node:test');
const assert = require('node:assert/strict');
const {
  parseDateOnly,
  parseGuestCount,
  isValidEmail,
} = require('../utils/bookingValidation');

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
