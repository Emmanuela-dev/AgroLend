/**
 * Incoming SMS webhook (optional).
 *
 * Farmers can text keywords to get quick information without USSD.
 * Example commands:
 *   STATUS        → check active loan status
 *   BALANCE       → check remaining balance
 *   HELP          → usage instructions
 *
 * Register this endpoint as your SMS callback in the AT dashboard.
 */

const express = require('express');
const router = express.Router();
const { sms } = require('../services/africastalking');

const KEYWORDS = {
  STATUS: (phone) =>
    `AgroLend: Loan AL-00423 | Amount: KES 30,000 | Status: ACTIVE | Next due: KES 2,750 on 15 Aug 2026`,
  BALANCE: (phone) =>
    `AgroLend: Remaining balance on loan AL-00423 is KES 18,500. You've paid KES 11,500 so far. Keep it up!`,
  HELP: (phone) =>
    `AgroLend SMS commands:\nSTATUS - loan status\nBALANCE - remaining balance\nDial *384*XXXXX# to apply for a loan.`,
};

router.use(async (req, res) => {
  const { from, to, text } = req.body;
  const command = (text || '').trim().toUpperCase();
  const handler = KEYWORDS[command];

  if (handler) {
    const message = handler(from);
    try {
      await sms.send({ to: [from], message, from: 'AgroLend' });
    } catch (err) {
      console.error('SMS reply failed:', err.message);
    }
  }
  // AT expects a 200 OK regardless
  res.sendStatus(200);
});

module.exports = router;
