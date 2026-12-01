import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  X,
  Plus,
  Trash2,
  UserCheck,
  AlertCircle,
  FileText,
  User as UserIcon,
  Minus,
} from 'lucide-react-native';
import { DutySchedule, User } from '@/types';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { SelectPersonnelModal } from '@/components/common/SelectPersonnelModal';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/theme';
import { formatDateVN, getDayOfWeekVN } from '@/utils/dateUtils';
import { computeDutyStatus, getDutyStatusColors, getDutyStatusLabel } from '@/utils/dutyStatusUtils';

export interface DayDetailModalProps {
  visible: boolean;
  dateStr: string;
  schedule?: DutySchedule | null;
  allUsers: User[];
  isHR: boolean;
  currentUser?: User | null;
  onClose: () => void;
  onSaveSchedule: (payload: {
    date: string;
    requiredPersonnel: number;
    assignedUserIds: string[];
    notes?: string;
  }) => Promise<void>;
  onDeleteSchedule?: (scheduleId: string) => Promise<void>;
}

export const DayDetailModal: React.FC<DayDetailModalProps> = ({
  visible,
  dateStr,
  schedule,
  allUsers,
  isHR,
  currentUser,
  onClose,
  onSaveSchedule,
  onDeleteSchedule,
}) => {
  const insets = useSafeAreaInsets();

  const [required, setRequired] = useState(2);
  const [assignedUsers, setAssignedUsers] = useState<User[]>([]);
  const [notes, setNotes] = useState('');
  const [isPersonnelModalOpen, setIsPersonnelModalOpen] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (visible) {
      if (schedule) {
        setRequired(schedule.requiredPersonnel ?? 2);
        setAssignedUsers(schedule.assignedUsers || []);
        setNotes(schedule.notes || '');
      } else {
        setRequired(2);
        setAssignedUsers([]);
        setNotes('');
      }
    }
  }, [visible, schedule]);

  const assignedCount = assignedUsers.length;
  const status = computeDutyStatus(required, assignedCount);
  const statusColors = getDutyStatusColors(status);
  const statusLabel = getDutyStatusLabel(status);

  const handleRemoveUser = (userId: string) => {
    setAssignedUsers(assignedUsers.filter((u) => (u.id || u._id) !== userId));
  };

  const handlePersonnelSelect = (selectedIds: string[]) => {
    const updatedUsers = allUsers.filter((u) =>
      selectedIds.includes(u.id || u._id || '')
    );
    setAssignedUsers(updatedUsers);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSaveSchedule({
        date: dateStr,
        requiredPersonnel: required,
        assignedUserIds: assignedUsers.map((u) => u.id || u._id || ''),
        notes: notes.trim(),
      });
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (schedule && onDeleteSchedule) {
      const scheduleId = schedule.id || schedule._id;
      if (scheduleId) {
        await onDeleteSchedule(scheduleId);
        setShowDeleteConfirm(false);
        onClose();
      }
    }
  };

  const isUserAssigned =
    currentUser &&
    assignedUsers.some(
      (u) =>
        (u.id && u.id === currentUser.id) ||
        (u._id && u._id === currentUser.id) ||
        u.employeeCode === currentUser.employeeCode
    );

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>
              {getDayOfWeekVN(dateStr)}, {formatDateVN(dateStr)}
            </Text>
            <Text style={styles.subtitle}>
              {isHR ? 'Quản lý & phân công lịch trực' : 'Chi tiết phân công ca trực'}
            </Text>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <X size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          {/* User notification if assigned */}
          {isUserAssigned && (
            <View style={styles.assignedAlert}>
              <UserCheck size={18} color="#B45309" />
              <Text style={styles.assignedAlertText}>
                Bạn đã được phân công trực trong ca này!
              </Text>
            </View>
          )}

          {/* Status banner */}
          <View style={[styles.statusBanner, { backgroundColor: statusColors.bg }]}>
            <View>
              <Text style={styles.statusBannerLabel}>Tình trạng phân công:</Text>
              <Text style={[styles.statusBannerValue, { color: statusColors.text }]}>
                {statusLabel} ({assignedCount}/{required} nhân sự)
              </Text>
            </View>
            <Badge
              label={statusLabel}
              bg={statusColors.badgeBg}
              textColor={statusColors.badgeText}
              border={statusColors.border}
            />
          </View>

          {/* Required Quota section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>1. Số lượng nhân sự yêu cầu</Text>
            {isHR ? (
              <View style={styles.counterRow}>
                <TouchableOpacity
                  onPress={() => setRequired(Math.max(1, required - 1))}
                  style={styles.counterBtn}
                  disabled={required <= 1}
                >
                  <Minus size={18} color={required <= 1 ? COLORS.textMuted : COLORS.textPrimary} />
                </TouchableOpacity>
                <View style={styles.counterValueBox}>
                  <Text style={styles.counterValue}>{required}</Text>
                  <Text style={styles.counterUnit}>người</Text>
                </View>
                <TouchableOpacity
                  onPress={() => setRequired(required + 1)}
                  style={styles.counterBtn}
                >
                  <Plus size={18} color={COLORS.textPrimary} />
                </TouchableOpacity>
              </View>
            ) : (
              <Text style={styles.readOnlyText}>
                Số lượng yêu cầu của cơ quan: <Text style={styles.bold}>{required} người</Text>
              </Text>
            )}
          </View>

          {/* Assigned personnel section */}
          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>
                2. Danh sách nhân sự ({assignedCount}/{required})
              </Text>
              {isHR && (
                <TouchableOpacity
                  onPress={() => setIsPersonnelModalOpen(true)}
                  style={styles.addPersonnelBtn}
                >
                  <Plus size={14} color={COLORS.primary} />
                  <Text style={styles.addPersonnelText}>Chọn nhân sự</Text>
                </TouchableOpacity>
              )}
            </View>

            {assignedUsers.length > 0 ? (
              <View style={styles.personnelList}>
                {assignedUsers.map((user, idx) => (
                  <View key={user.id || user._id || idx} style={styles.personnelItem}>
                    <View style={styles.avatarCircle}>
                      <UserIcon size={16} color={COLORS.primary} />
                    </View>
                    <View style={styles.personnelInfo}>
                      <Text style={styles.personnelName}>
                        {user.fullName}{' '}
                        <Text style={styles.personnelCode}>({user.employeeCode})</Text>
                      </Text>
                      <Text style={styles.personnelDept}>
                        {user.department || 'Nhân sự'} • {user.position || 'Cán bộ'}
                      </Text>
                    </View>
                    {isHR && (
                      <TouchableOpacity
                        onPress={() => handleRemoveUser(user.id || user._id || '')}
                        style={styles.removeUserBtn}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      >
                        <Trash2 size={16} color={COLORS.danger} />
                      </TouchableOpacity>
                    )}
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.emptyBox}>
                <AlertCircle size={20} color={COLORS.textMuted} />
                <Text style={styles.emptyBoxText}>
                  Chưa có nhân sự nào được phân công cho ca này.
                </Text>
              </View>
            )}
          </View>

          {/* Notes section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>3. Ghi chú ca trực</Text>
            {isHR ? (
              <TextInput
                placeholder="Nhập ghi chú hoặc yêu cầu đặc biệt cho ca trực này..."
                placeholderTextColor={COLORS.textMuted}
                value={notes}
                onChangeText={setNotes}
                multiline
                numberOfLines={3}
                style={styles.notesInput}
              />
            ) : (
              <Text style={styles.readOnlyText}>
                {notes ? notes : 'Không có ghi chú.'}
              </Text>
            )}
          </View>

          {/* HR Action: Delete schedule */}
          {isHR && schedule && (
            <TouchableOpacity
              onPress={() => setShowDeleteConfirm(true)}
              style={styles.deleteScheduleBtn}
            >
              <Trash2 size={16} color={COLORS.danger} />
              <Text style={styles.deleteScheduleText}>Xóa lịch trực ngày này</Text>
            </TouchableOpacity>
          )}
        </ScrollView>

        {/* Footer actions for HR */}
        {isHR ? (
          <View style={styles.footer}>
            <Button
              title="Lưu phân công ca trực"
              onPress={handleSave}
              loading={isSaving}
              style={{ width: '100%' }}
            />
          </View>
        ) : (
          <View style={styles.footer}>
            <Button
              title="Đóng"
              variant="outline"
              onPress={onClose}
              style={{ width: '100%' }}
            />
          </View>
        )}

        {/* Personnel Selector Modal */}
        <SelectPersonnelModal
          visible={isPersonnelModalOpen}
          users={allUsers}
          selectedUserIds={assignedUsers.map((u) => u.id || u._id || '')}
          requiredCount={required}
          onClose={() => setIsPersonnelModalOpen(false)}
          onConfirm={handlePersonnelSelect}
        />

        {/* Delete Confirmation */}
        <ConfirmDialog
          visible={showDeleteConfirm}
          title="Xóa lịch trực"
          message={`Bạn có chắc chắn muốn xóa lịch trực ngày ${formatDateVN(dateStr)}? Thao tác này không thể hoàn tác.`}
          confirmText="Xóa lịch"
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteConfirm(false)}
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
    fontSize: TYPOGRAPHY.fontSizes.lg,
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  closeBtn: {
    padding: SPACING.xs,
  },
  content: {
    padding: SPACING.lg,
  },
  assignedAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF3C7',
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: '#FDE68A',
    marginBottom: SPACING.md,
  },
  assignedAlertText: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    fontWeight: '600',
    color: '#92400E',
    flex: 1,
  },
  statusBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.lg,
  },
  statusBannerLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  statusBannerValue: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    fontWeight: '700',
  },
  section: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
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
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xl,
    paddingVertical: SPACING.sm,
  },
  counterBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  counterValueBox: {
    alignItems: 'center',
    minWidth: 80,
  },
  counterValue: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.primary,
  },
  counterUnit: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textSecondary,
  },
  readOnlyText: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
  bold: {
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  addPersonnelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: '#EFF6FF',
    borderRadius: RADIUS.sm,
  },
  addPersonnelText: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    fontWeight: '600',
    color: COLORS.primary,
  },
  personnelList: {
    gap: SPACING.sm,
  },
  personnelItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceSubtle,
    padding: SPACING.sm + 2,
    borderRadius: RADIUS.md,
  },
  avatarCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  personnelInfo: {
    flex: 1,
  },
  personnelName: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  personnelCode: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textSecondary,
  },
  personnelDept: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textSecondary,
  },
  removeUserBtn: {
    padding: SPACING.xs,
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.lg,
    gap: 6,
  },
  emptyBoxText: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },
  notesInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textPrimary,
    minHeight: 70,
    textAlignVertical: 'top',
  },
  deleteScheduleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: SPACING.md,
    marginTop: SPACING.xs,
  },
  deleteScheduleText: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    fontWeight: '600',
    color: COLORS.danger,
  },
  footer: {
    padding: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
});
