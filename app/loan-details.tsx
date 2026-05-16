import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Card, Title, Paragraph, Button, Chip, DataTable, FAB } from 'react-native-paper';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';

interface LoanDetails {
  id: string;
  amount: number;
  purpose: string;
  status: 'pending' | 'approved' | 'rejected' | 'active' | 'completed';
  applicationDate: string;
  approvalDate?: string;
  aiScore: number;
  riskLevel: 'low' | 'medium' | 'high';
  farmerName: string;
  farmSize: number;
  cropType: string;
  experience: number;
  income: number;
  repaymentPeriod: number;
  interestRate: number;
  monthlyPayment: number;
  totalRepaid: number;
  remainingBalance: number;
}

export default function LoanDetailsScreen() {
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const isLoanOfficer = user?.role === 'loan_officer';
  
  // Mock loan data - in real app, fetch from API
  const loanDetails: LoanDetails = {
    id: id as string,
    amount: 25000,
    purpose: 'Equipment Purchase',
    status: 'active',
    applicationDate: '2024-01-15',
    approvalDate: '2024-01-18',
    aiScore: 85,
    riskLevel: 'low',
    farmerName: 'John Smith',
    farmSize: 150,
    cropType: 'Corn & Soybeans',
    experience: 12,
    income: 85000,
    repaymentPeriod: 24,
    interestRate: 6.5,
    monthlyPayment: 1125,
    totalRepaid: 11250,
    remainingBalance: 13750
  };

  const paymentHistory = [
    { date: '2024-03-01', amount: 1125, status: 'paid' },
    { date: '2024-02-01', amount: 1125, status: 'paid' },
    { date: '2024-01-01', amount: 1125, status: 'paid' },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return '#4caf50';
      case 'active': return '#2196f3';
      case 'pending': return '#ff9800';
      case 'rejected': return '#f44336';
      case 'completed': return '#9e9e9e';
      default: return '#757575';
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low': return '#4caf50';
      case 'medium': return '#ff9800';
      case 'high': return '#f44336';
      default: return '#757575';
    }
  };

  const handleApprove = () => {
    Alert.alert(
      'Approve Loan',
      'Are you sure you want to approve this loan application?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Approve', onPress: () => console.log('Loan approved') }
      ]
    );
  };

  const handleReject = () => {
    Alert.alert(
      'Reject Loan',
      'Are you sure you want to reject this loan application?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reject', style: 'destructive', onPress: () => console.log('Loan rejected') }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Loan Overview */}
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.header}>
              <Title style={styles.amount}>${loanDetails.amount.toLocaleString()}</Title>
              <Chip 
                mode="outlined"
                textStyle={{ color: getStatusColor(loanDetails.status) }}
                style={{ borderColor: getStatusColor(loanDetails.status) }}
              >
                {loanDetails.status.toUpperCase()}
              </Chip>
            </View>
            <Paragraph style={styles.purpose}>{loanDetails.purpose}</Paragraph>
            <Paragraph>Loan ID: {loanDetails.id}</Paragraph>
          </Card.Content>
        </Card>

        {/* AI Assessment */}
        <Card style={styles.card}>
          <Card.Content>
            <Title>AI Risk Assessment</Title>
            <View style={styles.aiSection}>
              <View style={styles.scoreContainer}>
                <Title style={styles.aiScore}>{loanDetails.aiScore}/100</Title>
                <Paragraph>AI Credit Score</Paragraph>
              </View>
              <Chip 
                mode="outlined"
                textStyle={{ color: getRiskColor(loanDetails.riskLevel) }}
                style={{ borderColor: getRiskColor(loanDetails.riskLevel) }}
              >
                {loanDetails.riskLevel.toUpperCase()} RISK
              </Chip>
            </View>
          </Card.Content>
        </Card>

        {/* Farmer Information */}
        <Card style={styles.card}>
          <Card.Content>
            <Title>Farmer Information</Title>
            <DataTable>
              <DataTable.Row>
                <DataTable.Cell>Name</DataTable.Cell>
                <DataTable.Cell>{loanDetails.farmerName}</DataTable.Cell>
              </DataTable.Row>
              <DataTable.Row>
                <DataTable.Cell>Farm Size</DataTable.Cell>
                <DataTable.Cell>{loanDetails.farmSize} acres</DataTable.Cell>
              </DataTable.Row>
              <DataTable.Row>
                <DataTable.Cell>Crop Type</DataTable.Cell>
                <DataTable.Cell>{loanDetails.cropType}</DataTable.Cell>
              </DataTable.Row>
              <DataTable.Row>
                <DataTable.Cell>Experience</DataTable.Cell>
                <DataTable.Cell>{loanDetails.experience} years</DataTable.Cell>
              </DataTable.Row>
              <DataTable.Row>
                <DataTable.Cell>Annual Income</DataTable.Cell>
                <DataTable.Cell>${loanDetails.income.toLocaleString()}</DataTable.Cell>
              </DataTable.Row>
            </DataTable>
          </Card.Content>
        </Card>

        {/* Loan Terms */}
        <Card style={styles.card}>
          <Card.Content>
            <Title>Loan Terms</Title>
            <DataTable>
              <DataTable.Row>
                <DataTable.Cell>Principal Amount</DataTable.Cell>
                <DataTable.Cell>${loanDetails.amount.toLocaleString()}</DataTable.Cell>
              </DataTable.Row>
              <DataTable.Row>
                <DataTable.Cell>Interest Rate</DataTable.Cell>
                <DataTable.Cell>{loanDetails.interestRate}%</DataTable.Cell>
              </DataTable.Row>
              <DataTable.Row>
                <DataTable.Cell>Repayment Period</DataTable.Cell>
                <DataTable.Cell>{loanDetails.repaymentPeriod} months</DataTable.Cell>
              </DataTable.Row>
              <DataTable.Row>
                <DataTable.Cell>Monthly Payment</DataTable.Cell>
                <DataTable.Cell>${loanDetails.monthlyPayment}</DataTable.Cell>
              </DataTable.Row>
              <DataTable.Row>
                <DataTable.Cell>Total Repaid</DataTable.Cell>
                <DataTable.Cell>${loanDetails.totalRepaid.toLocaleString()}</DataTable.Cell>
              </DataTable.Row>
              <DataTable.Row>
                <DataTable.Cell>Remaining Balance</DataTable.Cell>
                <DataTable.Cell>${loanDetails.remainingBalance.toLocaleString()}</DataTable.Cell>
              </DataTable.Row>
            </DataTable>
          </Card.Content>
        </Card>

        {/* Payment History */}
        {loanDetails.status === 'active' && (
          <Card style={styles.card}>
            <Card.Content>
              <Title>Payment History</Title>
              <DataTable>
                <DataTable.Header>
                  <DataTable.Title>Date</DataTable.Title>
                  <DataTable.Title numeric>Amount</DataTable.Title>
                  <DataTable.Title>Status</DataTable.Title>
                </DataTable.Header>
                {paymentHistory.map((payment, index) => (
                  <DataTable.Row key={index}>
                    <DataTable.Cell>{new Date(payment.date).toLocaleDateString()}</DataTable.Cell>
                    <DataTable.Cell numeric>${payment.amount}</DataTable.Cell>
                    <DataTable.Cell>
                      <Chip mode="outlined" textStyle={{ color: '#4caf50' }}>
                        {payment.status.toUpperCase()}
                      </Chip>
                    </DataTable.Cell>
                  </DataTable.Row>
                ))}
              </DataTable>
            </Card.Content>
          </Card>
        )}

        {/* Action Buttons for Loan Officers */}
        {isLoanOfficer && loanDetails.status === 'pending' && (
          <Card style={styles.card}>
            <Card.Content>
              <Title>Actions</Title>
              <View style={styles.actionButtons}>
                <Button
                  mode="contained"
                  onPress={handleApprove}
                  style={[styles.actionButton, { backgroundColor: '#4caf50' }]}
                >
                  Approve Loan
                </Button>
                <Button
                  mode="contained"
                  onPress={handleReject}
                  style={[styles.actionButton, { backgroundColor: '#f44336' }]}
                >
                  Reject Loan
                </Button>
              </View>
            </Card.Content>
          </Card>
        )}
      </ScrollView>

      {/* Documents FAB */}
      <FAB
        icon="file-document"
        style={styles.fab}
        onPress={() => router.push(`/document-upload?loanId=${id}`)}
        label="Documents"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  card: {
    margin: 16,
    marginBottom: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  amount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2e7d32',
  },
  purpose: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
  },
  aiSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  scoreContainer: {
    alignItems: 'center',
  },
  aiScore: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2e7d32',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 8,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#2e7d32',
  },
});