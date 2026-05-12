import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  StyleSheet,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { AuthContext } from '../../context/AuthContext';
import { MonthContext } from '../../context/MonthContext';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function EarningsTab() {
  const { token } = useContext(AuthContext);
  const { selectedMonth } = useContext(MonthContext);
  const [earnings, setEarnings] = useState([]);
  const [amount, setAmount] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  const formattedMonth = selectedMonth.toISOString().slice(0, 7); // YYYY-MM

  const fetchEarnings = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `https://n11838817.ifn666.com/assignment2/api/earnings?month=${formattedMonth}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await response.json();
      if (response.ok) {
        setEarnings(data);
      } else {
        Alert.alert('Error', data.message || 'Failed to fetch earnings');
      }
    } catch (err) {
      console.error('Fetch earnings error:', err);
      Alert.alert('Error', 'Something went wrong.');
    }
    setLoading(false);
  };

  const handleAddOrUpdate = async () => {
    if (!amount.trim()) return;

    try {
      const url = editingId
        ? `https://n11838817.ifn666.com/assignment2/api/earnings/${editingId}`
        : 'https://n11838817.ifn666.com/assignment2/api/earnings';

      const method = editingId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ amount, month: formattedMonth }),
      });

      const data = await response.json();
      if (response.ok) {
        setAmount('');
        setEditingId(null);
        fetchEarnings();
      } else {
        Alert.alert('Error', data.message || 'Operation failed');
      }
    } catch (err) {
      console.error('Add/Update error:', err);
      Alert.alert('Error', 'Something went wrong.');
    }
  };

  const handleEdit = (earning) => {
    setAmount(String(earning.amount));
    setEditingId(earning._id);
  };

  const handleDelete = async (id) => {
    try {
      const response = await fetch(
        `https://n11838817.ifn666.com/assignment2/api/earnings/${id}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (response.ok) {
        fetchEarnings();
      } else {
        Alert.alert('Error', 'Failed to delete');
      }
    } catch (err) {
      console.error('Delete error:', err);
      Alert.alert('Error', 'Something went wrong.');
    }
  };

  useEffect(() => {
    fetchEarnings();
  }, [formattedMonth]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>Manage Earnings</Text>

        <View style={styles.inputRow}>
          <TextInput
            placeholder="Amount"
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            style={styles.input}
          />
          <Button
            title={editingId ? 'Update' : 'Add'}
            onPress={handleAddOrUpdate}
            color="#2563EB"
          />
        </View>

        <FlatList
          data={earnings}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <View style={styles.listItem}>
              <Text style={styles.earningText}>${item.amount}</Text>
              <View style={styles.actions}>
                <TouchableOpacity onPress={() => handleEdit(item)}>
                  <Text style={styles.edit}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDelete(item._id)}>
                  <Text style={styles.delete}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          refreshing={loading}
          onRefresh={fetchEarnings}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 12, color: '#1D4ED8' },
  inputRow: { flexDirection: 'column', marginBottom: 12 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 8,
    marginBottom: 8,
    borderRadius: 6,
  },
  listItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: '#eee',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  earningText: { fontSize: 16 },
  actions: { flexDirection: 'row', gap: 16 },
  edit: { color: '#2563EB', fontWeight: 'bold' },
  delete: { color: '#DC2626', fontWeight: 'bold' },
});
