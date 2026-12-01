import React, { useState, useMemo } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Search, X, Check, UserCheck, Users } from 'lucide-react-native';
import { User } from '@/types';
import { Button } from '@/components/common/Button';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/theme';

export interface SelectPersonnelModalProps {
  visible: boolean;
  users: User[];
  selectedUserIds: string[];
  requiredCount?: number;
  onClose: () => void;
  onConfirm: (selectedIds: string[]) => void;
}

export const SelectPersonnelModal: React.FC<SelectPersonnelModalProps> = ({
  visible,
  users,
  selectedUserIds,
  requiredCount,
  onClose,
  onConfirm,
}) => {
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<string[]>(selectedUserIds);

  // Sync internal state when opened
  React.useEffect(() => {
    if (visible) {
      setSelected(selectedUserIds);
      setSearch('');
    }
  }, [visible, selectedUserIds]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.fullName.toLowerCase().includes(q) ||
        u.employeeCode.toLowerCase().includes(q) ||
        u.department?.toLowerCase().includes(q)
    );
  }, [users, search]);

  const toggleSelect = (userId: string) => {
    if (selected.includes(userId)) {
      setSelected(selected.filter((id) => id !== userId));
    } else {
      setSelected([...selected, userId]);
    }
  };

  const handleDone = () => {
    onConfirm(selected);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Phân công nhân sự trực</Text>
            <Text style={styles.subtitle}>
              Đã chọn: <Text style={styles.bold}>{selected.length}</Text>
              {requiredCount !== undefined ? ` / ${requiredCount} yêu cầu` : ''}
            </Text>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <X size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Search size={18} color={COLORS.textSecondary} style={styles.searchIcon} />
          <TextInput
            placeholder="Tìm theo tên, mã NV, phòng ban..."
            placeholderTextColor={COLORS.textMuted}
            value={search}
            onChangeText={setSearch}
            style={styles.searchInput}
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch('')}>
              <X size={16} color={COLORS.textSecondary} />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* User list */}
        <FlatList
          data={filteredUsers}
          keyExtractor={(item) => item.id || item._id || item.employeeCode}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            const userId = item.id || item._id || '';
            const isSelected = selected.includes(userId);

            return (
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => toggleSelect(userId)}
                style={[styles.userItem, isSelected && styles.userItemSelected]}
              >
                <View style={[styles.checkbox, isSelected && styles.checkboxActive]}>
                  {isSelected && <Check size={14} color="#FFF" />}
                </View>
                <View style={styles.userInfo}>
                  <View style={styles.nameRow}>
                    <Text style={styles.userName}>{item.fullName}</Text>
                    <Text style={styles.userCode}>({item.employeeCode})</Text>
                  </View>
                  <Text style={styles.userDept}>
                    {item.department || 'Chưa phân ban'} • {item.position || 'Nhân viên'}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Users size={36} color={COLORS.textMuted} />
              <Text style={styles.emptyText}>Không tìm thấy nhân sự phù hợp</Text>
            </View>
          }
        />

        {/* Footer */}
        <View style={styles.footer}>
          <Button
            title={`Xác nhận phân công (${selected.length})`}
            onPress={handleDone}
            style={styles.confirmBtn}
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
  title: {
    fontSize: TYPOGRAPHY.fontSizes.lg,
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  bold: {
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.primary,
  },
  closeBtn: {
    padding: SPACING.xs,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    height: 42,
  },
  searchIcon: {
    marginRight: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textPrimary,
  },
  listContent: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
  },
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  userItemSelected: {
    borderColor: COLORS.secondary,
    backgroundColor: '#EFF6FF',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: COLORS.borderDark,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  checkboxActive: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },
  userInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  userName: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.textPrimary,
  },
  userCode: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textSecondary,
  },
  userDept: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxxl,
    gap: SPACING.sm,
  },
  emptyText: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textSecondary,
  },
  footer: {
    padding: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  confirmBtn: {
    width: '100%',
  },
});
