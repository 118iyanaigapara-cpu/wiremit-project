// Small shared helpers for the routes.

const STATUSES = ['PENDING', 'PAID', 'FAILED', 'CANCELLED'];
const MAX_INT = 2147483647; // Postgres INTEGER limit

// Express 4 does not catch errors from async handlers; pass them to next().
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

// Positive integer id from a URL param, or null.
function parseId(value) {
  if (!/^\d+$/.test(String(value))) return null;
  const n = Number(value);
  return n >= 1 && n <= MAX_INT ? n : null;
}

const isId = (v) => Number.isInteger(v) && v >= 1 && v <= MAX_INT;

// DB row -> API shape. NUMERIC comes back from pg as a string.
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
