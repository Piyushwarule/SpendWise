import React, { useEffect } from 'react';
import { StatusBar, Platform, SafeAreaView } from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { AuthProvider } from './context/AuthContext';
import { MonthProvider } from './context/MonthContext';
import AppNavigator from './navigation/AppNavigator';

export default function App() {
  useEffect(() => {
    // For iOS, we set the status bar text to dark-content (black or dark color)
    if (Platform.OS === 'ios') {
      StatusBar.setBarStyle('dark-content'); // Dark text on status bar (black or dark grey)
    }

    // For Android, set the status bar style to dark-content for dark text
    StatusBar.setBarStyle('dark-content'); // Dark text on status bar
  }, []);

  return (
    <AuthProvider>
      <MonthProvider>
        {/* ExpoStatusBar for cross-platform status bar */}
        <ExpoStatusBar style="dark" />

        {/* SafeAreaView ensures content does not overlap system UI (notches, etc.) */}
        <SafeAreaView style={{ flex: 1 }}>
          <AppNavigator />
        </SafeAreaView>
      </MonthProvider>
    </AuthProvider>
  );
}
