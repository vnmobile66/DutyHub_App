import React, { useEffect } from 'react';
import { Tabs, router } from 'expo-router';
import {
  LayoutDashboard,
  Calendar,
  Users,
  FileBarChart,
  User as UserIcon,
} from 'lucide-react-native';
import { useAuthStore } from '@/stores/authStore';
import { COLORS, TYPOGRAPHY } from '@/theme';

export default function HRLayout() {
  const { user, isInitialized, isLoading } = useAuthStore();

  useEffect(() => {
    if (!isInitialized || isLoading) return;

    if (!user) {
      router.replace('/(auth)/login');
    } else if (user.role !== 'HR') {
      // User is not HR, strict RBAC redirect
      router.replace('/(user)/calendar');
    }
  }, [user, isInitialized, isLoading]);

  if (!user || user.role !== 'HR') {
    return null;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Tổng quan',
          tabBarIcon: ({ color, size }) => (
            <LayoutDashboard size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="calendar/index"
        options={{
          title: 'Lịch trực',
          tabBarIcon: ({ color, size }) => (
            <Calendar size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="users/index"
        options={{
          title: 'Nhân sự',
          tabBarIcon: ({ color, size }) => (
            <Users size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="reports/index"
        options={{
          title: 'Báo cáo',
          tabBarIcon: ({ color, size }) => (
            <FileBarChart size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Cá nhân',
          tabBarIcon: ({ color, size }) => (
            <UserIcon size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
