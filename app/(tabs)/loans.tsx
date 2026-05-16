import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, FlatList } from 'react-native';
import { Card, Title, Paragraph, Button, Chip, Searchbar, SegmentedButtons } from 'react-native-paper';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';

interface Loan {
  id: string;
  amount: number;
  purpose: string;
  status: 'pending' | 'approved' | 'rejected' | 'active' | 'completed';
  applicationDate: string;
  aiScore?: number;
  riskLevel?: 'low' | 'medium' | 'high';
  farmerName?: string;
}

export default function LoansScreen() {
  const { user } = useAuth();
  const isFarmer = user?.role === 'farmer';
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');

  const mockLoans: Loan[] = [
    {
      id: '1',
      amount: 25000,
      purpose: 'Equipment Purchase',
      status: 'active',
      applicationDate: '2024-01-15',
      aiScore: 85,
      riskLevel: 'low',
      farmerName: 'John Smith'
    },
    {
      id: '2',
      amount: 15000,
      purpose: 'Seed & Fertilizer',
      status: 'pending',
      applicationDate: '2024-01-20',
      aiScore: 72,
      riskLevel: 'medium',
      farmerName: 'Mary Johnson'
    },
    {
      id: '3',
      amount: 35000,
      purpose: 'Land Expansion',
      status: 'approved',
      applicationDate: '2024-01-18',
      aiScore: 91,
      riskLevel: 'low',
      farmerName: 'Robert Davis'
    }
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

  const getRiskColor = (risk?: string) => {
    switch (risk) {
      case 'low': return '#4caf50';
      case 'medium': return '#ff9800';
      case 'high': return '#f44336';
      default: return '#757575';
    }
  };

  const filteredLoans = mockLoans.filter(loan => {
    if (filter !== 'all' && loan.status !== filter) return false;
    if (searchQuery && !loan.purpose.toLowerCase().includes(searchQuery.toLowerCase()) && 
        !loan.farmerName?.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const renderLoanCard = ({ item }: { item: Loan }) => (
    <Card style={styles.loanCard} onPress={() => router.push(`/loan-details?id=${item.id}`)}>
      <Card.Content>
        <View style={styles.cardHeader}>
          <Title style={styles.loanAmount}>${item.amount.toLocaleString()}</Title>
          <Chip 
            mode="outlined" 
            textStyle={{ color: getStatusColor(item.status) }}
            style={{ borderColor: getStatusColor(item.status) }}
          >
            {item.status.toUpperCase()}
          </Chip>
        </View>
        
        <Paragraph style={styles.purpose}>{item.purpose}</Paragraph>
        {!isFarmer && <Paragraph>Farmer: {item.farmerName}</Paragraph>}
        <Paragraph>Applied: {new Date(item.applicationDate).toLocaleDateString()}</Paragraph>
        
        {!isFarmer && item.aiScore && (
          <View style={styles.scoreContainer}>
            <Paragraph>AI Score: {item.aiScore}/100</Paragraph>
            <Chip 
              mode="outlined"
              textStyle={{ color: getRiskColor(item.riskLevel) }}
              style={{ borderColor: getRiskColor(item.riskLevel) }}
            >
              {item.riskLevel?.toUpperCase()} RISK
            </Chip>
          </View>
        )}
        
        <View style={styles.cardActions}>
          <Button mode="outlined" onPress={() => router.push(`/loan-details?id=${item.id}`)}>
            View Details
          </Button>
          {!isFarmer && item.status === 'pending' && (
            <Button mode="contained" style={styles.actionButton}>
              Review
            </Button>
          )}
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Searchbar
          placeholder="Search loans..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchbar}
        />
        
        <SegmentedButtons
          value={filter}
          onValueChange={setFilter}
          buttons={[
            { value: 'all', label: 'All' },
            { value: 'pending', label: 'Pending' },
            { value: 'active', label: 'Active' },
            { value: 'approved', label: 'Approved' }
          ]}
          style={styles.segmentedButtons}
        />
      </View>

      <FlatList
        data={filteredLoans}
        renderItem={renderLoanCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />

      {isFarmer && (
        <Button
          mode="contained"
          onPress={() => router.push('/loan-application')}
          style={styles.applyButton}
          icon="plus"
        >
          Apply for New Loan
        </Button>
      )}
    </View>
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
  searchbar: {
    marginBottom: 12,
  },
  segmentedButtons: {
    marginBottom: 8,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 100,
  },
  loanCard: {
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  loanAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2e7d32',
  },
  purpose: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  scoreContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  actionButton: {
    backgroundColor: '#2e7d32',
  },
  applyButton: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: '#2e7d32',
  },
});