import React from 'react';
import { View, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { ProfileView } from '@/features/profile/ProfileView';
import { useAuthStore } from '@/stores/authStore';
import { userService } from '@/services/users/userService';
import { COLORS } from '@/theme';

export default function UserProfileScreen() {
  const { user, updateUser, logout } = useAuthStore();

  const handleUpdateProfile = async (payload: { phoneNumber?: string; address?: string }) => {
    if (!user) return;
    const updatedUser = await userService.updateMyProfile(payload);
    await updateUser(updatedUser);
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  if (!user) return null;

  return (
    <View style={styles.container}>
      <ScreenHeader title="Hồ sơ cá nhân" subtitle="Thông tin tài khoản của bạn" />
      <ProfileView
        user={user}
        onUpdateProfile={handleUpdateProfile}
        onLogout={handleLogout}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
});
