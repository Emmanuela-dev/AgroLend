import { AILoanScoringService } from '@/services/AILoanScoringService';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import {
    Button,
    Card,
    Chip,
    Divider,
    Paragraph,
    ProgressBar,
    TextInput,
    Title,
} from 'react-native-paper';

interface LoanApplication {
  amount: string;
  purpose: string;
  repaymentPeriod: string;
  farmSize: string;
  cropType: string;
  experience: string;
  income: string;
}

const PURPOSES = [
  { value: 'equipment', label: '🚜 Equipment' },
  { value: 'seeds', label: '🌱 Seeds & Fertilizer' },
  { value: 'land', label: '🌍 Land Expansion' },
  { value: 'livestock', label: '🐄 Livestock' },
  { value: 'other', label: '📦 Other' },
];

const PERIODS = [
  { value: '6', label: '6 mo' },
  { value: '12', label: '1 yr' },
  { value: '24', label: '2 yrs' },
  { value: '36', label: '3 yrs' },
];

export default function LoanApplicationScreen() {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [riskLevel, setRiskLevel] = useState<'low' | 'medium' | 'high' | null>(null);
  const [recommendation, setRecommendation] = useState('');

  const [form, setForm] = useState<LoanApplication>({
    amount: '',
    purpose: '',
    repaymentPeriod: '12',
    farmSize: '',
    cropType: '',
    experience: '',
    income: '',
  });

  const update = (field: keyof LoanApplication, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const isStep0Valid =
    form.amount.trim() !== '' &&
    form.purpose !== '' &&
    form.repaymentPeriod !== '';

  const isStep1Valid =
    form.farmSize.trim() !== '' &&
    form.cropType.trim() !== '' &&
    form.experience.trim() !== '' &&
    form.income.trim() !== '';

  const runAIAssessment = async () => {
    setLoading(true);
    try {
      const service = AILoanScoringService.getInstance();
      const result = await service.processLoanApplication({
        amount: parseFloat(form.amount) || 0,
        farmSize: parseFloat(form.farmSize) || 0,
        experience: parseFloat(form.experience) || 0,
        income: parseFloat(form.income) || 0,
        cropType: form.cropType,
        purpose: form.purpose,
        collateral: 'farm assets',   // no longer asked from user
        repaymentPeriod: parseInt(form.repaymentPeriod) || 12,
      });
      setScore(result.score);
      setRiskLevel(result.riskLevel);
      setRecommendation(result.recommendation);
      setStep(2);
    } catch {
      Alert.alert('Error', 'Assessment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (step === 0) setStep(1);
    else if (step === 1) runAIAssessment();
  };

  const handleSubmit = () => {
    // In a real app this would POST to your backend
    Alert.alert(
      'Application Submitted! 🎉',
      `Your loan application for KES ${Number(form.amount).toLocaleString()} has been submitted.\n\nAI Score: ${score}/100\n\nYou'll receive an SMS confirmation shortly.`,
      [{ text: 'Done', onPress: () => router.back() }],
    );
  };

  const scoreColor =
    (score ?? 0) >= 80 ? '#4caf50' : (score ?? 0) >= 60 ? '#ff9800' : '#f44336';
  const riskColors = { low: '#4caf50', medium: '#ff9800', high: '#f44336' } as const;

  /* ── Step 0: Loan Details ── */
  const renderStep0 = () => (
    <View>
      <Title style={styles.stepTitle}>Loan Details</Title>
      <Paragraph style={styles.hint}>Fill in the basics — no guarantors needed.</Paragraph>

      <TextInput
        label="Loan Amount (KES)"
        value={form.amount}
        onChangeText={(v) => update('amount', v)}
        mode="outlined"
        keyboardType="numeric"
        style={styles.input}
        left={<TextInput.Affix text="KES" />}
      />

      <Paragraph style={styles.label}>Loan Purpose</Paragraph>
      <View style={styles.chipRow}>
        {PURPOSES.map((p) => (
          <Chip
            key={p.value}
            selected={form.purpose === p.value}
            onPress={() => update('purpose', p.value)}
            style={[styles.chip, form.purpose === p.value && styles.chipSelected]}
            textStyle={form.purpose === p.value ? styles.chipTextSelected : undefined}
          >
            {p.label}
          </Chip>
        ))}
      </View>

      <Paragraph style={styles.label}>Repayment Period</Paragraph>
      <View style={styles.chipRow}>
        {PERIODS.map((p) => (
          <Chip
            key={p.value}
            selected={form.repaymentPeriod === p.value}
            onPress={() => update('repaymentPeriod', p.value)}
            style={[styles.chip, form.repaymentPeriod === p.value && styles.chipSelected]}
            textStyle={form.repaymentPeriod === p.value ? styles.chipTextSelected : undefined}
          >
            {p.label}
          </Chip>
        ))}
      </View>
    </View>
  );

  /* ── Step 1: Farm Info ── */
  const renderStep1 = () => (
    <View>
      <Title style={styles.stepTitle}>About Your Farm</Title>
      <Paragraph style={styles.hint}>This helps us tailor the best offer for you.</Paragraph>

      <TextInput
        label="Farm Size (acres)"
        value={form.farmSize}
        onChangeText={(v) => update('farmSize', v)}
        mode="outlined"
        keyboardType="numeric"
        style={styles.input}
      />
      <TextInput
        label="Primary Crop"
        value={form.cropType}
        onChangeText={(v) => update('cropType', v)}
        mode="outlined"
        style={styles.input}
        placeholder="e.g. Maize, Wheat, Tomatoes"
      />
      <TextInput
        label="Years of Farming Experience"
        value={form.experience}
        onChangeText={(v) => update('experience', v)}
        mode="outlined"
        keyboardType="numeric"
        style={styles.input}
      />
      <TextInput
        label="Estimated Annual Income (KES)"
        value={form.income}
        onChangeText={(v) => update('income', v)}
        mode="outlined"
        keyboardType="numeric"
        style={styles.input}
        left={<TextInput.Affix text="KES" />}
      />
    </View>
  );

  /* ── Step 2: Instant Decision ── */
  const renderStep2 = () => (
    <View style={styles.decisionContainer}>
      <Title style={styles.stepTitle}>Instant Decision</Title>

      <View style={styles.scoreBadge}>
        <Title style={[styles.scoreNumber, { color: scoreColor }]}>{score}</Title>
        <Paragraph style={styles.scoreLabel}>/ 100</Paragraph>
      </View>

      <Chip
        style={[styles.riskChip, { backgroundColor: riskColors[riskLevel ?? 'medium'] + '22' }]}
        textStyle={{ color: riskColors[riskLevel ?? 'medium'], fontWeight: 'bold' }}
      >
        {(riskLevel ?? 'medium').toUpperCase()} RISK
      </Chip>

      <Divider style={styles.divider} />

      <Card style={styles.summaryCard}>
        <Card.Content>
          <View style={styles.summaryRow}>
            <Paragraph>Loan Amount</Paragraph>
            <Paragraph style={styles.summaryValue}>
              KES {Number(form.amount).toLocaleString()}
            </Paragraph>
          </View>
          <View style={styles.summaryRow}>
            <Paragraph>Purpose</Paragraph>
            <Paragraph style={styles.summaryValue}>
              {PURPOSES.find((p) => p.value === form.purpose)?.label ?? form.purpose}
            </Paragraph>
          </View>
          <View style={styles.summaryRow}>
            <Paragraph>Repayment</Paragraph>
            <Paragraph style={styles.summaryValue}>{form.repaymentPeriod} months</Paragraph>
          </View>
          <View style={styles.summaryRow}>
            <Paragraph>Est. Monthly</Paragraph>
            <Paragraph style={styles.summaryValue}>
              KES{' '}
              {Math.round(
                (Number(form.amount) * (1 + 0.065)) / parseInt(form.repaymentPeriod),
              ).toLocaleString()}
            </Paragraph>
          </View>
        </Card.Content>
      </Card>

      <Paragraph style={styles.recommendationText}>{recommendation}</Paragraph>
    </View>
  );

  const steps = ['Loan Details', 'Farm Info', 'Decision'];

  return (
    <View style={styles.container}>
      {/* Progress */}
      <View style={styles.progressContainer}>
        <Paragraph style={styles.progressLabel}>
          Step {step + 1} of {steps.length} — {steps[step]}
        </Paragraph>
        <ProgressBar
          progress={(step + 1) / steps.length}
          color="#2e7d32"
          style={styles.progressBar}
        />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <Card style={styles.formCard}>
          <Card.Content>
            {step === 0 && renderStep0()}
            {step === 1 && renderStep1()}
            {step === 2 && renderStep2()}
          </Card.Content>
        </Card>
      </ScrollView>

      {/* Navigation buttons */}
      <View style={styles.buttonRow}>
        {step > 0 && step < 2 && (
          <Button mode="outlined" onPress={() => setStep((s) => s - 1)} style={styles.btn}>
            Back
          </Button>
        )}

        {step < 2 && (
          <Button
            mode="contained"
            onPress={handleNext}
            disabled={(step === 0 && !isStep0Valid) || (step === 1 && !isStep1Valid)}
            loading={loading}
            style={[styles.btn, styles.btnPrimary]}
            buttonColor="#2e7d32"
          >
            {step === 1 ? 'Get Decision' : 'Next'}
          </Button>
        )}

        {step === 2 && (
          <>
            <Button mode="outlined" onPress={() => setStep(0)} style={styles.btn}>
              Edit
            </Button>
            <Button
              mode="contained"
              onPress={handleSubmit}
              style={[styles.btn, styles.btnPrimary]}
              buttonColor="#2e7d32"
            >
              Submit Application
            </Button>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f8e9' },
  progressContainer: { padding: 16, backgroundColor: '#fff', elevation: 2 },
  progressLabel: { marginBottom: 6, color: '#555' },
  progressBar: { height: 8, borderRadius: 4 },
  scrollView: { flex: 1 },
  scrollContent: { padding: 16 },
  formCard: { borderRadius: 12 },
  stepTitle: { fontSize: 20, fontWeight: 'bold', color: '#1b5e20', marginBottom: 4 },
  hint: { color: '#666', marginBottom: 20, fontSize: 13 },
  input: { marginBottom: 16 },
  label: { marginBottom: 8, fontWeight: '600', color: '#333' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  chip: { borderRadius: 20 },
  chipSelected: { backgroundColor: '#2e7d32' },
  chipTextSelected: { color: '#fff' },
  // decision
  decisionContainer: { alignItems: 'center', paddingVertical: 8 },
  scoreBadge: { flexDirection: 'row', alignItems: 'flex-end', marginVertical: 16 },
  scoreNumber: { fontSize: 72, fontWeight: 'bold', lineHeight: 80 },
  scoreLabel: { fontSize: 24, color: '#888', marginBottom: 10 },
  riskChip: { borderRadius: 20, paddingHorizontal: 8, marginBottom: 16 },
  divider: { width: '100%', marginVertical: 16 },
  summaryCard: { width: '100%', backgroundColor: '#f8f9fa', borderRadius: 10 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  summaryValue: { fontWeight: '600', color: '#1b5e20' },
  recommendationText: {
    marginTop: 20,
    fontStyle: 'italic',
    textAlign: 'center',
    color: '#555',
    lineHeight: 22,
  },
  // buttons
  buttonRow: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    elevation: 4,
    gap: 12,
  },
  btn: { flex: 1 },
  btnPrimary: {},
});
