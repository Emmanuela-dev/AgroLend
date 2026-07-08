require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

const ussdRouter = require('./routes/ussd');
const smsRouter = require('./routes/sms');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
// Africa's Talking sends USSD callbacks as application/x-www-form-urlencoded
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'AgroLend USSD Backend' }));

// USSD callback endpoint — register this URL in the AT dashboard
app.post('/ussd', ussdRouter);

// SMS inbox webhook (optional, for incoming SMS commands)
app.post('/sms/incoming', smsRouter);

app.listen(PORT, () => {
  console.log(`AgroLend USSD backend running on port ${PORT}`);
  console.log(`USSD endpoint: POST http://localhost:${PORT}/ussd`);
});
