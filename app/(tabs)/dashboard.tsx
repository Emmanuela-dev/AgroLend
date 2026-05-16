import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Card, Title, Paragraph, Button, Chip, FAB } from 'react-native-paper';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';

export default function DashboardScreen() {
  const { user } = useAuth();
  const isFarmer = user?.role === 'farmer';

  const stats = {
    farmer: {
      activeLoans: 2,
      totalBorrowed: 45000,
      nextPayment: 2500,
      creditScore: 720
    },
    officer: {
      pendingApplications: 12,
      approvedToday: 8,
      totalPortfolio: 2400000,
      riskAlerts: 3
    }
  };

  const currentStats = isFarmer ? stats.farmer : stats.officer;

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <Card style={styles.welcomeCard}>
          <Card.Content>
            <Title>Welcome, {user?.name}</Title>
            <Paragraph>Role: {isFarmer ? 'Farmer' : 'Loan Officer'}</Paragraph>
          </Card.Content>
        </Card>

        <View style={styles.statsGrid}>
          {isFarmer ? (
            <>
              <Card style={styles.statCard}>
                <Card.Content>
                  <Title style={styles.statNumber}>{stats.farmer.activeLoans}</Title>
                  <Paragraph>Active Loans</Paragraph>
                </Card.Content>
              </Card>
              <Card style={styles.statCard}>
                <Card.Content>
                  <Title style={styles.statNumber}>${stats.farmer.totalBorrowed.toLocaleString()}</Title>
                  <Paragraph>Total Borrowed</Paragraph>
                </Card.Content>
              </Card>
              <Card style={styles.statCard}>
                <Card.Content>
                  <Title style={styles.statNumber}>${stats.farmer.nextPayment}</Title>
                  <Paragraph>Next Payment</Paragraph>
                </Card.Content>
              </Card>
              <Card style={styles.statCard}>
                <Card.Content>
                  <Title style={styles.statNumber}>{stats.farmer.creditScore}</Title>
                  <Paragraph>Credit Score</Paragraph>
                </Card.Content>
              </Card>
            </>
          ) : (
            <>
              <Card style={styles.statCard}>
                <Card.Content>
                  <Title style={styles.statNumber}>{stats.officer.pendingApplications}</Title>
                  <Paragraph>Pending Applications</Paragraph>
                </Card.Content>
              </Card>
              <Card style={styles.statCard}>
                <Card.Content>
                  <Title style={styles.statNumber}>{stats.officer.approvedToday}</Title>
                  <Paragraph>Approved Today</Paragraph>
                </Card.Content>
              </Card>
              <Card style={styles.statCard}>
                <Card.Content>
                  <Title style={styles.statNumber}>${(stats.officer.totalPortfolio / 1000000).toFixed(1)}M</Title>
                  <Paragraph>Total Portfolio</Paragraph>
                </Card.Content>
              </Card>
              <Card style={styles.statCard}>
                <Card.Content>
                  <Title style={[styles.statNumber, styles.alertNumber]}>{stats.officer.riskAlerts}</Title>
                  <Paragraph>Risk Alerts</Paragraph>
                </Card.Content>
              </Card>
            </>
          )}}
        </View>

        <Card style={styles.actionCard}>
          <Card.Content>
            <Title>Quick Actions</Title>
            {isFarmer ? (
              <View style={styles.buttonContainer}>
                <Button 
                  mode="contained" 
                  onPress={() => router.push('/loan-application')}
                  style={styles.actionButton}
                >
                  Apply for Loan
                </Button>
                <Button 
                  mode="outlined" 
                  onPress={() => router.push('/(tabs)/loans')}
                  style={styles.actionButton}
                >
                  View My Loans
                </Button>
              </View>
            ) : (
              <View style={styles.buttonContainer}>
                <Button 
                  mode="contained" 
                  onPress={() => router.push('/(tabs)/loans')}
                  style={styles.actionButton}
                >
                  Review Applications
                </Button>
                <Button 
                  mode="outlined" 
                  onPress={() => router.push('/(tabs)/analytics')}
                  style={styles.actionButton}
                >
                  View Analytics
                </Button>
              </View>
            )}
          </Card.Content>
        </Card>

        <Card style={styles.recentCard}>
          <Card.Content>
            <Title>Recent Activity</Title>
            <View style={styles.activityItem}>
              <Chip mode="outlined">Loan #1234 - Payment Received</Chip>
            </View>
            <View style={styles.activityItem}>
              <Chip mode="outlined">Document Uploaded</Chip>
            </View>
            <View style={styles.activityItem}>
              <Chip mode="outlined">Credit Score Updated</Chip>
            </View>
          </Card.Content>
        </Card>
      </ScrollView>

      {isFarmer && (
        <FAB
          icon="plus"
          style={styles.fab}
          onPress={() => router.push('/loan-application')}
        />
      )}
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
    padding: 16,
  },
  welcomeCard: {
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statCard: {
    width: '48%',
    marginBottom: 12,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2e7d32',
  },
  alertNumber: {
    color: '#d32f2f',
  },
  actionCard: {
    marginBottom: 16,
  },
  buttonContainer: {
    marginTop: 12,
  },
  actionButton: {
    marginBottom: 8,
  },
  recentCard: {
    marginBottom: 80,
  },
  activityItem: {
    marginTop: 8,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#2e7d32',
  },
});