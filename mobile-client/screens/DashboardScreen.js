import React, { useEffect, useContext, useState } from 'react';
import {
  View,
  Text,
  Button,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Platform,
  Share,
  ScrollView,
} from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { MonthContext } from '../context/MonthContext';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SafeAreaView } from 'react-native-safe-area-context';

import * as Notifications from 'expo-notifications';

// Handle foreground notifications on iOS
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function DashboardScreen() {
  const { token } = useContext(AuthContext);
  const { selectedMonth, setSelectedMonth } = useContext(MonthContext);
  const [showPicker, setShowPicker] = useState(false);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);

  const formattedMonth = selectedMonth.toISOString().slice(0, 7); // YYYY-MM

  // Request notification permissions on mount
  useEffect(() => {
    const registerForNotifications = async () => {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== 'granted') {
        Alert.alert('Permission required', 'Please enable notifications to get budget alerts.');
      }
    };
    registerForNotifications();
  }, []);

  const fetchSummary = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `https://n11838817.ifn666.com/assignment2/api/summary?month=${formattedMonth}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        setSummary(data);
        checkBudgetExceedNotifications(data);  // Check budgets after summary loads
      } else {
        Alert.alert('Error', data.message || 'Failed to fetch summary');
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong while fetching summary');
    }
    setLoading(false);
  };

  // Schedule notification if expense exceeds budget for any category
  const checkBudgetExceedNotifications = async (summaryData) => {
    if (!summaryData) return;

    const { expenseByCategory, budgetByCategory } = summaryData;
    if (!expenseByCategory || !budgetByCategory) return;

    budgetByCategory.forEach((budgetItem) => {
      const category = budgetItem.category.trim().toLowerCase();
      const budgetAmount = budgetItem.total;

      const expenseItem = expenseByCategory.find(
        (e) => e.category.trim().toLowerCase() === category
      );
      const expenseAmount = expenseItem ? expenseItem.total : 0;

      if (expenseAmount > budgetAmount) {
        Notifications.scheduleNotificationAsync({
          content: {
            title: 'Budget Exceeded',
            body: `You exceeded your ${budgetItem.category} budget for ${formattedMonth}.`,
          },
          trigger: null, // fire immediately
        });
      }
    });
  };

  useEffect(() => {
    fetchSummary();
  }, [formattedMonth]);

  const handleDateChange = (event, date) => {
    setShowPicker(false);
    if (date) setSelectedMonth(date);
  };

  const onShare = async () => {
    if (!summary) {
      Alert.alert('No data to share', 'Please wait for the summary to load.');
      return;
    }

    let message = `SpendWise Monthly Summary for ${formattedMonth}:\n\n`;
    message += `Total Earnings: $${summary.totalEarning}\n`;
    message += `Total Expenses: $${summary.totalExpense}\n\n`;

    if (summary.expenseByCategory && summary.expenseByCategory.length > 0) {
      message += 'Expenses by Category:\n';
      summary.expenseByCategory.forEach((item) => {
        message += `- ${item.category.trim()}: $${item.total}\n`;
      });
      message += '\n';
    }

    if (summary.budgetByCategory && summary.budgetByCategory.length > 0) {
      message += 'Budgets by Category:\n';
      summary.budgetByCategory.forEach((item) => {
        message += `- ${item.category}: $${item.total}\n`;
      });
    }

    try {
      await Share.share({ message });
    } catch (error) {
      Alert.alert('Error', 'Failed to share summary: ' + error.message);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Dashboard</Text>

        <Text style={styles.label}>Select Month:</Text>
        <Button
          title={formattedMonth}
          onPress={() => setShowPicker(true)}
          color="#4F46E5"
        />
        {showPicker && (
          <DateTimePicker
            value={selectedMonth}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={handleDateChange}
          />
        )}

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#4F46E5"
            style={{ marginTop: 20 }}
          />
        ) : summary ? (
          <>
            <View style={styles.summaryContainer}>
              <Text style={styles.total}>
                Total Earnings: ${summary.totalEarning}
              </Text>
              <Text style={styles.total}>
                Total Expenses: ${summary.totalExpense}
              </Text>

              <Text style={styles.subheader}>Expenses by Category:</Text>
              {summary.expenseByCategory.map((item, index) => (
                <Text key={`exp-${index}`} style={styles.item}>
                  {item.category.trim()} — ${item.total}
                </Text>
              ))}

              <Text style={styles.subheader}>Budgets by Category:</Text>
              {summary.budgetByCategory?.map((item, index) => (
                <Text key={`bud-${index}`} style={styles.item}>
                  {item.category} — ${item.total}
                </Text>
              ))}
            </View>

            <View style={styles.shareButtonContainer}>
              <Button title="Share Summary" onPress={onShare} color="#4F46E5" />
            </View>
          </>
        ) : (
          <Text style={styles.empty}>No summary data for {formattedMonth}</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    padding: 16,
    backgroundColor: '#fff',
    flexGrow: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#1D4ED8',
    textAlign: 'center',
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  summaryContainer: {
    marginTop: 16,
  },
  total: {
    fontSize: 18,
    marginBottom: 8,
    fontWeight: '600',
  },
  subheader: {
    fontSize: 20,
    marginTop: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  item: {
    fontSize: 16,
    paddingVertical: 4,
    paddingLeft: 10,
  },
  empty: {
    marginTop: 20,
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
  },
  shareButtonContainer: {
    marginTop: 30,
    alignItems: 'center',
  },
});
