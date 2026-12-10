const router = require('express').Router();
const pool = require('../db');

// GET /health -> {"status":"ok"}, or 503 if the database can't be reached
router.get('/', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok' });
  } catch (err) {
    res.status(503).json({ status: 'error', error: 'Database unreachable' });
  }
});

module.exports = router;
