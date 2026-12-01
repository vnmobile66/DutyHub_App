import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, UserPlus, Shield, User as UserIcon } from 'lucide-react-native';
import { createUserSchema, CreateUserFormData } from '@/schemas/userSchemas';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/theme';

export interface CreateUserModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: CreateUserFormData) => Promise<void>;
}

export const CreateUserModal: React.FC<CreateUserModalProps> = ({
  visible,
  onClose,
  onSubmit,
}) => {
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateUserFormData>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      employeeCode: '',
      fullName: '',
      email: '',
      phoneNumber: '',
      role: 'USER',
      department: '',
      position: '',
      initialPassword: 'P123456789vn@',
    },
  });

  const onFormSubmit = async (data: CreateUserFormData) => {
    setLoading(true);
    try {
      await onSubmit(data);
      reset();
      onClose();
    } catch {
      // Error handled by hook
    } finally {
      setLoading(false);
    }
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <UserPlus size={20} color={COLORS.primary} />
            <Text style={styles.title}>Tạo tài khoản nhân viên</Text>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <X size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <Controller
            control={control}
            name="employeeCode"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Mã nhân viên *"
                placeholder="VD: NV001"
                autoCapitalize="characters"
                value={value}
                onChangeText={onChange}
                error={errors.employeeCode?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="fullName"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Họ và tên *"
                placeholder="Nguyễn Văn A"
                value={value}
                onChangeText={onChange}
                error={errors.fullName?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Email công vụ *"
                placeholder="nguyenvana@agency.gov.vn"
                keyboardType="email-address"
                autoCapitalize="none"
                value={value}
                onChangeText={onChange}
                error={errors.email?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="phoneNumber"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Số điện thoại liên hệ *"
                placeholder="0912345678"
                keyboardType="phone-pad"
                value={value}
                onChangeText={onChange}
                error={errors.phoneNumber?.message}
              />
            )}
          />

          {/* Role selector */}
          <Text style={styles.fieldLabel}>Vai trò trong hệ thống *</Text>
          <Controller
            control={control}
            name="role"
            render={({ field: { onChange, value } }) => (
              <View style={styles.roleRow}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => onChange('USER')}
                  style={[styles.roleCard, value === 'USER' && styles.roleCardActive]}
                >
                  <UserIcon size={20} color={value === 'USER' ? '#FFF' : COLORS.textSecondary} />
                  <Text style={[styles.roleTitle, value === 'USER' && styles.roleTitleActive]}>
                    USER (Nhân sự)
                  </Text>
                  <Text style={[styles.roleDesc, value === 'USER' && styles.roleDescActive]}>
                    Xem lịch & hồ sơ cá nhân
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => onChange('HR')}
                  style={[styles.roleCard, value === 'HR' && styles.roleCardActive]}
                >
                  <Shield size={20} color={value === 'HR' ? '#FFF' : COLORS.textSecondary} />
                  <Text style={[styles.roleTitle, value === 'HR' && styles.roleTitleActive]}>
                    HR (Quản trị viên)
                  </Text>
                  <Text style={[styles.roleDesc, value === 'HR' && styles.roleDescActive]}>
                    Toàn quyền quản trị & phân công
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          />

          <Controller
            control={control}
            name="department"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Phòng ban / Đơn vị *"
                placeholder="Phòng Hành chính - Tổ chức"
                value={value}
                onChangeText={onChange}
                error={errors.department?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="position"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Chức vụ *"
                placeholder="Chuyên viên chính"
                value={value}
                onChangeText={onChange}
                error={errors.position?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="initialPassword"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Mật khẩu ban đầu"
                placeholder="Password123"
                value={value}
                onChangeText={onChange}
                helperText="Mật khẩu này sẽ được gửi đến nhân viên để đăng nhập lần đầu"
                error={errors.initialPassword?.message}
              />
            )}
          />
        </ScrollView>

        <View style={styles.footer}>
          <Button
            title="Tạo tài khoản nhân viên"
            onPress={handleSubmit(onFormSubmit)}
            loading={loading}
            style={{ width: '100%' }}
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.textPrimary,
  },
  closeBtn: {
    padding: SPACING.xs,
  },
  content: {
    padding: SPACING.lg,
  },
  fieldLabel: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs + 2,
  },
  roleRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  roleCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
  },
  roleCardActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  roleTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 6,
    textAlign: 'center',
  },
  roleTitleActive: {
    color: '#FFF',
  },
  roleDesc: {
    fontSize: 10,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 2,
  },
  roleDescActive: {
    color: '#E0E7FF',
  },
  footer: {
    padding: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
});
