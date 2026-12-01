import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {
  User as UserIcon,
  Phone,
  Mail,
  Building,
  Briefcase,
  MapPin,
  KeyRound,
  LogOut,
  ShieldCheck,
  Edit2,
  Check,
} from 'lucide-react-native';
import { User } from '@/types';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Input } from '@/components/common/Input';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { ChangePasswordModal } from '@/features/profile/ChangePasswordModal';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/theme';
import { toast } from '@/stores/toastStore';

export interface ProfileViewProps {
  user: User;
  onUpdateProfile: (payload: { phoneNumber?: string; address?: string }) => Promise<void>;
  onLogout: () => Promise<void>;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  onUpdateProfile,
  onLogout,
}) => {
  const [isEditingContact, setIsEditingContact] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState(user.phoneNumber || '');
  const [address, setAddress] = useState(user.address || '');
  const [isSaving, setIsSaving] = useState(false);

  const [changePassVisible, setChangePassVisible] = useState(false);
  const [logoutConfirmVisible, setLogoutConfirmVisible] = useState(false);

  const isHR = user.role === 'HR';

  const handleSaveContact = async () => {
    setIsSaving(true);
    try {
      await onUpdateProfile({
        phoneNumber,
        address,
      });
      setIsEditingContact(false);
      toast.success('Thành công', 'Đã cập nhật thông tin liên hệ');
    } catch (err: any) {
      toast.error('Lỗi', err.message || 'Không thể cập nhật');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Header Profile Card */}
      <Card style={styles.headerCard}>
        <View style={styles.avatarLarge}>
          <UserIcon size={44} color={COLORS.primary} />
        </View>

        <Text style={styles.fullName}>{user.fullName}</Text>
        <Text style={styles.empCode}>Mã nhân viên: {user.employeeCode}</Text>

        <View style={styles.badgeRow}>
          <Badge
            label={isHR ? 'Quản trị viên HR' : 'Nhân sự (User)'}
            bg={isHR ? '#DBEAFE' : '#F1F5F9'}
            textColor={isHR ? COLORS.primary : COLORS.textSecondary}
            icon={isHR ? <ShieldCheck size={14} color={COLORS.primary} /> : undefined}
          />
          <Badge
            label={user.status === 'ACTIVE' ? 'Hoạt động' : 'Đã khóa'}
            bg={user.status === 'ACTIVE' ? COLORS.successLight : COLORS.dangerLight}
            textColor={user.status === 'ACTIVE' ? COLORS.success : COLORS.danger}
          />
        </View>
      </Card>

      {/* Organization Info (Read-Only) */}
      <Card style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Thông tin công tác (Cố định)</Text>

        <View style={styles.infoRow}>
          <Building size={18} color={COLORS.textSecondary} />
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Phòng ban / Đơn vị:</Text>
            <Text style={styles.infoValue}>{user.department || 'Đơn vị công tác'}</Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <Briefcase size={18} color={COLORS.textSecondary} />
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Chức vụ đảm nhiệm:</Text>
            <Text style={styles.infoValue}>{user.position || 'Cán bộ nhân viên'}</Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <Mail size={18} color={COLORS.textSecondary} />
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Email công vụ:</Text>
            <Text style={styles.infoValue}>{user.email || 'Chưa cập nhật'}</Text>
          </View>
        </View>
      </Card>

      {/* Editable Contact Info */}
      <Card style={styles.sectionCard}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Thông tin liên hệ</Text>
          {!isEditingContact && (
            <TouchableOpacity
              onPress={() => setIsEditingContact(true)}
              style={styles.editBtn}
            >
              <Edit2 size={14} color={COLORS.primary} />
              <Text style={styles.editText}>Sửa</Text>
            </TouchableOpacity>
          )}
        </View>

        {isEditingContact ? (
          <View style={styles.editForm}>
            <Input
              label="Số điện thoại"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              keyboardType="phone-pad"
            />
            <Input
              label="Địa chỉ nơi ở"
              value={address}
              onChangeText={setAddress}
            />
            <View style={styles.editBtnRow}>
              <Button
                title="Hủy"
                variant="outline"
                size="sm"
                onPress={() => {
                  setPhoneNumber(user.phoneNumber || '');
                  setAddress(user.address || '');
                  setIsEditingContact(false);
                }}
                style={{ flex: 1 }}
              />
              <Button
                title="Lưu"
                size="sm"
                onPress={handleSaveContact}
                loading={isSaving}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        ) : (
          <>
            <View style={styles.infoRow}>
              <Phone size={18} color={COLORS.textSecondary} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Số điện thoại cá nhân:</Text>
                <Text style={styles.infoValue}>{user.phoneNumber || 'Chưa cập nhật'}</Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <MapPin size={18} color={COLORS.textSecondary} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Địa chỉ:</Text>
                <Text style={styles.infoValue}>{user.address || 'Chưa cập nhật'}</Text>
              </View>
            </View>
          </>
        )}
      </Card>

      {/* Security & System Actions */}
      <Card style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Bảo mật & Tài khoản</Text>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => setChangePassVisible(true)}
          style={styles.actionItem}
        >
          <View style={styles.actionIcon}>
            <KeyRound size={18} color={COLORS.primary} />
          </View>
          <Text style={styles.actionItemText}>Đổi mật khẩu tài khoản</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => setLogoutConfirmVisible(true)}
          style={[styles.actionItem, styles.logoutItem]}
        >
          <View style={[styles.actionIcon, { backgroundColor: COLORS.dangerLight }]}>
            <LogOut size={18} color={COLORS.danger} />
          </View>
          <Text style={[styles.actionItemText, { color: COLORS.danger }]}>
            Đăng xuất khỏi hệ thống
          </Text>
        </TouchableOpacity>
      </Card>

      {/* Change Password Modal */}
      <ChangePasswordModal
        visible={changePassVisible}
        onClose={() => setChangePassVisible(false)}
      />

      {/* Logout Confirmation */}
      <ConfirmDialog
        visible={logoutConfirmVisible}
        title="Đăng xuất"
        message="Bạn có chắc chắn muốn đăng xuất khỏi ứng dụng Duty Management?"
        confirmText="Đăng xuất"
        type="warning"
        onConfirm={async () => {
          setLogoutConfirmVisible(false);
          await onLogout();
        }}
        onCancel={() => setLogoutConfirmVisible(false)}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxxl,
  },
  headerCard: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    marginBottom: SPACING.md,
  },
  avatarLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  fullName: {
    fontSize: TYPOGRAPHY.fontSizes.xl,
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.textPrimary,
  },
  empCode: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  sectionCard: {
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  editText: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.primary,
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceSubtle,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  infoValue: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  editForm: {
    marginTop: SPACING.xs,
  },
  editBtnRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.sm,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceSubtle,
  },
  logoutItem: {
    borderBottomWidth: 0,
  },
  actionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionItemText: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
});
