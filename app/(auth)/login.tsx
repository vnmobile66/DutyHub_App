import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Shield, User as UserIcon, Lock, Info } from 'lucide-react-native';
import { loginSchema, LoginFormData } from '@/schemas/authSchemas';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { authService } from '@/services/auth/authService';
import { useAuthStore } from '@/stores/authStore';
import { toast } from '@/stores/toastStore';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/theme';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const setAuth = useAuthStore((state) => state.login);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const onLoginSubmit = async (data: LoginFormData) => {
    setErrorMessage('');
    setLoading(true);
    try {
      const result = await authService.login(data);
      await setAuth(result.token, result.user);

      toast.success('Đăng nhập thành công', `Chào mừng ${result.user.fullName}`);
      if (result.user.role === 'HR') {
        router.replace('/(hr)/dashboard');
      } else {
        router.replace('/(user)/calendar');
      }
    } catch (err: any) {
      const msg = err.message || 'Tên đăng nhập hoặc mật khẩu không chính xác';
      setErrorMessage(msg);
      toast.error('Đăng nhập thất bại', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardView}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingTop: insets.top + SPACING.xxl, paddingBottom: insets.bottom + SPACING.lg },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Brand Header */}
        <View style={styles.brandContainer}>
          <View style={styles.logoBadge}>
            <Shield size={44} color={COLORS.primary} />
          </View>
          <Text style={styles.appName}>DUTY HUB</Text>
          <Text style={styles.appTagline}>HỆ THỐNG QUẢN LÝ LỊCH TRỰC CƠ QUAN</Text>
        </View>

        {/* Login Form Card */}
        <View style={styles.card}>
          <Text style={styles.formTitle}>Đăng nhập</Text>
          <Text style={styles.formSubtitle}>
            Nhập tài khoản được Ban Quản trị Nhân sự (HR) cấp
          </Text>

          {errorMessage ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorBoxText}>{errorMessage}</Text>
            </View>
          ) : null}

          <Controller
            control={control}
            name="username"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Email đăng nhập"
                placeholder="VD: example@gmail.com"
                keyboardType="email-address"
                autoCapitalize="none"
                leftIcon={<UserIcon size={18} color={COLORS.textSecondary} />}
                value={value}
                onChangeText={onChange}
                error={errors.username?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Mật khẩu"
                placeholder="Nhập mật khẩu"
                isPassword
                leftIcon={<Lock size={18} color={COLORS.textSecondary} />}
                value={value}
                onChangeText={onChange}
                error={errors.password?.message}
              />
            )}
          />

          <Button
            title="Đăng nhập hệ thống"
            onPress={handleSubmit(onLoginSubmit)}
            loading={loading}
            size="lg"
            style={styles.submitBtn}
          />
        </View>

        {/* Notice Info: No self-registration policy */}
        <View style={styles.policyNotice}>
          <Info size={16} color={COLORS.textSecondary} />
          <Text style={styles.policyText}>
            Hệ thống chỉ dành cho cán bộ nội bộ. Người dùng không có chức năng tự đăng ký. Mọi thắc mắc xin liên hệ phòng Quản trị Nhân sự (HR).
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    paddingHorizontal: SPACING.xl,
    flexGrow: 1,
    justifyContent: 'center',
  },
  brandContainer: {
    alignItems: 'center',
    marginBottom: SPACING.xxl,
  },
  logoBadge: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
    borderWidth: 2,
    borderColor: '#BFDBFE',
  },
  appName: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 1.5,
  },
  appTagline: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 1,
    marginTop: 4,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.cardShadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  formTitle: {
    fontSize: TYPOGRAPHY.fontSizes.xl,
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.textPrimary,
  },
  formSubtitle: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textSecondary,
    marginTop: 4,
    marginBottom: SPACING.lg,
  },
  errorBox: {
    backgroundColor: COLORS.dangerLight,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.md,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.danger,
  },
  errorBoxText: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.danger,
    fontWeight: '500',
  },
  submitBtn: {
    marginTop: SPACING.md,
  },
  policyNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginTop: SPACING.xxl,
    paddingHorizontal: SPACING.md,
  },
  policyText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 16,
    flex: 1,
  },
});
