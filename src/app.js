// app is kept separate from server.js so the tests can use it without starting a server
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

// needs all 4 args for express to treat it as the error handler
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body must be valid JSON' });
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

module.exports = app;
