import * as Notifications from 'expo-notifications';
import * as SecureStore from 'expo-secure-store';

export interface NotificationData {
  id: string;
  title: string;
  body: string;
  type: 'loan_approved' | 'loan_rejected' | 'payment_due' | 'document_required' | 'general';
  loanId?: string;
  timestamp: string;
  read: boolean;
}

export class NotificationService {
  private static instance: NotificationService;

  public static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  public async initialize(): Promise<void> {
    // Configure notification behavior
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });

    // Request permissions
    await this.requestPermissions();
  }

  private async requestPermissions(): Promise<boolean> {
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      return finalStatus === 'granted';
    } catch (error) {
      console.error('Error requesting notification permissions:', error);
      return false;
    }
  }

  public async scheduleNotification(
    title: string,
    body: string,
    trigger: Notifications.NotificationTriggerInput,
    data?: any
  ): Promise<string> {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
          sound: 'default',
        },
        trigger,
      });

      return notificationId;
    } catch (error) {
      console.error('Error scheduling notification:', error);
      throw error;
    }
  }

  public async sendLoanApprovalNotification(loanId: string, amount: number): Promise<void> {
    const notification: NotificationData = {
      id: Date.now().toString(),
      title: 'Loan Approved! 🎉',
      body: `Your loan application for $${amount.toLocaleString()} has been approved.`,
      type: 'loan_approved',
      loanId,
      timestamp: new Date().toISOString(),
      read: false
    };

    await this.saveNotification(notification);
    await this.scheduleNotification(
      notification.title,
      notification.body,
      { type: 'timeInterval', seconds: 1 },
      { loanId, type: 'loan_approved' }
    );
  }

  public async sendLoanRejectionNotification(loanId: string, reason?: string): Promise<void> {
    const notification: NotificationData = {
      id: Date.now().toString(),
      title: 'Loan Application Update',
      body: reason || 'Your loan application requires additional review.',
      type: 'loan_rejected',
      loanId,
      timestamp: new Date().toISOString(),
      read: false
    };

    await this.saveNotification(notification);
    await this.scheduleNotification(
      notification.title,
      notification.body,
      { type: 'timeInterval', seconds: 1 },
      { loanId, type: 'loan_rejected' }
    );
  }

  public async sendPaymentDueNotification(loanId: string, amount: number, dueDate: Date): Promise<void> {
    const notification: NotificationData = {
      id: Date.now().toString(),
      title: 'Payment Due Reminder',
      body: `Your payment of $${amount} is due on ${dueDate.toLocaleDateString()}.`,
      type: 'payment_due',
      loanId,
      timestamp: new Date().toISOString(),
      read: false
    };

    await this.saveNotification(notification);
    
    // Schedule notification 3 days before due date
    const triggerDate = new Date(dueDate);
    triggerDate.setDate(triggerDate.getDate() - 3);
    
    if (triggerDate > new Date()) {
      await this.scheduleNotification(
        notification.title,
        notification.body,
        { type: 'date', date: triggerDate },
        { loanId, type: 'payment_due' }
      );
    }
  }

  public async sendDocumentRequiredNotification(loanId: string, documentType: string): Promise<void> {
    const notification: NotificationData = {
      id: Date.now().toString(),
      title: 'Document Required',
      body: `Please upload your ${documentType} to complete your loan application.`,
      type: 'document_required',
      loanId,
      timestamp: new Date().toISOString(),
      read: false
    };

    await this.saveNotification(notification);
    await this.scheduleNotification(
      notification.title,
      notification.body,
      { type: 'timeInterval', seconds: 1 },
      { loanId, type: 'document_required' }
    );
  }

  public async sendGeneralNotification(title: string, body: string): Promise<void> {
    const notification: NotificationData = {
      id: Date.now().toString(),
      title,
      body,
      type: 'general',
      timestamp: new Date().toISOString(),
      read: false
    };

    await this.saveNotification(notification);
    await this.scheduleNotification(
      notification.title,
      notification.body,
      { type: 'timeInterval', seconds: 1 }
    );
  }

  private async saveNotification(notification: NotificationData): Promise<void> {
    try {
      const existingNotifications = await this.getStoredNotifications();
      const updatedNotifications = [notification, ...existingNotifications];
      
      // Keep only last 50 notifications
      const trimmedNotifications = updatedNotifications.slice(0, 50);
      
      await SecureStore.setItemAsync('notifications', JSON.stringify(trimmedNotifications));
    } catch (error) {
      console.error('Error saving notification:', error);
    }
  }

  public async getStoredNotifications(): Promise<NotificationData[]> {
    try {
      const stored = await SecureStore.getItemAsync('notifications');
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error getting stored notifications:', error);
      return [];
    }
  }

  public async markNotificationAsRead(notificationId: string): Promise<void> {
    try {
      const notifications = await this.getStoredNotifications();
      const updatedNotifications = notifications.map(notification =>
        notification.id === notificationId
          ? { ...notification, read: true }
          : notification
      );
      
      await SecureStore.setItemAsync('notifications', JSON.stringify(updatedNotifications));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  }

  public async clearAllNotifications(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync('notifications');
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Error clearing notifications:', error);
    }
  }

  public async getUnreadCount(): Promise<number> {
    try {
      const notifications = await this.getStoredNotifications();
      return notifications.filter(n => !n.read).length;
    } catch (error) {
      console.error('Error getting unread count:', error);
      return 0;
    }
  }

  // Automated notifications for loan officers
  public async scheduleAutomatedNotifications(): Promise<void> {
    // Daily summary for loan officers
    await this.scheduleNotification(
      'Daily Loan Summary',
      'Check your dashboard for pending loan applications.',
      {
        type: 'calendar',
        hour: 9,
        minute: 0,
        repeats: true,
      },
      { type: 'daily_summary' }
    );

    // Weekly portfolio review
    await this.scheduleNotification(
      'Weekly Portfolio Review',
      'Time to review your loan portfolio performance.',
      {
        type: 'calendar',
        weekday: 1, // Monday
        hour: 10,
        minute: 0,
        repeats: true,
      },
      { type: 'weekly_review' }
    );
  }

  // Risk alert notifications
  public async sendRiskAlert(loanId: string, riskType: string, severity: 'low' | 'medium' | 'high'): Promise<void> {
    const severityEmoji = severity === 'high' ? '🚨' : severity === 'medium' ? '⚠️' : 'ℹ️';
    
    const notification: NotificationData = {
      id: Date.now().toString(),
      title: `Risk Alert ${severityEmoji}`,
      body: `${riskType} detected for loan ${loanId}. Review required.`,
      type: 'general',
      loanId,
      timestamp: new Date().toISOString(),
      read: false
    };

    await this.saveNotification(notification);
    await this.scheduleNotification(
      notification.title,
      notification.body,
      { type: 'timeInterval', seconds: 1 },
      { loanId, type: 'risk_alert', severity }
    );
  }
}