import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Search, UserPlus, X, Users as UsersIcon, Shield, Filter } from 'lucide-react-native';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { UserListItem } from '@/features/user-management/UserListItem';
import { CreateUserModal } from '@/features/user-management/CreateUserModal';
import { UserDetailModal } from '@/features/user-management/UserDetailModal';
import { EmptyState } from '@/components/feedback/EmptyState';
import {
  useUsers,
  useCreateUser,
  useUpdateUser,
  useToggleLockUser,
  useResetPassword,
  useDeleteUser,
} from '@/hooks/useUserData';
import { User, UserRole, UserStatus } from '@/types';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/theme';

export default function HRUsersScreen() {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'HR' | 'USER'>('ALL');

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // Queries & Mutations
  const { data, refetch, isFetching, isError, error } = useUsers({ limit: 100 });
  const users = useMemo(() => data?.users || [], [data?.users]);

  const activeSelectedUser = useMemo(() => {
    if (!selectedUser) return null;
    const targetId = selectedUser.id || selectedUser._id;
    return users.find((u) => (u.id || u._id) === targetId) || selectedUser;
  }, [users, selectedUser]);

  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser();
  const toggleLockMutation = useToggleLockUser();
  const resetPassMutation = useResetPassword();
  const deleteMutation = useDeleteUser();

  // Filter users by search and role
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchRole = roleFilter === 'ALL' || u.role === roleFilter;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        u.fullName.toLowerCase().includes(q) ||
        u.employeeCode.toLowerCase().includes(q) ||
        u.department?.toLowerCase().includes(q) ||
        u.phoneNumber?.includes(q);
      return matchRole && matchSearch;
    });
  }, [users, search, roleFilter]);

  const handleOpenDetail = (user: User) => {
    setSelectedUser(user);
    setIsDetailOpen(true);
  };

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Quản lý nhân sự"
        subtitle={`Tổng số ${users.length} tài khoản`}
        rightAction={
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setIsCreateOpen(true)}
            style={styles.addBtn}
          >
            <UserPlus size={16} color="#FFF" />
            <Text style={styles.addBtnText}>Thêm NV</Text>
          </TouchableOpacity>
        }
      />

      {/* Search Bar */}
      <View style={styles.searchBar}>
        <Search size={18} color={COLORS.textSecondary} style={{ marginRight: SPACING.sm }} />
        <TextInput
          placeholder="Tìm kiếm nhân viên (Tên, mã NV, phòng ban)..."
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

      {/* Role Filter Chips */}
      <View style={styles.filterRow}>
        {(['ALL', 'USER', 'HR'] as const).map((r) => {
          const labelMap = {
            ALL: 'Tất cả',
            USER: 'Nhân sự (User)',
            HR: 'Quản trị (HR)',
          };
          const isActive = roleFilter === r;
          return (
            <TouchableOpacity
              key={r}
              onPress={() => setRoleFilter(r)}
              style={[styles.filterChip, isActive && styles.filterChipActive]}
            >
              <Text style={[styles.filterText, isActive && styles.filterTextActive]}>
                {labelMap[r]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Users List */}
      <FlatList
        data={filteredUsers}
        keyExtractor={(item) => item.id || item._id || item.employeeCode}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={isFetching}
            onRefresh={() => {
              refetch();
            }}
            colors={[COLORS.primary]}
          />
        }
        renderItem={({ item }) => (
          <UserListItem user={item} onPress={() => handleOpenDetail(item)} />
        )}
        ListEmptyComponent={
          isError ? (
            <EmptyState
              title="Không thể tải danh sách nhân sự"
              description={(error as Error)?.message || 'Đã xảy ra lỗi khi kết nối máy chủ.'}
              actionTitle="Thử lại"
              onAction={() => refetch()}
            />
          ) : (
            <EmptyState
              title="Không tìm thấy nhân sự"
              description="Không có nhân sự nào khớp với điều kiện tìm kiếm."
            />
          )
        }
      />

      {/* Create User Modal */}
      <CreateUserModal
        visible={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={async (payload) => {
          await createMutation.mutateAsync(payload);
          refetch();
        }}
      />

      {/* User Detail & Edit Modal */}
      <UserDetailModal
        visible={isDetailOpen}
        user={activeSelectedUser}
        onClose={() => setIsDetailOpen(false)}
        onUpdate={async (id, payload) => {
          await updateMutation.mutateAsync({ id, payload });
          refetch();
        }}
        onToggleLock={async (id, lock) => {
          await toggleLockMutation.mutateAsync({ id, lock });
          refetch();
        }}
        onResetPassword={async (id) => {
          await resetPassMutation.mutateAsync({ id });
        }}
        onDelete={async (id) => {
          await deleteMutation.mutateAsync(id);
          refetch();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: RADIUS.md,
  },
  addBtnText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textPrimary,
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
  },
  filterChip: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  filterTextActive: {
    color: '#FFF',
  },
  listContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xxxl,
  },
});
