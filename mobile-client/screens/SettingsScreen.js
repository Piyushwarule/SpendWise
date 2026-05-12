import React, { useContext } from 'react';
import { Button, StyleSheet, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthContext } from '../context/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SettingsScreen() {
  const { setToken } = useContext(AuthContext);

  const handleLogout = async () => {
    await AsyncStorage.removeItem('token');
    setToken(null);
    Alert.alert('Logged out');
  };

  return (
    <SafeAreaView style={styles.container}>
      <Button title="Logout" onPress={handleLogout} color="#E53E3E" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});
