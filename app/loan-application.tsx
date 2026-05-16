import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Card, Title, TextInput, Button, SegmentedButtons, Paragraph, ProgressBar } from 'react-native-paper';
import { router } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';

interface LoanApplication {
  amount: string;
  purpose: string;
  farmSize: string;
  cropType: string;
  experience: string;
  income: string;
  collateral: string;
  repaymentPeriod: string;
}

export default function LoanApplicationScreen() {
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [aiScore, setAiScore] = useState<number | null>(null);
  
  const [formData, setFormData] = useState<LoanApplication>({
    amount: '',
    purpose: '',
    farmSize: '',
    cropType: '',
    experience: '',
    income: '',
    collateral: '',
    repaymentPeriod: '12'
  });

  const steps = [
    'Loan Details',
    'Farm Information', 
    'Financial Information',
    'AI Assessment'
  ];

  const loanPurposes = [
    { value: 'equipment', label: 'Equipment' },
    { value: 'seeds', label: 'Seeds & Fertilizer' },
    { value: 'land', label: 'Land Expansion' },
    { value: 'livestock', label: 'Livestock' },
    { value: 'other', label: 'Other' }
  ];

  const updateFormData = (field: keyof LoanApplication, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const calculateAIScore = () => {
    // Mock AI scoring algorithm
    let score = 50;
    
    // Amount factor (lower amounts = higher score)
    const amount = parseInt(formData.amount) || 0;
    if (amount < 20000) score += 20;
    else if (amount < 50000) score += 10;
    
    // Experience factor
    const experience = parseInt(formData.experience) || 0;
    if (experience > 10) score += 15;
    else if (experience > 5) score += 10;
    else if (experience > 2) score += 5;
    
    // Farm size factor
    const farmSize = parseInt(formData.farmSize) || 0;
    if (farmSize > 100) score += 10;
    else if (farmSize > 50) score += 5;
    
    // Income factor
    const income = parseInt(formData.income) || 0;
    if (income > 100000) score += 15;
    else if (income > 50000) score += 10;
    else if (income > 25000) score += 5;
    
    // Random factor for realism
    score += Math.random() * 10 - 5;
    
    return Math.min(Math.max(Math.round(score), 0), 100);
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      if (currentStep === steps.length - 2) {
        // Calculate AI score before final step
        const score = calculateAIScore();
        setAiScore(score);
      }
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      Alert.alert(
        'Application Submitted',
        `Your loan application has been submitted successfully! AI Score: ${aiScore}/100`,
        [
          {
            text: 'OK',
            onPress: () => router.back()
          }
        ]
      );
    }, 2000);
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <View>
            <TextInput
              label="Loan Amount ($)"
              value={formData.amount}
              onChangeText={(value) => updateFormData('amount', value)}
              mode="outlined"
              keyboardType="numeric"
              style={styles.input}
            />
            
            <Paragraph style={styles.label}>Loan Purpose</Paragraph>
            <SegmentedButtons
              value={formData.purpose}
              onValueChange={(value) => updateFormData('purpose', value)}
              buttons={loanPurposes}
              style={styles.segmentedButtons}
            />
            
            <TextInput
              label="Repayment Period (months)"
              value={formData.repaymentPeriod}
              onChangeText={(value) => updateFormData('repaymentPeriod', value)}
              mode="outlined"
              keyboardType="numeric"
              style={styles.input}
            />
          </View>
        );
        
      case 1:
        return (
          <View>
            <TextInput
              label="Farm Size (acres)"
              value={formData.farmSize}
              onChangeText={(value) => updateFormData('farmSize', value)}
              mode="outlined"
              keyboardType="numeric"
              style={styles.input}
            />
            
            <TextInput
              label="Primary Crop Type"
              value={formData.cropType}
              onChangeText={(value) => updateFormData('cropType', value)}
              mode="outlined"
              style={styles.input}
            />
            
            <TextInput
              label="Years of Farming Experience"
              value={formData.experience}
              onChangeText={(value) => updateFormData('experience', value)}
              mode="outlined"
              keyboardType="numeric"
              style={styles.input}
            />
          </View>
        );
        
      case 2:
        return (
          <View>
            <TextInput
              label="Annual Income ($)"
              value={formData.income}
              onChangeText={(value) => updateFormData('income', value)}
              mode="outlined"
              keyboardType="numeric"
              style={styles.input}
            />
            
            <TextInput
              label="Collateral Description"
              value={formData.collateral}
              onChangeText={(value) => updateFormData('collateral', value)}
              mode="outlined"
              multiline
              numberOfLines={3}
              style={styles.input}
            />
          </View>
        );
        
      case 3:
        return (
          <View style={styles.aiAssessment}>
            <Title style={styles.aiTitle}>AI Risk Assessment</Title>
            
            <Card style={styles.scoreCard}>
              <Card.Content>
                <Title style={[styles.scoreNumber, { color: getScoreColor(aiScore || 0) }]}>
                  {aiScore}/100
                </Title>
                <Paragraph style={styles.scoreLabel}>AI Credit Score</Paragraph>
                
                <View style={styles.scoreBreakdown}>
                  <Paragraph>• Loan Amount: {getAmountScore()}/25</Paragraph>
                  <Paragraph>• Experience: {getExperienceScore()}/20</Paragraph>
                  <Paragraph>• Farm Size: {getFarmSizeScore()}/15</Paragraph>
                  <Paragraph>• Income: {getIncomeScore()}/20</Paragraph>
                  <Paragraph>• Risk Factors: {getRiskScore()}/20</Paragraph>
                </View>
                
                <Paragraph style={styles.recommendation}>
                  {getRecommendation(aiScore || 0)}
                </Paragraph>
              </Card.Content>
            </Card>
          </View>
        );
        
      default:
        return null;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return '#4caf50';
    if (score >= 60) return '#ff9800';
    return '#f44336';
  };

  const getAmountScore = () => {
    const amount = parseInt(formData.amount) || 0;
    if (amount < 20000) return 20;
    if (amount < 50000) return 15;
    return 10;
  };

  const getExperienceScore = () => {
    const experience = parseInt(formData.experience) || 0;
    if (experience > 10) return 15;
    if (experience > 5) return 10;
    if (experience > 2) return 5;
    return 0;
  };

  const getFarmSizeScore = () => {
    const farmSize = parseInt(formData.farmSize) || 0;
    if (farmSize > 100) return 10;
    if (farmSize > 50) return 7;
    return 5;
  };

  const getIncomeScore = () => {
    const income = parseInt(formData.income) || 0;
    if (income > 100000) return 15;
    if (income > 50000) return 10;
    if (income > 25000) return 5;
    return 0;
  };

  const getRiskScore = () => {
    return Math.floor(Math.random() * 20) + 10; // Mock risk assessment
  };

  const getRecommendation = (score: number) => {
    if (score >= 80) return "Excellent creditworthiness. Loan approval highly likely with favorable terms.";
    if (score >= 60) return "Good creditworthiness. Loan approval likely with standard terms.";
    return "Moderate risk. Additional documentation may be required for approval.";
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 0:
        return formData.amount && formData.purpose && formData.repaymentPeriod;
      case 1:
        return formData.farmSize && formData.cropType && formData.experience;
      case 2:
        return formData.income && formData.collateral;
      case 3:
        return true;
      default:
        return false;
    }
  };

  return (
    <View style={styles.container}>
      <Card style={styles.progressCard}>
        <Card.Content>
          <Title>Step {currentStep + 1} of {steps.length}</Title>
          <Paragraph>{steps[currentStep]}</Paragraph>
          <ProgressBar 
            progress={(currentStep + 1) / steps.length} 
            style={styles.progressBar}
          />
        </Card.Content>
      </Card>

      <ScrollView style={styles.scrollView}>
        <Card style={styles.formCard}>
          <Card.Content>
            {renderStep()}
          </Card.Content>
        </Card>
      </ScrollView>

      <View style={styles.buttonContainer}>
        {currentStep > 0 && (
          <Button
            mode="outlined"
            onPress={handlePrevious}
            style={styles.button}
          >
            Previous
          </Button>
        )}
        
        {currentStep < steps.length - 1 ? (
          <Button
            mode="contained"
            onPress={handleNext}
            disabled={!isStepValid()}
            style={styles.button}
          >
            Next
          </Button>
        ) : (
          <Button
            mode="contained"
            onPress={handleSubmit}
            loading={loading}
            style={styles.button}
          >
            Submit Application
          </Button>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  progressCard: {
    margin: 16,
    marginBottom: 8,
  },
  progressBar: {
    marginTop: 8,
    height: 8,
  },
  scrollView: {
    flex: 1,
  },
  formCard: {
    margin: 16,
    marginTop: 8,
  },
  input: {
    marginBottom: 16,
  },
  label: {
    marginBottom: 8,
    fontWeight: 'bold',
  },
  segmentedButtons: {
    marginBottom: 16,
  },
  aiAssessment: {
    alignItems: 'center',
  },
  aiTitle: {
    marginBottom: 16,
    textAlign: 'center',
  },
  scoreCard: {
    width: '100%',
    backgroundColor: '#f8f9fa',
  },
  scoreNumber: {
    fontSize: 48,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  scoreLabel: {
    textAlign: 'center',
    marginBottom: 16,
  },
  scoreBreakdown: {
    marginBottom: 16,
  },
  recommendation: {
    fontStyle: 'italic',
    textAlign: 'center',
    color: '#666',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#fff',
    elevation: 4,
  },
  button: {
    flex: 1,
    marginHorizontal: 8,
  },
});