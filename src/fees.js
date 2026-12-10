// Task 2 - fee is 3% of the amount, minimum $2
// problems with the old version:
// - used 0.3 (30%) instead of 3%
// - "fee == 2" just compares, so the minimum never got applied
// - round() rounded to whole dollars instead of cents
// working in cents so we don't get floating point weirdness

const MIN_FEE_CENTS = 200;

function calculateFee(amount) {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) {
    throw new TypeError('amount must be a number');
  }
  const cents = Math.round(amount * 100);
  const feeCents = Math.max(Math.round((cents * 3) / 100), MIN_FEE_CENTS);
  return feeCents / 100;
}

module.exports = { calculateFee };
