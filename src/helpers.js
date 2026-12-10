const STATUSES = ['PENDING', 'PAID', 'FAILED', 'CANCELLED'];
const MAX_INT = 2147483647; // biggest value for a postgres INTEGER

// express 4 doesn't catch errors in async routes, so send them to next()
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

// "12" -> 12, anything invalid -> null
function parseId(value) {
  if (!/^\d+$/.test(String(value))) return null;
  const n = Number(value);
  return n >= 1 && n <= MAX_INT ? n : null;
}

const isId = (v) => Number.isInteger(v) && v >= 1 && v <= MAX_INT;

// pg gives NUMERIC back as strings, so convert to numbers here
const toTransfer = (r) => ({
  id: r.id,
  customerId: r.customer_id,
  recipientId: r.recipient_id,
  amount: Number(r.amount),
  fee: Number(r.fee),
  total: Number(r.total),
  status: r.status,
  createdAt: r.created_at,
});

module.exports = { STATUSES, wrap, parseId, isId, toTransfer };
