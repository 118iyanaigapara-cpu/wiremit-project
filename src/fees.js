// Task 2: fixed fee calculation.
// Bugs in the original:
//   1. 0.3 is 30%, not 3%  -> use 3 / 100
//   2. `fee == 2` compares instead of assigning, so the minimum was never applied
//   3. round(fee) rounds to whole dollars -> round to cents
//   4. floats for money drift (e.g. 66.67 * 0.03) -> work in integer cents

const MIN_FEE_CENTS = 200;

function calculateFee(amount) {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) {
    throw new TypeError('amount must be a finite number');
  }
  const amountCents = Math.round(amount * 100);
  const feeCents = Math.max(Math.round((amountCents * 3) / 100), MIN_FEE_CENTS);
  return feeCents / 100;
}

module.exports = { calculateFee };
