import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, Button, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { MonthContext } from '../context/MonthContext';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { SafeAreaView } from 'react-native-safe-area-context';

import CategoriesTab from './tabs/CategoriesTab';
import EarningsTab from './tabs/EarningsTab';
import BudgetsTab from './tabs/BudgetsTab';
import ExpensesTab from './tabs/ExpensesTab';

const Tab = createMaterialTopTabNavigator();

export default function ManageExpenseScreen() {
  const { selectedMonth, setSelectedMonth } = useContext(MonthContext);
  const [showPicker, setShowPicker] = useState(false);
  const formattedMonth = selectedMonth.toISOString().slice(0, 7); // YYYY-MM

  const handleDateChange = (event, date) => {
    setShowPicker(false);
    if (date) setSelectedMonth(date);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>Manage Expense</Text>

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

        <View style={styles.tabsContainer}>
          <Tab.Navigator>
            <Tab.Screen name="Categories" component={CategoriesTab} />
            <Tab.Screen name="Earnings" component={EarningsTab} />
            <Tab.Screen name="Budgets" component={BudgetsTab} />
            <Tab.Screen name="Expenses" component={ExpensesTab} />
          </Tab.Navigator>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: { flex: 1, paddingTop: 20, backgroundColor: '#fff' },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: '#1D4ED8',
  },
  label: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 5,
  },
  tabsContainer: {
    flex: 1,
  },
});
