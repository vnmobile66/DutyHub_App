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
import {
  X,
  Lock,
  Unlock,
  KeyRound,
  Trash2,
  Edit3,
  User as UserIcon,
  Phone,
  Mail,
  Building,
  Briefcase,
  ShieldCheck,
} from 'lucide-react-native';
import { User } from '@/types';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Badge } from '@/components/common/Badge';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/theme';

export interface UserDetailModalProps {
  visible: boolean;
  user: User | null;
  onClose: () => void;
  onUpdate: (id: string, payload: Partial<User>) => Promise<void>;
  onToggleLock: (id: string, lock: boolean) => Promise<void>;
  onResetPassword: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export const UserDetailModal: React.FC<UserDetailModalProps> = ({
  visible,
  user,
  onClose,
  onUpdate,
  onToggleLock,
  onResetPassword,
  onDelete,
}) => {
  const insets = useSafeAreaInsets();

  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [department, setDepartment] = useState('');
  const [position, setPosition] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);

  // Dialog states
  const [confirmLockVisible, setConfirmLockVisible] = useState(false);
  const [confirmResetPassVisible, setConfirmResetPassVisible] = useState(false);
  const [confirmDeleteVisible, setConfirmDeleteVisible] = useState(false);

  React.useEffect(() => {
    if (user && visible) {
      setFullName(user.fullName || '');
      setEmail(user.email || '');
      setPhoneNumber(user.phoneNumber || '');
      setDepartment(user.department || '');
      setPosition(user.position || '');
      setAddress(user.address || '');
      setIsEditing(false);
    }
  }, [user, visible]);

  if (!visible || !user) return null;

  const userId = user.id || user._id || '';
  const isLocked = user.status === 'LOCKED';
  const isInactive = user.status === 'INACTIVE';
  const isHR = user.role === 'HR';

  const handleSaveEdit = async () => {
    setLoading(true);
    try {
      await onUpdate(userId, {
        fullName,
        email,
        phoneNumber,
        department,
        position,
        address,
      });
      setIsEditing(false);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleLock = async () => {
    setConfirmLockVisible(false);
    await onToggleLock(userId, !isLocked);
  };

  const handleResetPassword = async () => {
    setConfirmResetPassVisible(false);
    await onResetPassword(userId);
  };

  const handleDelete = async () => {
    setConfirmDeleteVisible(false);
    await onDelete(userId);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Hồ sơ nhân sự</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <X size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          {/* Avatar and basic info */}
          <View style={styles.profileHeader}>
            <View style={styles.avatarLarge}>
              <UserIcon size={36} color={COLORS.primary} />
            </View>
            <Text style={styles.profileName}>{user.fullName}</Text>
            <Text style={styles.profileCode}>Mã nhân viên: {user.employeeCode}</Text>
            <View style={styles.badgeRow}>
              <Badge
                label={isHR ? 'Quản trị viên HR' : 'Nhân sự (User)'}
                bg={isHR ? '#DBEAFE' : '#F1F5F9'}
                textColor={isHR ? COLORS.primary : COLORS.textSecondary}
              />
              <Badge
                label={isInactive ? 'Đã vô hiệu hóa' : isLocked ? 'Đã khóa' : 'Đang hoạt động'}
                bg={isInactive ? '#F1F5F9' : isLocked ? COLORS.dangerLight : COLORS.successLight}
                textColor={isInactive ? COLORS.textSecondary : isLocked ? COLORS.danger : COLORS.success}
              />
            </View>
          </View>

          {isEditing ? (
            /* Edit Form */
            <View style={styles.formCard}>
              <Text style={styles.sectionTitle}>Chỉnh sửa thông tin</Text>
              <Input
                label="Họ và tên"
                value={fullName}
                onChangeText={setFullName}
              />
              <Input
                label="Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
              />
              <Input
                label="Số điện thoại"
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                keyboardType="phone-pad"
              />
              <Input
                label="Phòng ban"
                value={department}
                onChangeText={setDepartment}
              />
              <Input
                label="Chức vụ"
                value={position}
                onChangeText={setPosition}
              />
              <Input
                label="Địa chỉ"
                value={address}
                onChangeText={setAddress}
              />

              <View style={styles.editActionRow}>
                <Button
                  title="Hủy"
                  variant="outline"
                  onPress={() => setIsEditing(false)}
                  style={{ flex: 1 }}
                />
                <Button
                  title="Lưu thay đổi"
                  onPress={handleSaveEdit}
                  loading={loading}
                  style={{ flex: 1 }}
                />
              </View>
            </View>
          ) : (
            /* Details list */
            <View style={styles.infoCard}>
              <View style={styles.infoRow}>
                <Building size={16} color={COLORS.textSecondary} />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Phòng ban / Đơn vị:</Text>
                  <Text style={styles.infoValue}>{user.department || 'Chưa cập nhật'}</Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <Briefcase size={16} color={COLORS.textSecondary} />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Chức vụ:</Text>
                  <Text style={styles.infoValue}>{user.position || 'Chưa cập nhật'}</Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <Phone size={16} color={COLORS.textSecondary} />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Số điện thoại:</Text>
                  <Text style={styles.infoValue}>{user.phoneNumber || 'Chưa cập nhật'}</Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <Mail size={16} color={COLORS.textSecondary} />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Email:</Text>
                  <Text style={styles.infoValue}>{user.email || 'Chưa cập nhật'}</Text>
                </View>
              </View>

              <Button
                title="Chỉnh sửa thông tin"
                variant="outline"
                icon={<Edit3 size={16} color={COLORS.primary} />}
                onPress={() => setIsEditing(true)}
                style={{ marginTop: SPACING.md }}
              />
            </View>
          )}

          {/* HR Management Actions */}
          <View style={styles.actionSection}>
            <Text style={styles.actionSectionTitle}>Thao tác quản trị tài khoản</Text>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setConfirmLockVisible(true)}
              style={styles.actionRow}
            >
              {isLocked ? (
                <>
                  <Unlock size={18} color={COLORS.success} />
                  <Text style={[styles.actionText, { color: COLORS.success }]}>
                    Mở khóa tài khoản nhân viên
                  </Text>
                </>
              ) : (
                <>
                  <Lock size={18} color={COLORS.warning} />
                  <Text style={[styles.actionText, { color: COLORS.warning }]}>
                    Khóa tài khoản nhân viên
                  </Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setConfirmResetPassVisible(true)}
              style={styles.actionRow}
            >
              <KeyRound size={18} color={COLORS.primary} />
              <Text style={styles.actionText}>Cấp lại mật khẩu ban đầu</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setConfirmDeleteVisible(true)}
              style={styles.actionRow}
            >
              <Trash2 size={18} color={COLORS.danger} />
              <Text style={[styles.actionText, { color: COLORS.danger }]}>
                Xóa tài khoản nhân viên
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        {/* Dialogs */}
        <ConfirmDialog
          visible={confirmLockVisible}
          title={isLocked ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
          message={`Bạn có chắc muốn ${isLocked ? 'mở khóa' : 'khóa'} tài khoản của ${user.fullName}?`}
          confirmText={isLocked ? 'Mở khóa' : 'Khóa'}
          type={isLocked ? 'info' : 'warning'}
          onConfirm={handleToggleLock}
          onCancel={() => setConfirmLockVisible(false)}
        />

        <ConfirmDialog
          visible={confirmResetPassVisible}
          title="Cấp lại mật khẩu"
          message={`Cấp lại mật khẩu ngẫu nhiên cho nhân viên ${user.fullName}?`}
          confirmText="Cấp lại"
          type="info"
          onConfirm={handleResetPassword}
          onCancel={() => setConfirmResetPassVisible(false)}
        />

        <ConfirmDialog
          visible={confirmDeleteVisible}
          title="Xóa tài khoản"
          message={`Xóa hoàn toàn tài khoản của ${user.fullName}? Dữ liệu ca trực đã thực hiện vẫn sẽ được lưu trữ lịch sử.`}
          confirmText="Xóa tài khoản"
          type="danger"
          onConfirm={handleDelete}
          onCancel={() => setConfirmDeleteVisible(false)}
        />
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
  profileHeader: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  avatarLarge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  profileName: {
    fontSize: TYPOGRAPHY.fontSizes.lg,
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.textPrimary,
  },
  profileCode: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: SPACING.sm,
  },
  infoCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.lg,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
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
  formCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  editActionRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.sm,
  },
  actionSection: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  actionSectionTitle: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xs,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceSubtle,
  },
  actionText: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
});
