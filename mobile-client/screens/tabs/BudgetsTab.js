import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Alert,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { AuthContext } from '../../context/AuthContext';
import { MonthContext } from '../../context/MonthContext';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function BudgetsTab() {
  const { token } = useContext(AuthContext);
  const { selectedMonth } = useContext(MonthContext);

  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);

  const [startDate, setStartDate] = useState(selectedMonth);
  const [endDate, setEndDate] = useState(selectedMonth);
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  const formattedMonth = selectedMonth.toISOString().slice(0, 7);

  const fetchBudgets = async () => {
    try {
      const response = await fetch(`https://n11838817.ifn666.com/assignment2/api/budgets?month=${formattedMonth}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok) setBudgets(data);
      else Alert.alert('Error', data.message || 'Failed to fetch budgets');
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to fetch budgets');
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch('https://n11838817.ifn666.com/assignment2/api/categories', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok) setCategories(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddBudget = async () => {
    if (!title || !amount || !category || !startDate || !endDate) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    try {
      const response = await fetch('https://n11838817.ifn666.com/assignment2/api/budgets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          amount,
          category,
          startDate: startDate.toISOString().slice(0, 10),
          endDate: endDate.toISOString().slice(0, 10),
          month: formattedMonth,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setTitle('');
        setAmount('');
        setCategory('');
        fetchBudgets();
      } else {
        Alert.alert('Error', data.message || 'Failed to add budget');
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Something went wrong.');
    }
  };

  const handleDeleteBudget = async (id) => {
    try {
      const response = await fetch(`https://n11838817.ifn666.com/assignment2/api/budgets/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) fetchBudgets();
      else Alert.alert('Error', 'Failed to delete budget');
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Something went wrong.');
    }
  };

  useEffect(() => {
    fetchBudgets();
    fetchCategories();
  }, [formattedMonth]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.title}>Manage Budgets</Text>

        <TextInput
          placeholder="Title"
          value={title}
          onChangeText={setTitle}
          style={styles.input}
        />
        <TextInput
          placeholder="Amount"
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
          style={styles.input}
        />

        <TouchableOpacity onPress={() => setCategoryModalVisible(true)} style={styles.input}>
          <Text style={{ color: category ? '#000' : '#888' }}>
            {category
              ? categories.find((c) => c._id === category)?.name
              : 'Select Category'}
          </Text>
        </TouchableOpacity>

        {/* Category Modal */}
        <Modal visible={categoryModalVisible} animationType="slide">
          <SafeAreaView style={{ flex: 1, padding: 20 }}>
            {categories.map((c) => (
              <TouchableOpacity
                key={c._id}
                onPress={() => {
                  setCategory(c._id);
                  setCategoryModalVisible(false);
                }}
                style={{ paddingVertical: 12, borderBottomWidth: 1, borderColor: '#eee' }}
              >
                <Text>{c.name}</Text>
              </TouchableOpacity>
            ))}
            <Button title="Close" color="red" onPress={() => setCategoryModalVisible(false)} />
          </SafeAreaView>
        </Modal>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
          <Button title={startDate.toDateString()} onPress={() => setShowStartPicker(true)} />
          <Button title={endDate.toDateString()} onPress={() => setShowEndPicker(true)} />
        </View>

        {showStartPicker && (
          <DateTimePicker
            value={startDate}
            mode="date"
            display="default"
            onChange={(e, date) => {
              setShowStartPicker(false);
              if (date) setStartDate(date);
            }}
          />
        )}
        {showEndPicker && (
          <DateTimePicker
            value={endDate}
            mode="date"
            display="default"
            onChange={(e, date) => {
              setShowEndPicker(false);
              if (date) setEndDate(date);
            }}
          />
        )}

        <Button title="Add Budget" onPress={handleAddBudget} />

        <Text style={[styles.title, { marginTop: 20 }]}>Budgets for {formattedMonth}</Text>

        {budgets.map((item) => (
          <View key={item._id} style={styles.budgetItem}>
            <Text style={styles.budgetText}>
              <Text style={{ fontWeight: 'bold' }}>{item.title}</Text> — ${item.amount}
            </Text>
            <Text style={styles.dateText}>
              {item.startDate?.slice(0, 10)} to {item.endDate?.slice(0, 10)}
            </Text>
            <Text style={styles.categoryText}>
              Category: {item.category?.name || item.category}
            </Text>
            <Button title="Delete" color="red" onPress={() => handleDeleteBudget(item._id)} />
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContainer: {
    padding: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#1D4ED8',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 8,
    marginBottom: 12,
    borderRadius: 6,
  },
  budgetItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: '#eee',
    marginBottom: 10,
  },
  budgetText: {
    fontSize: 16,
  },
  dateText: {
    fontSize: 14,
    color: '#666',
  },
  categoryText: {
    fontSize: 14,
    color: '#444',
    marginBottom: 6,
  },
});
