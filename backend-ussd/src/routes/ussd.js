/**
 * AgroLend USSD flow
 *
 * Dial code: *384*XXXXX# (configure in Africa's Talking dashboard)
 *
 * Flow:
 *  Main menu
 *    1 → Apply for Loan
 *        Enter amount → Enter purpose → Enter farm size →
 *        Enter experience → Enter income → Enter repayment months
 *        → Instant AI score + terms → Confirm (1=Yes / 2=No)
 *        → SMS confirmation sent
 *    2 → Check Loan Status  (stub — returns mock)
 *    3 → Make a Payment      (stub — returns mock)
 *    0 → Exit
 */

const express = require('express');
const router = express.Router();
const sessionStore = require('../services/sessionStore');
const { calculateScore } = require('../services/loanScoring');
const { sms } = require('../services/africastalking');

// Purposes available by index
const PURPOSES = ['equipment', 'seeds', 'land', 'livestock', 'other'];

/**
 * Send a USSD response.
 * @param {import('express').Response} res
 * @param {string} text   — message to display
 * @param {boolean} end   — true = END session, false = CON (continue)
 */
function respond(res, text, end = false) {
  const prefix = end ? 'END' : 'CON';
  res.set('Content-Type', 'text/plain');
  res.send(`${prefix} ${text}`);
}

/**
 * Send an SMS confirmation via Africa's Talking.
 */
async function sendConfirmationSMS(phone, amount, score, monthlyPayment, interestRate) {
  const message =
    `AgroLend: Your loan of KES ${amount.toLocaleString()} has been submitted!\n` +
    `AI Score: ${score}/100 | Rate: ${interestRate}% p.a.\n` +
    `Est. monthly payment: KES ${monthlyPayment.toLocaleString()}\n` +
    `A loan officer will call you within 24 hrs.`;

  try {
    await sms.send({ to: [phone], message, from: 'AgroLend' });
  } catch (err) {
    // Don't crash the USSD flow if SMS fails
    console.error('SMS send failed:', err.message);
  }
}

// ─── Main USSD handler ───────────────────────────────────────────────────────
router.use(async (req, res) => {
  const {
    sessionId,
    serviceCode,
    phoneNumber,
    text = '',
  } = req.body;

  // Africa's Talking concatenates all user inputs separated by '*'
  const parts = text.split('*').filter((p) => p !== '');
  const level = parts.length; // how many inputs have been collected

  // ── Main Menu (no input yet) ──────────────────────────────────────────────
  if (level === 0) {
    sessionStore.set(sessionId, {});
    return respond(
      res,
      'Welcome to AgroLend\n1. Apply for Loan\n2. Check Loan Status\n3. Make a Payment\n0. Exit',
    );
  }

  const choice = parts[0];

  // ── Exit ──────────────────────────────────────────────────────────────────
  if (choice === '0') {
    sessionStore.del(sessionId);
    return respond(res, 'Thank you for using AgroLend. Goodbye!', true);
  }

  // ── Check Loan Status (stub) ──────────────────────────────────────────────
  if (choice === '2') {
    return respond(
      res,
      'Your latest loan:\nID: AL-00423\nAmount: KES 30,000\nStatus: ACTIVE\nNext payment: KES 2,750 due 15 Aug 2026',
      true,
    );
  }

  // ── Make a Payment (stub) ─────────────────────────────────────────────────
  if (choice === '3') {
    return respond(
      res,
      'To repay your loan, send money via M-Pesa to:\nPaybill: 400200\nAccount: Your phone number\nMin amount: KES 500',
      true,
    );
  }

  // ── Loan Application flow (choice === '1') ────────────────────────────────
  if (choice === '1') {
    // level 1: picked "1. Apply" → ask for amount
    if (level === 1) {
      return respond(res, 'Enter loan amount in KES\n(e.g. 20000)\nMin: 5,000 | Max: 500,000');
    }

    const rawAmount = parts[1];

    // level 2: have amount → validate then ask purpose
    if (level === 2) {
      const amount = parseInt(rawAmount, 10);
      if (isNaN(amount) || amount < 5000 || amount > 500000) {
        return respond(
          res,
          'Invalid amount.\nPlease enter a value between\n5,000 and 500,000 KES:',
        );
      }
      return respond(
        res,
        'Select loan purpose:\n1. Equipment/Tools\n2. Seeds & Fertilizer\n3. Land Expansion\n4. Livestock\n5. Other',
      );
    }

    const purposeIndex = parseInt(parts[2], 10);

    // level 3: have purpose → ask farm size
    if (level === 3) {
      if (purposeIndex < 1 || purposeIndex > 5) {
        return respond(
          res,
          'Invalid selection.\nSelect purpose:\n1. Equipment\n2. Seeds\n3. Land\n4. Livestock\n5. Other',
        );
      }
      return respond(res, 'Enter your farm size in acres\n(e.g. 50)');
    }

    // level 4: have farm size → ask experience
    if (level === 4) {
      return respond(res, 'How many years have you\nbeen farming? (e.g. 5)');
    }

    // level 5: have experience → ask income
    if (level === 5) {
      return respond(res, 'Enter your estimated annual\nincome in KES (e.g. 120000)');
    }

    // level 6: have income → ask repayment period
    if (level === 6) {
      return respond(
        res,
        'Select repayment period:\n1. 6 months\n2. 12 months\n3. 24 months\n4. 36 months',
      );
    }

    // level 7: have repayment choice → compute score and show offer
    if (level === 7) {
      const PERIOD_MAP = { 1: 6, 2: 12, 3: 24, 4: 36 };
      const periodChoice = parseInt(parts[6], 10);
      const repaymentPeriod = PERIOD_MAP[periodChoice] || 12;

      const amount = parseInt(rawAmount, 10);
      const purpose = PURPOSES[(purposeIndex - 1)] || 'other';
      const farmSize = parseFloat(parts[3]) || 1;
      const experience = parseFloat(parts[4]) || 0;
      const income = parseFloat(parts[5]) || 1;

      // Crop type not collected over USSD to keep flow short — default to 'maize'
      const cropType = 'maize';

      const result = calculateScore({ amount, farmSize, experience, income, cropType, purpose, repaymentPeriod });

      // Save result in session for confirmation step
      sessionStore.set(sessionId, {
        amount, purpose, farmSize, experience, income, repaymentPeriod, result,
      });

      const riskEmoji = result.riskLevel === 'low' ? '✅' : result.riskLevel === 'medium' ? '⚠️' : '❌';

      return respond(
        res,
        `AI Score: ${result.score}/100 ${riskEmoji}\n` +
          `Amount: KES ${amount.toLocaleString()}\n` +
          `Rate: ${result.interestRate}% p.a.\n` +
          `Monthly: KES ${result.monthlyPayment.toLocaleString()}\n` +
          `Period: ${repaymentPeriod} months\n\n` +
          `1. Confirm & Submit\n2. Cancel`,
      );
    }

    // level 8: confirmation
    if (level === 8) {
      const confirm = parts[7];
      if (confirm === '1') {
        const session = sessionStore.get(sessionId);
        if (session) {
          // Fire and forget SMS
          sendConfirmationSMS(
            phoneNumber,
            session.amount,
            session.result.score,
            session.result.monthlyPayment,
            session.result.interestRate,
          );
        }
        sessionStore.del(sessionId);
        return respond(
          res,
          'Application submitted!\nRef: AL-' + Date.now().toString().slice(-6) + '\nYou will receive an SMS\nconfirmation shortly.',
          true,
        );
      } else {
        sessionStore.del(sessionId);
        return respond(res, 'Application cancelled.\nDial again to restart.', true);
      }
    }
  }

  // Fallback — invalid top-level choice
  return respond(res, 'Invalid option.\n0. Back to main menu');
});

module.exports = router;
