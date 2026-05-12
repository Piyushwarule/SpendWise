import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  ScrollView,
  StyleSheet,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { AuthContext } from '../../context/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CategoriesTab() {
  const { token } = useContext(AuthContext);
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await fetch('https://n11838817.ifn666.com/assignment2/api/categories', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) setCategories(data);
      else Alert.alert('Error', data.message || 'Failed to fetch categories');
    } catch (err) {
      console.error('Fetch error:', err);
      Alert.alert('Error', 'Something went wrong');
    }
    setLoading(false);
  };

  const handleAddOrUpdate = async () => {
    if (!name.trim()) return Alert.alert('Error', 'Category name is required');

    const method = editingId ? 'PUT' : 'POST';
    const url = editingId
      ? `https://n11838817.ifn666.com/assignment2/api/categories/${editingId}`
      : `https://n11838817.ifn666.com/assignment2/api/categories`;

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, description }),
      });
      const data = await res.json();
      if (res.ok) {
        setName('');
        setDescription('');
        setEditingId(null);
        fetchCategories();
      } else {
        Alert.alert('Error', data.message || 'Operation failed');
      }
    } catch (err) {
      console.error('Submit error:', err);
      Alert.alert('Error', 'Something went wrong');
    }
  };

  const handleEdit = (item) => {
    setName(item.name);
    setDescription(item.description || '');
    setEditingId(item._id);
  };

  const handleDelete = async (id) => {
    Alert.alert('Delete Category', 'Are you sure?', [
      { text: 'Cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const res = await fetch(`https://n11838817.ifn666.com/assignment2/api/categories/${id}`, {
              method: 'DELETE',
              headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) fetchCategories();
            else Alert.alert('Error', 'Failed to delete category');
          } catch (err) {
            console.error('Delete error:', err);
            Alert.alert('Error', 'Something went wrong');
          }
        },
      },
    ]);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.title}>Manage Categories</Text>

        <View style={styles.inputGroup}>
          <TextInput
            placeholder="New category name"
            value={name}
            onChangeText={setName}
            style={styles.input}
          />
          <TextInput
            placeholder="New category description"
            value={description}
            onChangeText={setDescription}
            style={styles.input}
          />
          <Button
            title={editingId ? 'Update' : 'Add'}
            onPress={handleAddOrUpdate}
            color={editingId ? '#F59E0B' : '#2563EB'}
          />
        </View>

        {loading && <Text style={{ textAlign: 'center' }}>Loading...</Text>}

        {categories.map((item) => (
          <View key={item._id} style={styles.listItem}>
            <View style={{ flex: 1 }}>
              <Text style={styles.catName}>{item.name}</Text>
              {item.description ? <Text style={styles.catDesc}>{item.description}</Text> : null}
            </View>
            <TouchableOpacity onPress={() => handleEdit(item)}>
              <Text style={styles.editBtn}>✏️</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleDelete(item._id)}>
              <Text style={styles.deleteBtn}>🗑️</Text>
            </TouchableOpacity>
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
    textAlign: 'center',
  },
  inputGroup: {
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    marginBottom: 10,
    borderRadius: 6,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  catName: {
    fontSize: 16,
    fontWeight: '600',
  },
  catDesc: {
    fontSize: 14,
    color: '#555',
  },
  editBtn: {
    fontSize: 18,
    marginHorizontal: 10,
  },
  deleteBtn: {
    fontSize: 18,
    color: 'red',
  },
});
