const router = require('express').Router();
const pool = require('../db');
const { calculateFee } = require('../fees');
const { wrap, parseId, isId, toTransfer } = require('../helpers');

const badRequest = (res, error) => res.status(400).json({ error });

// POST /transfers  body: { customerId, recipientId, amount }
router.post('/', wrap(async (req, res) => {
  const { customerId, recipientId, amount } = req.body || {};

  if (!isId(customerId)) return badRequest(res, 'customerId must be a positive integer');
  if (!isId(recipientId)) return badRequest(res, 'recipientId must be a positive integer');
  if (typeof amount !== 'number' || !Number.isFinite(amount)) {
    return badRequest(res, 'amount must be a number');
  }
  if (Math.abs(amount * 100 - Math.round(amount * 100)) > 1e-6) {
    return badRequest(res, 'amount can have at most 2 decimal places');
  }
  if (amount < 10 || amount > 1000) {
    return badRequest(res, 'amount must be between 10 and 1000 USD');
  }

  const customer = await pool.query('SELECT id FROM customers WHERE id = $1', [customerId]);
  if (customer.rowCount === 0) return badRequest(res, `customer ${customerId} does not exist`);

  const recipient = await pool.query(
    'SELECT id FROM recipients WHERE id = $1 AND customer_id = $2',
    [recipientId, customerId],
  );
  if (recipient.rowCount === 0) {
    return badRequest(res, `recipient ${recipientId} does not belong to customer ${customerId}`);
  }

  const fee = calculateFee(amount);
  const total = (Math.round(amount * 100) + Math.round(fee * 100)) / 100;

  const { rows } = await pool.query(
    `INSERT INTO transfers (customer_id, recipient_id, amount, fee, total, status)
     VALUES ($1, $2, $3, $4, $5, 'PENDING')
     RETURNING *`,
    [customerId, recipientId, amount, fee, total],
  );
  res.status(201).json(toTransfer(rows[0]));
}));

// GET /transfers/:id
router.get('/:id', wrap(async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return badRequest(res, 'id must be a positive integer');

  const { rows } = await pool.query('SELECT * FROM transfers WHERE id = $1', [id]);
  if (rows.length === 0) return res.status(404).json({ error: `transfer ${id} not found` });
  res.json(toTransfer(rows[0]));
}));

// PATCH /transfers/:id/cancel
router.patch('/:id/cancel', wrap(async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return badRequest(res, 'id must be a positive integer');

  // Single atomic update: only succeeds if the transfer is still PENDING.
  const updated = await pool.query(
    `UPDATE transfers SET status = 'CANCELLED'
     WHERE id = $1 AND status = 'PENDING'
     RETURNING *`,
    [id],
  );
  if (updated.rowCount === 1) return res.json(toTransfer(updated.rows[0]));

  const existing = await pool.query('SELECT status FROM transfers WHERE id = $1', [id]);
  if (existing.rowCount === 0) return res.status(404).json({ error: `transfer ${id} not found` });
  res.status(409).json({
    error: `transfer ${id} is ${existing.rows[0].status}; only PENDING transfers can be cancelled`,
  });
}));

module.exports = router;
