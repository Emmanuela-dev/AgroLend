import React from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Card, Title, Paragraph, Button, List, Avatar, Divider } from 'react-native-paper';
import { useAuth } from '@/contexts/AuthContext';
import { router } from 'expo-router';

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/auth');
          }
        }
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* Profile Header */}
      <Card style={styles.profileCard}>
        <Card.Content style={styles.profileContent}>
          <Avatar.Text 
            size={80} 
            label={user?.name?.charAt(0) || 'U'} 
            style={styles.avatar}
          />
          <View style={styles.profileInfo}>
            <Title style={styles.name}>{user?.name}</Title>
            <Paragraph style={styles.role}>
              {user?.role === 'farmer' ? 'Farmer' : 'Loan Officer'}
            </Paragraph>
            <Paragraph style={styles.email}>{user?.email}</Paragraph>
          </View>
        </Card.Content>
      </Card>

      {/* Account Settings */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>Account Settings</Title>
        </Card.Content>
        <List.Item
          title="Edit Profile"
          description="Update your personal information"
          left={props => <List.Icon {...props} icon="account-edit" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => {}}
        />
        <Divider />
        <List.Item
          title="Change Password"
          description="Update your password"
          left={props => <List.Icon {...props} icon="lock" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => {}}
        />
        <Divider />
        <List.Item
          title="Notification Settings"
          description="Manage your notifications"
          left={props => <List.Icon {...props} icon="bell" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => {}}
        />
      </Card>

      {/* App Settings */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>App Settings</Title>
        </Card.Content>
        <List.Item
          title="Language"
          description="English"
          left={props => <List.Icon {...props} icon="translate" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => {}}
        />
        <Divider />
        <List.Item
          title="Theme"
          description="System default"
          left={props => <List.Icon {...props} icon="palette" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => {}}
        />
        <Divider />
        <List.Item
          title="Privacy Policy"
          description="Read our privacy policy"
          left={props => <List.Icon {...props} icon="shield-account" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => {}}
        />
      </Card>

      {/* Support */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>Support</Title>
        </Card.Content>
        <List.Item
          title="Help Center"
          description="Get help and support"
          left={props => <List.Icon {...props} icon="help-circle" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => {}}
        />
        <Divider />
        <List.Item
          title="Contact Us"
          description="Reach out to our team"
          left={props => <List.Icon {...props} icon="email" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => {}}
        />
        <Divider />
        <List.Item
          title="Rate App"
          description="Rate AgroLend on the app store"
          left={props => <List.Icon {...props} icon="star" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => {}}
        />
      </Card>

      {/* Statistics (for farmers) */}
      {user?.role === 'farmer' && (
        <Card style={styles.card}>
          <Card.Content>
            <Title>My Statistics</Title>
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Title style={styles.statNumber}>2</Title>
                <Paragraph>Active Loans</Paragraph>
              </View>
              <View style={styles.statItem}>
                <Title style={styles.statNumber}>720</Title>
                <Paragraph>Credit Score</Paragraph>
              </View>
              <View style={styles.statItem}>
                <Title style={styles.statNumber}>98%</Title>
                <Paragraph>Repayment Rate</Paragraph>
              </View>
              <View style={styles.statItem}>
                <Title style={styles.statNumber}>3</Title>
                <Paragraph>Years with AgroLend</Paragraph>
              </View>
            </View>
          </Card.Content>
        </Card>
      )}

      {/* Logout Button */}
      <View style={styles.logoutContainer}>
        <Button
          mode="contained"
          onPress={handleLogout}
          style={styles.logoutButton}
          buttonColor="#d32f2f"
          icon="logout"
        >
          Logout
        </Button>
      </View>

      <View style={styles.footer}>
        <Paragraph style={styles.version}>AgroLend v1.0.0</Paragraph>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  profileCard: {
    margin: 16,
  },
  profileContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    backgroundColor: '#2e7d32',
  },
  profileInfo: {
    marginLeft: 16,
    flex: 1,
  },
  name: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  role: {
    color: '#666',
    fontSize: 14,
  },
  email: {
    color: '#666',
    fontSize: 14,
  },
  card: {
    margin: 16,
    marginTop: 0,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  statItem: {
    width: '48%',
    alignItems: 'center',
    marginBottom: 16,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2e7d32',
  },
  logoutContainer: {
    padding: 16,
  },
  logoutButton: {
    paddingVertical: 8,
  },
  footer: {
    alignItems: 'center',
    padding: 16,
  },
  version: {
    color: '#666',
    fontSize: 12,
  },
});