/**
 * AgroLend USSD flow — *384*42426#
 *
 * ┌─ IDENTITY VERIFICATION (every session) ──────────────────────────────────┐
 * │  Enter first name → Enter ID number                                       │
 * │  System checks customer DB:                                                │
 * │    ✗ Not found / mismatch → END (not registered)                          │
 * │    ✗ Active loan          → END (must repay first)                        │
 * │    ✗ Defaulted loan       → END (blocked)                                 │
 * │    ✓ Verified             → Main Menu (with pre-computed loan limit)      │
 * └──────────────────────────────────────────────────────────────────────────┘
 *
 * Main Menu
 *   1. Apply for Loan      — amount (≤ limit) → purpose → period
 *                            → AI score → confirm → SMS sent
 *   2. My Loan Limit       — shows current limit & history summary
 *   3. Check Loan Status   — active loan details
 *   4. Make a Payment      — M-Pesa paybill details
 *   0. Exit
 */

const express = require('express');
const router = express.Router();
const sessionStore = require('../services/sessionStore');
const { calculateScore } = require('../services/loanScoring');
const { lookupByPhone, verifyIdentity, assessEligibility } = require('../services/customerDb');
const { sms } = require('../services/africastalking');

const PURPOSES = ['equipment', 'seeds', 'land', 'livestock', 'other'];
const PERIOD_MAP = { 1: 6, 2: 12, 3: 24, 4: 36 };

// ── Helpers ──────────────────────────────────────────────────────────────────

function respond(res, text, end = false) {
  res.set('Content-Type', 'text/plain');
  res.send(`${end ? 'END' : 'CON'} ${text}`);
}

async function sendSMS(phone, message) {
  try {
    await sms.send({ to: [phone], message, from: 'AgroLend' });
  } catch (err) {
    console.error('SMS failed:', err.message);
  }
}

function fmt(n) {
  return Number(n).toLocaleString('en-KE');
}

// ── Main handler ─────────────────────────────────────────────────────────────

router.use(async (req, res) => {
  const { sessionId, phoneNumber, text = '' } = req.body;

  const parts  = text.split('*').filter((p) => p !== '');
  const level  = parts.length;
  let   session = sessionStore.get(sessionId) || {};

  // ══════════════════════════════════════════════════════════════════════════
  // PHASE 1 — IDENTITY VERIFICATION  (levels 0, 1, 2)
  // ══════════════════════════════════════════════════════════════════════════

  // level 0 — first contact
  if (level === 0) {
    sessionStore.set(sessionId, { phase: 'verify' });
    return respond(res, 'Welcome to AgroLend\nFarmer Loan Services\n\nEnter your first name:');
  }

  // level 1 — have first name, ask ID
  if (level === 1) {
    sessionStore.set(sessionId, { phase: 'verify', name: parts[0] });
    return respond(res, `Hello ${parts[0]},\nEnter your National ID number:`);
  }

  // level 2 — have name + ID → look up and verify
  if (level === 2) {
    const inputName = parts[0];
    const inputId   = parts[1];

    const customer    = lookupByPhone(phoneNumber);
    const isVerified  = verifyIdentity(customer, inputName, inputId);

    if (!customer || !isVerified) {
      sessionStore.del(sessionId);
      return respond(
        res,
        'Identity verification failed.\n\nYour name or ID does not match\nour records.\n\nTo register, visit your nearest\nAgroLend agent or call 0800 720 xxx.',
        true,
      );
    }

    const eligibility = assessEligibility(customer);

    // ── Blocked: active loan ─────────────────────────────────────────────
    if (eligibility.reason === 'active_loan') {
      const loan = eligibility.activeLoan;
      sessionStore.del(sessionId);
      return respond(
        res,
        `Hi ${customer.name.split(' ')[0]},\n\nYou have an active loan:\nID: ${loan.id}\nAmount: KES ${fmt(loan.amount)}\nNext payment: KES ${fmt(loan.nextPayment)}\nDue: ${loan.dueDate}\n\nPlease repay before applying\nfor a new loan.\n\nPaybill: 400200\nAccount: Your phone number`,
        true,
      );
    }

    // ── Blocked: defaulted ───────────────────────────────────────────────
    if (eligibility.reason === 'defaulted') {
      sessionStore.del(sessionId);
      return respond(
        res,
        `Hi ${customer.name.split(' ')[0]},\n\nYour account has a defaulted\nloan on record.\n\nPlease visit your nearest\nAgroLend branch to resolve\nthis before applying.\n\nCall: 0800 720 xxx`,
        true,
      );
    }

    // ── Verified & eligible ──────────────────────────────────────────────
    sessionStore.set(sessionId, {
      phase: 'menu',
      customer,
      eligibility,
      name: inputName,
    });

    const firstName = customer.name.split(' ')[0];
    return respond(
      res,
      `Verified ✓ Welcome ${firstName}!\n` +
      `Loan limit: KES ${fmt(eligibility.limit)}\n\n` +
      `1. Apply for Loan\n` +
      `2. My Loan Limit\n` +
      `3. Check Loan Status\n` +
      `4. Make a Payment\n` +
      `0. Exit`,
    );
  }

  // ══════════════════════════════════════════════════════════════════════════
  // PHASE 2 — MAIN MENU & SUB-FLOWS  (level 3+)
  // ══════════════════════════════════════════════════════════════════════════

  // Reload session (must exist by now)
  session = sessionStore.get(sessionId);
  if (!session || session.phase !== 'menu') {
    sessionStore.del(sessionId);
    return respond(res, 'Session expired.\nPlease dial again.', true);
  }

  const { customer, eligibility } = session;
  const menuChoice = parts[2]; // index 2 = first choice after name+ID

  // ── Exit ──────────────────────────────────────────────────────────────────
  if (menuChoice === '0') {
    sessionStore.del(sessionId);
    return respond(res, 'Thank you for using AgroLend.\nGoodbye!', true);
  }

  // ── 2. My Loan Limit ──────────────────────────────────────────────────────
  if (menuChoice === '2') {
    const repaid = customer.loanHistory.filter((l) => l.status === 'repaid').length;
    const onTime = customer.loanHistory.filter((l) => l.onTime).length;

    sessionStore.del(sessionId);
    return respond(
      res,
      `${customer.name.split(' ')[0]}'s Loan Profile\n` +
      `─────────────────\n` +
      `Limit:      KES ${fmt(eligibility.limit)}\n` +
      `Loans repaid: ${repaid}\n` +
      `On-time:    ${onTime}\n` +
      `Status:     Active\n\n` +
      `Repay loans on time to\nincrease your limit.\n` +
      `Next tier: KES ${fmt(Math.min(eligibility.limit * 2, 100000))}`,
      true,
    );
  }

  // ── 3. Check Loan Status ──────────────────────────────────────────────────
  if (menuChoice === '3') {
    if (!customer.activeLoan) {
      sessionStore.del(sessionId);
      return respond(res, 'You have no active loans.\n\nDial again to apply.', true);
    }
    const loan = customer.activeLoan;
    sessionStore.del(sessionId);
    return respond(
      res,
      `Active Loan\n───────────\n` +
      `ID: ${loan.id}\n` +
      `Amount: KES ${fmt(loan.amount)}\n` +
      `Status: ${loan.status.toUpperCase()}\n` +
      `Next payment:\n  KES ${fmt(loan.nextPayment)}\n  Due: ${loan.dueDate}`,
      true,
    );
  }

  // ── 4. Make a Payment ────────────────────────────────────────────────────
  if (menuChoice === '4') {
    sessionStore.del(sessionId);
    return respond(
      res,
      'Repay via M-Pesa:\n─────────────────\nPaybill: 400200\nAccount: Your phone no.\nMin: KES 500\n\nSMS BALANCE to 20880\nfor your balance.',
      true,
    );
  }

  // ── 1. Apply for Loan ────────────────────────────────────────────────────
  if (menuChoice === '1') {
    const appLevel = level - 3; // 0-indexed steps within apply sub-flow

    // appLevel 0 — ask amount
    if (appLevel === 0) {
      return respond(
        res,
        `Enter loan amount (KES)\nMax limit: KES ${fmt(eligibility.limit)}\n\ne.g. ${Math.floor(eligibility.limit / 2)}`,
      );
    }

    const rawAmount = parts[3];
    const amount    = parseInt(rawAmount, 10);

    // appLevel 1 — validate amount, ask purpose
    if (appLevel === 1) {
      if (isNaN(amount) || amount < 1000) {
        return respond(res, 'Minimum loan is KES 1,000.\nEnter loan amount (KES):');
      }
      if (amount > eligibility.limit) {
        return respond(
          res,
          `Amount exceeds your limit.\nYour limit: KES ${fmt(eligibility.limit)}\n\nEnter a lower amount:`,
        );
      }
      return respond(
        res,
        'Select loan purpose:\n1. Equipment/Tools\n2. Seeds & Fertilizer\n3. Land Expansion\n4. Livestock\n5. Other',
      );
    }

    const purposeIdx = parseInt(parts[4], 10);

    // appLevel 2 — validate purpose, ask repayment period
    if (appLevel === 2) {
      if (purposeIdx < 1 || purposeIdx > 5) {
        return respond(
          res,
          'Invalid choice.\nSelect purpose:\n1. Equipment\n2. Seeds\n3. Land\n4. Livestock\n5. Other',
        );
      }
      return respond(
        res,
        'Select repayment period:\n1. 6 months\n2. 12 months\n3. 24 months\n4. 36 months',
      );
    }

    // appLevel 3 — compute AI score, show offer
    if (appLevel === 3) {
      const periodChoice   = parseInt(parts[5], 10);
      const repaymentPeriod = PERIOD_MAP[periodChoice] || 12;
      const purpose        = PURPOSES[(purposeIdx - 1)] || 'other';
      const profile        = eligibility.profile;

      const result = calculateScore({
        amount,
        farmSize: profile.farmSize,
        experience: profile.experience,
        income: profile.income,
        cropType: profile.cropType,
        purpose,
        repaymentPeriod,
      });

      // Persist offer in session
      sessionStore.set(sessionId, {
        ...session,
        offer: { amount, purpose, repaymentPeriod, result },
      });

      const riskEmoji = result.riskLevel === 'low' ? '✓' : result.riskLevel === 'medium' ? '!' : 'X';

      return respond(
        res,
        `── Loan Offer ──────────\n` +
        `Score:   ${result.score}/100 [${riskEmoji}]\n` +
        `Amount:  KES ${fmt(amount)}\n` +
        `Rate:    ${result.interestRate}% p.a.\n` +
        `Monthly: KES ${fmt(result.monthlyPayment)}\n` +
        `Period:  ${repaymentPeriod} months\n` +
        `────────────────────────\n` +
        `1. Accept & Submit\n` +
        `2. Cancel`,
      );
    }

    // appLevel 4 — confirmation
    if (appLevel === 4) {
      const confirm = parts[6];

      if (confirm === '1') {
        const { offer } = sessionStore.get(sessionId) || session;
        const ref = 'AL-' + Date.now().toString().slice(-6);

        // SMS confirmation
        await sendSMS(
          phoneNumber,
          `AgroLend: Loan ref ${ref} submitted!\n` +
          `Amount: KES ${fmt(offer.amount)}\n` +
          `Rate: ${offer.result.interestRate}% p.a.\n` +
          `Monthly: KES ${fmt(offer.result.monthlyPayment)}\n` +
          `A loan officer will call you within 24 hrs.`,
        );

        sessionStore.del(sessionId);
        return respond(
          res,
          `Submitted! ✓\nRef: ${ref}\n\nKES ${fmt(offer.amount)} loan\nprocessing started.\n\nSMS confirmation sent.\nExpect a call within 24 hrs.`,
          true,
        );
      } else {
        sessionStore.del(sessionId);
        return respond(res, 'Application cancelled.\nDial again to restart.', true);
      }
    }
  }

  // Fallback
  return respond(
    res,
    `Invalid option.\n\n1. Apply for Loan\n2. My Loan Limit\n3. Loan Status\n4. Make a Payment\n0. Exit`,
  );
});

module.exports = router;
