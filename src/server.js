require('dotenv').config();
const app = require('./app');

const port = Number(process.env.PORT || 3000);
app.listen(port, () => {
  console.log(`Transfers service listening on port ${port}`);
});
