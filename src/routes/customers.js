const router = require('express').Router();
const pool = require('../db');
const { STATUSES, wrap, parseId, toTransfer } = require('../helpers');

// GET /customers/:id/transfers?status=PENDING -> newest first
router.get('/:id/transfers', wrap(async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'id must be a positive integer' });

  const { status } = req.query;
  if (status !== undefined && !STATUSES.includes(status)) {
    return res.status(400).json({ error: `status must be one of ${STATUSES.join(', ')}` });
  }

  const customer = await pool.query('SELECT id FROM customers WHERE id = $1', [id]);
  if (customer.rowCount === 0) return res.status(404).json({ error: `customer ${id} not found` });

  const { rows } = await pool.query(
    `SELECT * FROM transfers
     WHERE customer_id = $1 AND ($2::text IS NULL OR status = $2)
     ORDER BY created_at DESC, id DESC`,
    [id, status ?? null],
  );
  res.json(rows.map(toTransfer));
}));

module.exports = router;
