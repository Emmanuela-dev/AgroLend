/**
 * Mock customer database.
 *
 * In production, replace lookupByPhone() and lookupByNameAndId() with real
 * database queries (PostgreSQL, MongoDB, etc.).
 *
 * Loan limit logic:
 *   - New customer (no history)  → KES 10,000 starter limit
 *   - 1 repaid loan              → KES 30,000
 *   - 2+ repaid loans, on-time   → KES 80,000
 *   - Active loan exists         → blocked (must repay first)
 *   - Defaulted loan             → blocked
 */

const CUSTOMERS = {
  '254700000000': {
    name: 'John Kamau',
    idNumber: '12345678',
    phone: '+254700000000',
    farmSize: 80,
    cropType: 'maize',
    experience: 8,
    income: 120000,
    loanHistory: [
      { id: 'AL-00100', amount: 10000, status: 'repaid', onTime: true },
      { id: 'AL-00200', amount: 20000, status: 'repaid', onTime: true },
    ],
    activeLoan: null,
  },
  '254711111111': {
    name: 'Mary Wanjiku',
    idNumber: '87654321',
    phone: '+254711111111',
    farmSize: 30,
    cropType: 'vegetables',
    experience: 3,
    income: 60000,
    loanHistory: [],
    activeLoan: null,
  },
  '254722222222': {
    name: 'Peter Otieno',
    idNumber: '11223344',
    phone: '+254722222222',
    farmSize: 50,
    cropType: 'wheat',
    experience: 5,
    income: 90000,
    loanHistory: [
      { id: 'AL-00300', amount: 15000, status: 'repaid', onTime: false },
    ],
    activeLoan: { id: 'AL-00400', amount: 25000, status: 'active', nextPayment: 2750, dueDate: '15 Aug 2026' },
  },
  '254733333333': {
    name: 'Grace Njeri',
    idNumber: '55667788',
    phone: '+254733333333',
    farmSize: 20,
    cropType: 'tomatoes',
    experience: 2,
    income: 45000,
    loanHistory: [
      { id: 'AL-00500', amount: 8000, status: 'defaulted', onTime: false },
    ],
    activeLoan: null,
  },
};

/**
 * Look up a customer by their phone number (E.164 without +, e.g. "254700000000").
 * Returns null if not found.
 */
function lookupByPhone(phone) {
  // Normalise: strip leading + or 0, ensure starts with country code
  const normalised = phone.replace(/^\+/, '');
  return CUSTOMERS[normalised] || null;
}

/**
 * Verify that the name and ID number match a customer record.
 * Case-insensitive name match, checks first word (first name) only to be lenient.
 */
function verifyIdentity(customer, inputName, inputId) {
  if (!customer) return false;
  const nameMatch = customer.name.toLowerCase().startsWith(inputName.trim().toLowerCase());
  const idMatch = customer.idNumber === inputId.trim();
  return nameMatch && idMatch;
}

/**
 * Compute the loan limit and eligibility for a customer.
 * Returns { eligible, limit, reason, profile }
 */
function assessEligibility(customer) {
  if (!customer) {
    return { eligible: false, limit: 0, reason: 'not_registered' };
  }

  // Block if active loan exists
  if (customer.activeLoan) {
    return {
      eligible: false,
      limit: 0,
      reason: 'active_loan',
      activeLoan: customer.activeLoan,
    };
  }

  // Block if defaulted loan
  const hasDefault = customer.loanHistory.some((l) => l.status === 'defaulted');
  if (hasDefault) {
    return { eligible: false, limit: 0, reason: 'defaulted' };
  }

  const repaidLoans = customer.loanHistory.filter((l) => l.status === 'repaid');
  const onTimeRepaid = repaidLoans.filter((l) => l.onTime).length;

  let limit;
  if (repaidLoans.length === 0) {
    limit = 10000;   // new customer starter limit
  } else if (onTimeRepaid >= 2) {
    limit = 80000;
  } else if (onTimeRepaid === 1) {
    limit = 30000;
  } else {
    limit = 15000;   // repaid but late
  }

  return {
    eligible: true,
    limit,
    reason: 'approved',
    profile: {
      farmSize: customer.farmSize,
      cropType: customer.cropType,
      experience: customer.experience,
      income: customer.income,
    },
    loanCount: repaidLoans.length,
  };
}

module.exports = { lookupByPhone, verifyIdentity, assessEligibility };
