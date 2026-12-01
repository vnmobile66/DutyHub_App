import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { Shield } from 'lucide-react-native';
import { useAuthStore } from '@/stores/authStore';
import { COLORS, TYPOGRAPHY } from '@/theme';

export default function IndexScreen() {
  const { user, isInitialized, isLoading } = useAuthStore();

  useEffect(() => {
    if (!isInitialized || isLoading) return;

    if (!user) {
      router.replace('/(auth)/login');
    } else if (user.role === 'HR') {
      router.replace('/(hr)/dashboard');
    } else {
      router.replace('/(user)/calendar');
    }
  }, [user, isInitialized, isLoading]);

  return (
    <View style={styles.container}>
      <View style={styles.logoCircle}>
        <Shield size={48} color={COLORS.primary} />
      </View>
      <Text style={styles.title}>DUTY HUB</Text>
      <Text style={styles.subtitle}>HỆ THỐNG QUẢN LÝ LỊCH TRỰC</Text>
      <ActivityIndicator size="small" color={COLORS.primary} style={styles.spinner} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    letterSpacing: 0.5,
    marginTop: 4,
    marginBottom: 24,
  },
  spinner: {
    marginTop: 12,
  },
});
