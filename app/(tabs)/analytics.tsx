import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { Card, Title, Paragraph, SegmentedButtons, DataTable } from 'react-native-paper';
import { useAuth } from '@/contexts/AuthContext';

const { width } = Dimensions.get('window');

export default function AnalyticsScreen() {
  const { user } = useAuth();
  const [timeframe, setTimeframe] = useState('month');

  const analyticsData = {
    overview: {
      totalLoans: 156,
      totalAmount: 4200000,
      approvalRate: 78,
      defaultRate: 3.2,
      avgProcessingTime: 5.2
    },
    riskDistribution: {
      low: 65,
      medium: 28,
      high: 7
    },
    monthlyTrends: [
      { month: 'Jan', applications: 45, approved: 35, amount: 850000 },
      { month: 'Feb', applications: 52, approved: 41, amount: 920000 },
      { month: 'Mar', applications: 48, approved: 38, amount: 780000 },
    ]
  };

  const topPerformers = [
    { farmer: 'John Smith', score: 95, loans: 3, repayment: 100 },
    { farmer: 'Mary Johnson', score: 92, loans: 2, repayment: 100 },
    { farmer: 'Robert Davis', score: 89, loans: 4, repayment: 98 },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Title>Portfolio Analytics</Title>
        <SegmentedButtons
          value={timeframe}
          onValueChange={setTimeframe}
          buttons={[
            { value: 'week', label: 'Week' },
            { value: 'month', label: 'Month' },
            { value: 'year', label: 'Year' }
          ]}
          style={styles.segmentedButtons}
        />
      </View>

      {/* Overview Cards */}
      <View style={styles.overviewGrid}>
        <Card style={styles.overviewCard}>
          <Card.Content>
            <Title style={styles.metricNumber}>{analyticsData.overview.totalLoans}</Title>
            <Paragraph>Total Loans</Paragraph>
          </Card.Content>
        </Card>
        
        <Card style={styles.overviewCard}>
          <Card.Content>
            <Title style={styles.metricNumber}>
              ${(analyticsData.overview.totalAmount / 1000000).toFixed(1)}M
            </Title>
            <Paragraph>Total Amount</Paragraph>
          </Card.Content>
        </Card>
        
        <Card style={styles.overviewCard}>
          <Card.Content>
            <Title style={styles.metricNumber}>{analyticsData.overview.approvalRate}%</Title>
            <Paragraph>Approval Rate</Paragraph>
          </Card.Content>
        </Card>
        
        <Card style={styles.overviewCard}>
          <Card.Content>
            <Title style={[styles.metricNumber, styles.riskMetric]}>
              {analyticsData.overview.defaultRate}%
            </Title>
            <Paragraph>Default Rate</Paragraph>
          </Card.Content>
        </Card>
      </View>

      {/* Risk Distribution */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>Risk Distribution</Title>
          <View style={styles.riskChart}>
            <View style={styles.riskItem}>
              <View style={[styles.riskBar, { width: `${analyticsData.riskDistribution.low}%`, backgroundColor: '#4caf50' }]} />
              <Paragraph>Low Risk: {analyticsData.riskDistribution.low}%</Paragraph>
            </View>
            <View style={styles.riskItem}>
              <View style={[styles.riskBar, { width: `${analyticsData.riskDistribution.medium}%`, backgroundColor: '#ff9800' }]} />
              <Paragraph>Medium Risk: {analyticsData.riskDistribution.medium}%</Paragraph>
            </View>
            <View style={styles.riskItem}>
              <View style={[styles.riskBar, { width: `${analyticsData.riskDistribution.high}%`, backgroundColor: '#f44336' }]} />
              <Paragraph>High Risk: {analyticsData.riskDistribution.high}%</Paragraph>
            </View>
          </View>
        </Card.Content>
      </Card>

      {/* Monthly Trends */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>Monthly Trends</Title>
          <DataTable>
            <DataTable.Header>
              <DataTable.Title>Month</DataTable.Title>
              <DataTable.Title numeric>Applications</DataTable.Title>
              <DataTable.Title numeric>Approved</DataTable.Title>
              <DataTable.Title numeric>Amount</DataTable.Title>
            </DataTable.Header>
            {analyticsData.monthlyTrends.map((item, index) => (
              <DataTable.Row key={index}>
                <DataTable.Cell>{item.month}</DataTable.Cell>
                <DataTable.Cell numeric>{item.applications}</DataTable.Cell>
                <DataTable.Cell numeric>{item.approved}</DataTable.Cell>
                <DataTable.Cell numeric>${(item.amount / 1000).toFixed(0)}K</DataTable.Cell>
              </DataTable.Row>
            ))}
          </DataTable>
        </Card.Content>
      </Card>

      {/* Top Performers */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>Top Performing Farmers</Title>
          <DataTable>
            <DataTable.Header>
              <DataTable.Title>Farmer</DataTable.Title>
              <DataTable.Title numeric>AI Score</DataTable.Title>
              <DataTable.Title numeric>Loans</DataTable.Title>
              <DataTable.Title numeric>Repayment %</DataTable.Title>
            </DataTable.Header>
            {topPerformers.map((farmer, index) => (
              <DataTable.Row key={index}>
                <DataTable.Cell>{farmer.farmer}</DataTable.Cell>
                <DataTable.Cell numeric>{farmer.score}</DataTable.Cell>
                <DataTable.Cell numeric>{farmer.loans}</DataTable.Cell>
                <DataTable.Cell numeric>{farmer.repayment}%</DataTable.Cell>
              </DataTable.Row>
            ))}
          </DataTable>
        </Card.Content>
      </Card>

      {/* AI Insights */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>AI Insights</Title>
          <View style={styles.insight}>
            <Paragraph style={styles.insightText}>
              • Approval rates increased 12% this month due to improved AI scoring model
            </Paragraph>
            <Paragraph style={styles.insightText}>
              • Equipment loans show 15% lower default rates than crop financing
            </Paragraph>
            <Paragraph style={styles.insightText}>
              • Farmers with 3+ years history have 85% higher approval rates
            </Paragraph>
          </View>
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 16,
    backgroundColor: '#fff',
    elevation: 2,
  },
  segmentedButtons: {
    marginTop: 12,
  },
  overviewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    justifyContent: 'space-between',
  },
  overviewCard: {
    width: '48%',
    marginBottom: 12,
  },
  metricNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2e7d32',
  },
  riskMetric: {
    color: '#d32f2f',
  },
  card: {
    margin: 16,
    marginTop: 0,
  },
  riskChart: {
    marginTop: 16,
  },
  riskItem: {
    marginBottom: 12,
  },
  riskBar: {
    height: 8,
    borderRadius: 4,
    marginBottom: 4,
  },
  insight: {
    marginTop: 12,
  },
  insightText: {
    marginBottom: 8,
    fontStyle: 'italic',
  },
});