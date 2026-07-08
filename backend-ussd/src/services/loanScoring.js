/**
 * Lightweight loan scoring for USSD context.
 * Mirrors the logic in services/AILoanScoringService.ts but lives server-side
 * so the USSD backend can compute decisions independently.
 */

const CROP_SCORES = {
  maize: 85, corn: 85, wheat: 80, rice: 80,
  soybeans: 85, cotton: 75, vegetables: 70, fruits: 65,
};

const PURPOSE_SCORES = {
  equipment: 85, seeds: 80, fertilizer: 80,
  land: 75, livestock: 70, other: 60,
};

function scoreAmount(amount) {
  if (amount <= 10000) return 90;
  if (amount <= 25000) return 80;
  if (amount <= 50000) return 70;
  if (amount <= 100000) return 60;
  return 50;
}

function scoreExperience(years) {
  if (years >= 15) return 95;
  if (years >= 10) return 85;
  if (years >= 5) return 75;
  if (years >= 2) return 65;
  return 45;
}

function scoreIncome(income, amount) {
  const ratio = amount / income;
  if (ratio <= 0.1) return 95;
  if (ratio <= 0.2) return 85;
  if (ratio <= 0.3) return 75;
  if (ratio <= 0.4) return 65;
  if (ratio <= 0.5) return 55;
  return 40;
}

function scoreFarmSize(acres) {
  if (acres >= 500) return 90;
  if (acres >= 200) return 85;
  if (acres >= 100) return 80;
  if (acres >= 50) return 75;
  return 65;
}

function scoreCrop(crop) {
  const key = (crop || '').toLowerCase();
  for (const [name, score] of Object.entries(CROP_SCORES)) {
    if (key.includes(name)) return score;
  }
  return 70;
}

function scorePurpose(purpose) {
  const key = (purpose || '').toLowerCase();
  return PURPOSE_SCORES[key] ?? 65;
}

function scoreRepayment(months, amount) {
  const monthly = amount / months;
  if (monthly <= 500) return 90;
  if (monthly <= 1000) return 85;
  if (monthly <= 2000) return 80;
  if (monthly <= 3000) return 70;
  return 60;
}

/**
 * @param {{ amount, farmSize, experience, income, cropType, purpose, repaymentPeriod }} data
 * @returns {{ score: number, riskLevel: string, recommendation: string, interestRate: number, monthlyPayment: number }}
 */
function calculateScore(data) {
  const { amount, farmSize, experience, income, cropType, purpose, repaymentPeriod } = data;

  const factors = {
    amount: scoreAmount(amount),
    experience: scoreExperience(experience),
    income: scoreIncome(income, amount),
    farmSize: scoreFarmSize(farmSize),
    cropType: scoreCrop(cropType),
    purpose: scorePurpose(purpose),
    repayment: scoreRepayment(repaymentPeriod, amount),
  };

  const weights = {
    amount: 0.15, experience: 0.20, income: 0.25,
    farmSize: 0.10, cropType: 0.10, purpose: 0.10, repayment: 0.10,
  };

  let total = 0;
  for (const key of Object.keys(factors)) {
    total += factors[key] * weights[key];
  }
  const score = Math.max(0, Math.min(100, Math.round(total)));

  let riskLevel, interestRate;
  if (score >= 80) { riskLevel = 'low'; interestRate = 5.5; }
  else if (score >= 60) { riskLevel = 'medium'; interestRate = 6.5; }
  else { riskLevel = 'high'; interestRate = 8.0; }

  const monthlyRate = interestRate / 100 / 12;
  const monthlyPayment = monthlyRate === 0
    ? amount / repaymentPeriod
    : Math.round((amount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -repaymentPeriod)));

  let recommendation;
  if (score >= 80) recommendation = `Approved — ${interestRate}% annual rate`;
  else if (score >= 60) recommendation = `Conditionally approved — ${interestRate}% annual rate`;
  else recommendation = 'Further review required. Visit your nearest branch.';

  return { score, riskLevel, recommendation, interestRate, monthlyPayment };
}

module.exports = { calculateScore };
