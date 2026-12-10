// Express app (exported separately from server.js so tests can import it).
const express = require('express');
const healthRoutes = require('./routes/health');
const transferRoutes = require('./routes/transfers');
const customerRoutes = require('./routes/customers');

const app = express();
app.use(express.json());

app.use('/health', healthRoutes);
app.use('/transfers', transferRoutes);
app.use('/customers', customerRoutes);

app.use((req, res) => res.status(404).json({ error: 'Not found' }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body must be valid JSON' });
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

module.exports = app;
