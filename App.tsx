import React, { useState } from 'react';
import { SafeAreaView, StatusBar, View, StyleSheet } from 'react-native';

import { HomeScreen } from './src/screens/Home/HomeScreen';
import { JobsScreen } from './src/screens/Jobs/JobsScreen';
import { ProfileScreen } from './src/screens/Profile/ProfileScreen';
import { LearnScreen } from './src/screens/Learn/LearnScreen';
import { CommunityScreen } from './src/screens/Community/CommunityScreen';
import { BottomTabs } from './src/navigation/BottomTabs';
import { COLORS } from './src/constants/theme';
import AdminDashboardScreen from './src/screens/Admin/AdminDashboardScreen';
import { LoginScreen } from './src/screens/Auth/LoginScreen';

// ✨ PUDHUSA ADD PANNA IMPORT ✨
import { usePushNotifications } from './src/hooks/usePushNotifications';

type AppState = 'login' | 'admin' | 'user';

export default function App() {
  const [appState, setAppState] = useState<AppState>('login');
  const [currentScreen, setCurrentScreen] = useState('Home');

  // ✨ PUDHUSA ADD PANNA PUSH NOTIFICATION HOOK ✨
  const { expoPushToken } = usePushNotifications();
  console.log("My Expo Push Token: ", expoPushToken);

  const handleLoginSuccess = (isAdmin: boolean) => {
    setAppState(isAdmin ? 'admin' : 'user');
  };

  // Login screen
  if (appState === 'login') {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  // Admin panel
  if (appState === 'admin') {
    return <AdminDashboardScreen />;
  }

  // Normal user app
  const renderScreen = () => {
    switch (currentScreen) {
      case 'Home':      return <HomeScreen navigation={{ navigate: setCurrentScreen }} />;
      case 'Jobs':      return <JobsScreen />;
      case 'Learn':     return <LearnScreen />;
      case 'Community': return <CommunityScreen />;
      case 'Profile':   return <ProfileScreen />;
      default:          return <HomeScreen navigation={{ navigate: setCurrentScreen }} />;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <View style={styles.content}>
        {renderScreen()}
      </View>
      <BottomTabs
        activeTab={currentScreen}
        onTabChange={(tabName: string) => setCurrentScreen(tabName)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { flex: 1 },
});