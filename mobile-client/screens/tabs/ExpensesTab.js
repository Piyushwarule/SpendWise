import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  Alert,
  Modal,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { AuthContext } from '../../context/AuthContext';
import { MonthContext } from '../../context/MonthContext';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ExpensesTab() {
  const { token } = useContext(AuthContext);
  const { selectedMonth } = useContext(MonthContext);

  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(new Date());
  const [category, setCategory] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  const formattedMonth = selectedMonth.toISOString().slice(0, 7);

  const fetchExpenses = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `https://n11838817.ifn666.com/assignment2/api/expenses?month=${formattedMonth}&page=1&limit=100`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await response.json();
      if (response.ok) setExpenses(data.docs || []);
      else Alert.alert('Error', data.message || 'Failed to fetch expenses');
    } catch (err) {
      console.error('Fetch expenses error:', err);
      Alert.alert('Error', 'Something went wrong.');
    }
    setLoading(false);
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch('https://n11838817.ifn666.com/assignment2/api/categories', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) setCategories(data);
      else console.error('Failed to fetch categories');
    } catch (err) {
      console.error('Fetch categories error:', err);
    }
  };

  const handleAddExpense = async () => {
    if (!title || !amount || !category || !date) {
      Alert.alert('Validation Error', 'Please fill all fields.');
      return;
    }

    try {
      const res = await fetch('https://n11838817.ifn666.com/assignment2/api/expenses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          amount,
          notes,
          date: date.toISOString().slice(0, 10),
          month: formattedMonth,
          category,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setTitle('');
        setAmount('');
        setNotes('');
        setCategory('');
        setCategoryName('');
        setDate(new Date());
        fetchExpenses();
      } else {
        Alert.alert('Error', data.message || 'Failed to add expense');
      }
    } catch (err) {
      console.error('Add expense error:', err);
      Alert.alert('Error', 'Something went wrong.');
    }
  };

  const handleDeleteExpense = async (id) => {
    Alert.alert('Confirm Delete', 'Are you sure you want to delete this expense?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        onPress: async () => {
          try {
            const res = await fetch(
              `https://n11838817.ifn666.com/assignment2/api/expenses/${id}`,
              {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
              }
            );
            if (res.ok) fetchExpenses();
            else Alert.alert('Error', 'Failed to delete expense');
          } catch (err) {
            console.error('Delete expense error:', err);
            Alert.alert('Error', 'Something went wrong.');
          }
        },
        style: 'destructive',
      },
    ]);
  };

  useEffect(() => {
    fetchExpenses();
    fetchCategories();
  }, [formattedMonth]);

  const handleSelectCategory = (id, name) => {
    setCategory(id);
    setCategoryName(name);
    setCategoryModalVisible(false);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.container}>
          <Text style={styles.title}>Manage Expenses</Text>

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
          <TextInput
            placeholder="Notes"
            value={notes}
            onChangeText={setNotes}
            style={styles.input}
          />

          <TouchableOpacity
            style={styles.categorySelector}
            onPress={() => setCategoryModalVisible(true)}
          >
            <Text style={{ color: categoryName ? '#000' : '#888' }}>
              {categoryName || 'Select Category'}
            </Text>
          </TouchableOpacity>

          <DateTimePicker
            value={date}
            mode="date"
            display="default"
            onChange={(event, selectedDate) => {
              if (selectedDate) setDate(selectedDate);
            }}
          />

          <Button title="Add Expense" onPress={handleAddExpense} />

          <Text style={[styles.title, { marginTop: 20 }]}>Expenses for {formattedMonth}</Text>

          {expenses.map((item) => (
            <View key={item._id} style={styles.expenseItem}>
              <Text style={styles.expenseTitle}>
                {item.title} — ${item.amount}
              </Text>
              <Text style={styles.expenseSub}>
                {item.date} | {item.category?.name || item.category}
              </Text>
              {item.notes ? (
                <Text style={styles.expenseNotes}>Note: {item.notes}</Text>
              ) : null}
              <Button title="Delete" color="red" onPress={() => handleDeleteExpense(item._id)} />
            </View>
          ))}
        </View>

        {/* Category Modal */}
        <Modal
          visible={categoryModalVisible}
          animationType="slide"
          onRequestClose={() => setCategoryModalVisible(false)}
        >
          <SafeAreaView style={styles.modalContainer}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat._id}
                onPress={() => handleSelectCategory(cat._id, cat.name)}
                style={styles.modalItem}
              >
                <Text>{cat.name}</Text>
              </TouchableOpacity>
            ))}
            <Button title="Close" onPress={() => setCategoryModalVisible(false)} />
          </SafeAreaView>
        </Modal>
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
  container: {
    flex: 1,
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
  categorySelector: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    borderRadius: 6,
    marginBottom: 12,
  },
  expenseItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: '#eee',
    marginBottom: 10,
  },
  expenseTitle: {
    fontWeight: '600',
    fontSize: 16,
  },
  expenseSub: {
    fontSize: 14,
    color: '#555',
  },
  expenseNotes: {
    fontStyle: 'italic',
    fontSize: 14,
    color: '#333',
  },
  modalContainer: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  modalItem: {
    padding: 15,
    borderBottomColor: '#ddd',
    borderBottomWidth: 1,
  },
});
