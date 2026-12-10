const router = require('express').Router();
const pool = require('../db');

// returns 503 if we can't reach the db
router.get('/', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok' });
  } catch (err) {
    res.status(503).json({ status: 'error', error: 'Database unreachable' });
  }
});

module.exports = router;
