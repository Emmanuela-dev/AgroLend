export interface LoanApplicationData {
  amount: number;
  farmSize: number;
  experience: number;
  income: number;
  cropType: string;
  purpose: string;
  collateral: string;
  repaymentPeriod: number;
}

export interface AIScoreResult {
  score: number;
  riskLevel: 'low' | 'medium' | 'high';
  factors: {
    amount: number;
    experience: number;
    income: number;
    farmSize: number;
    cropType: number;
    purpose: number;
    collateral: number;
    repaymentPeriod: number;
  };
  recommendation: string;
  confidence: number;
}

export class AILoanScoringService {
  private static instance: AILoanScoringService;

  public static getInstance(): AILoanScoringService {
    if (!AILoanScoringService.instance) {
      AILoanScoringService.instance = new AILoanScoringService();
    }
    return AILoanScoringService.instance;
  }

  public calculateLoanScore(data: LoanApplicationData): AIScoreResult {
    const factors = {
      amount: this.scoreAmount(data.amount),
      experience: this.scoreExperience(data.experience),
      income: this.scoreIncome(data.income, data.amount),
      farmSize: this.scoreFarmSize(data.farmSize),
      cropType: this.scoreCropType(data.cropType),
      purpose: this.scorePurpose(data.purpose),
      collateral: this.scoreCollateral(data.collateral),
      repaymentPeriod: this.scoreRepaymentPeriod(data.repaymentPeriod, data.amount)
    };

    // Weighted scoring algorithm
    const weights = {
      amount: 0.15,
      experience: 0.20,
      income: 0.25,
      farmSize: 0.10,
      cropType: 0.10,
      purpose: 0.05,
      collateral: 0.10,
      repaymentPeriod: 0.05
    };

    let totalScore = 0;
    Object.keys(factors).forEach(key => {
      totalScore += factors[key as keyof typeof factors] * weights[key as keyof typeof weights];
    });

    // Add some randomness for realism (±5 points)
    totalScore += (Math.random() - 0.5) * 10;
    
    // Ensure score is between 0 and 100
    const finalScore = Math.max(0, Math.min(100, Math.round(totalScore)));

    return {
      score: finalScore,
      riskLevel: this.determineRiskLevel(finalScore),
      factors,
      recommendation: this.generateRecommendation(finalScore, data),
      confidence: this.calculateConfidence(factors)
    };
  }

  private scoreAmount(amount: number): number {
    // Lower amounts are less risky
    if (amount <= 10000) return 90;
    if (amount <= 25000) return 80;
    if (amount <= 50000) return 70;
    if (amount <= 100000) return 60;
    return 50;
  }

  private scoreExperience(years: number): number {
    // More experience = higher score
    if (years >= 15) return 95;
    if (years >= 10) return 85;
    if (years >= 5) return 75;
    if (years >= 2) return 65;
    return 45;
  }

  private scoreIncome(income: number, loanAmount: number): number {
    const debtToIncomeRatio = loanAmount / income;
    
    if (debtToIncomeRatio <= 0.1) return 95;
    if (debtToIncomeRatio <= 0.2) return 85;
    if (debtToIncomeRatio <= 0.3) return 75;
    if (debtToIncomeRatio <= 0.4) return 65;
    if (debtToIncomeRatio <= 0.5) return 55;
    return 40;
  }

  private scoreFarmSize(acres: number): number {
    // Larger farms generally more stable
    if (acres >= 500) return 90;
    if (acres >= 200) return 85;
    if (acres >= 100) return 80;
    if (acres >= 50) return 75;
    return 65;
  }

  private scoreCropType(cropType: string): number {
    const cropScores: { [key: string]: number } = {
      'corn': 85,
      'soybeans': 85,
      'wheat': 80,
      'cotton': 75,
      'rice': 80,
      'vegetables': 70,
      'fruits': 65,
      'organic': 60
    };

    const lowerCrop = cropType.toLowerCase();
    for (const crop in cropScores) {
      if (lowerCrop.includes(crop)) {
        return cropScores[crop];
      }
    }
    return 70; // Default score
  }

  private scorePurpose(purpose: string): number {
    const purposeScores: { [key: string]: number } = {
      'equipment': 85,
      'seeds': 80,
      'fertilizer': 80,
      'land': 75,
      'livestock': 70,
      'expansion': 65,
      'other': 60
    };

    const lowerPurpose = purpose.toLowerCase();
    for (const p in purposeScores) {
      if (lowerPurpose.includes(p)) {
        return purposeScores[p];
      }
    }
    return 65; // Default score
  }

  private scoreCollateral(collateral: string): number {
    if (!collateral || collateral.trim().length < 10) return 50;
    
    const lowerCollateral = collateral.toLowerCase();
    if (lowerCollateral.includes('equipment') || lowerCollateral.includes('machinery')) return 85;
    if (lowerCollateral.includes('land') || lowerCollateral.includes('property')) return 90;
    if (lowerCollateral.includes('livestock') || lowerCollateral.includes('cattle')) return 75;
    if (lowerCollateral.includes('crop') || lowerCollateral.includes('harvest')) return 70;
    
    return 65; // Default for other collateral
  }

  private scoreRepaymentPeriod(months: number, amount: number): number {
    const monthlyPayment = amount / months;
    
    // Reasonable monthly payments score higher
    if (monthlyPayment <= 500) return 90;
    if (monthlyPayment <= 1000) return 85;
    if (monthlyPayment <= 2000) return 80;
    if (monthlyPayment <= 3000) return 70;
    return 60;
  }

  private determineRiskLevel(score: number): 'low' | 'medium' | 'high' {
    if (score >= 80) return 'low';
    if (score >= 60) return 'medium';
    return 'high';
  }

  private generateRecommendation(score: number, data: LoanApplicationData): string {
    if (score >= 85) {
      return `Excellent creditworthiness. Recommend approval with premium rates (${(5.5 + Math.random()).toFixed(1)}% APR).`;
    } else if (score >= 75) {
      return `Good creditworthiness. Recommend approval with standard rates (${(6.5 + Math.random()).toFixed(1)}% APR).`;
    } else if (score >= 65) {
      return `Moderate risk. Consider approval with higher rates (${(7.5 + Math.random()).toFixed(1)}% APR) and additional monitoring.`;
    } else if (score >= 50) {
      return `Higher risk profile. Recommend additional collateral or co-signer before approval.`;
    } else {
      return `High risk. Recommend rejection or significant risk mitigation measures.`;
    }
  }

  private calculateConfidence(factors: any): number {
    // Calculate confidence based on factor consistency
    const scores = Object.values(factors) as number[];
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    const variance = scores.reduce((acc, score) => acc + Math.pow(score - avg, 2), 0) / scores.length;
    const standardDeviation = Math.sqrt(variance);
    
    // Lower standard deviation = higher confidence
    const confidence = Math.max(60, Math.min(95, 95 - (standardDeviation * 2)));
    return Math.round(confidence);
  }

  public async processLoanApplication(data: LoanApplicationData): Promise<AIScoreResult> {
    // Simulate API processing time
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    return this.calculateLoanScore(data);
  }
}