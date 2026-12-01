import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import {
  Users,
  CalendarCheck,
  AlertTriangle,
  CheckCircle,
  ArrowRight,
  PlusCircle,
  FileBarChart,
  CalendarDays,
  User as UserIcon,
  Shield,
} from 'lucide-react-native';
import { useAuthStore } from '@/stores/authStore';
import { useUsers } from '@/hooks/useUserData';
import { useDutySchedules } from '@/hooks/useDutyData';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/theme';
import {
  formatDateVN,
  formatISODate,
  getDayOfWeekVN,
  getMonthDates,
} from '@/utils/dateUtils';
import { computeDutyStatus, getDutyStatusColors, getDutyStatusLabel } from '@/utils/dutyStatusUtils';

export default function HRDashboardScreen() {
  const user = useAuthStore((state) => state.user);

  const now = new Date();
  const todayStr = formatISODate(now);
  const monthDays = getMonthDates(now);
  const monthStartStr = formatISODate(monthDays[0]);
  const monthEndStr = formatISODate(monthDays[monthDays.length - 1]);

  // Data fetching
  const {
    data: usersData,
    refetch: refetchUsers,
    isError: isUsersError,
    error: usersError,
  } = useUsers({ limit: 100 });
  const {
    data: monthSchedules = [],
    refetch: refetchSchedules,
    isFetching,
    isError: isSchedulesError,
    error: schedulesError,
  } = useDutySchedules({
    startDate: monthStartStr,
    endDate: monthEndStr,
  });

  const totalUsers = usersData?.total || usersData?.users.length || 0;

  // Compute metrics for current month
  let sufficientDays = 0;
  let understaffedDays = 0;
  let overstaffedDays = 0;

  monthSchedules.forEach((sch) => {
    const status = computeDutyStatus(
      sch.requiredPersonnel,
      sch.assignedUsers.length
    );
    if (status === 'SUFFICIENT') sufficientDays++;
    else if (status === 'UNDERSTAFFED') understaffedDays++;
    else if (status === 'OVERSTAFFED') overstaffedDays++;
  });

  // Today's schedule
  const todaySchedule = monthSchedules.find((s) => s.date === todayStr);
  const todayStatus = computeDutyStatus(
    todaySchedule?.requiredPersonnel || 0,
    todaySchedule?.assignedUsers.length || 0
  );
  const todayColors = getDutyStatusColors(todayStatus);

  const handleRefresh = () => {
    refetchUsers();
    refetchSchedules();
  };

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Tổng quan quản trị"
        subtitle={`Chào mừng ${user?.fullName || 'HR Manager'}`}
        rightAction={
          <View style={styles.adminBadge}>
            <Shield size={14} color={COLORS.primary} />
            <Text style={styles.adminBadgeText}>HR</Text>
          </View>
        }
      />

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isFetching}
            onRefresh={handleRefresh}
            colors={[COLORS.primary]}
          />
        }
      >
        {(isUsersError || isSchedulesError) && (
          <TouchableOpacity onPress={handleRefresh} style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>
              {((usersError || schedulesError) as Error)?.message || 'Không thể tải dữ liệu từ máy chủ.'} (Nhấn để thử lại)
            </Text>
          </TouchableOpacity>
        )}

        {/* Quick Summary Grid */}
        <View style={styles.metricsGrid}>
          <Card style={styles.metricCard}>
            <View style={[styles.metricIconBox, { backgroundColor: '#EFF6FF' }]}>
              <Users size={20} color={COLORS.secondary} />
            </View>
            <Text style={styles.metricNumber}>{totalUsers}</Text>
            <Text style={styles.metricLabel}>Tổng nhân sự</Text>
          </Card>

          <Card style={styles.metricCard}>
            <View style={[styles.metricIconBox, { backgroundColor: '#F0FDF4' }]}>
              <CalendarCheck size={20} color={COLORS.success} />
            </View>
            <Text style={styles.metricNumber}>{monthSchedules.length}</Text>
            <Text style={styles.metricLabel}>Ca trực tháng này</Text>
          </Card>

          <Card style={styles.metricCard}>
            <View style={[styles.metricIconBox, { backgroundColor: COLORS.successLight }]}>
              <CheckCircle size={20} color={COLORS.success} />
            </View>
            <Text style={[styles.metricNumber, { color: COLORS.success }]}>
              {sufficientDays}
            </Text>
            <Text style={styles.metricLabel}>Ngày đủ nhân sự</Text>
          </Card>

          <Card style={styles.metricCard}>
            <View style={[styles.metricIconBox, { backgroundColor: COLORS.dangerLight }]}>
              <AlertTriangle size={20} color={COLORS.danger} />
            </View>
            <Text style={[styles.metricNumber, { color: COLORS.danger }]}>
              {understaffedDays}
            </Text>
            <Text style={styles.metricLabel}>Ngày thiếu người</Text>
          </Card>
        </View>

        {/* Today's Duty Box */}
        <Card style={styles.todayCard}>
          <View style={styles.todayHeader}>
            <View>
              <Text style={styles.todayTitle}>Ca trực hôm nay</Text>
              <Text style={styles.todayDateText}>
                {getDayOfWeekVN(now)}, {formatDateVN(now)}
              </Text>
            </View>
            <Badge
              label={getDutyStatusLabel(todayStatus)}
              bg={todayColors.badgeBg}
              textColor={todayColors.badgeText}
              border={todayColors.border}
            />
          </View>

          <View style={styles.todayQuotaRow}>
            <Text style={styles.todayQuotaText}>
              Yêu cầu: <Text style={styles.bold}>{todaySchedule?.requiredPersonnel || 0} người</Text> | Thực tế:{' '}
              <Text style={[styles.bold, { color: todayColors.text }]}>
                {todaySchedule?.assignedUsers.length || 0} người
              </Text>
            </Text>
          </View>

          {todaySchedule && todaySchedule.assignedUsers.length > 0 ? (
            <View style={styles.todayUsers}>
              {todaySchedule.assignedUsers.map((u, idx) => (
                <View key={u.id || u._id || idx} style={styles.userRow}>
                  <UserIcon size={14} color={COLORS.primary} />
                  <Text style={styles.userNameText}>
                    {u.fullName} ({u.employeeCode}) - {u.department || 'Nhân sự'}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.todayEmpty}>
              <Text style={styles.todayEmptyText}>
                {todaySchedule
                  ? 'Chưa phân công nhân sự nào cho ca hôm nay!'
                  : 'Hôm nay chưa được khởi tạo lịch trực.'}
              </Text>
            </View>
          )}

          <Button
            title="Quản lý lịch trực hôm nay"
            size="sm"
            onPress={() => router.push('/(hr)/calendar')}
            style={{ marginTop: SPACING.md }}
          />
        </Card>

        {/* Quick Shortcuts */}
        <Text style={styles.sectionHeading}>Lối tắt quản trị</Text>
        <View style={styles.shortcutsRow}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push('/(hr)/calendar')}
            style={styles.shortcutCard}
          >
            <View style={[styles.shortcutIcon, { backgroundColor: '#DBEAFE' }]}>
              <CalendarDays size={22} color={COLORS.primary} />
            </View>
            <Text style={styles.shortcutTitle}>Lịch trực</Text>
            <Text style={styles.shortcutDesc}>Xem & phân công</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push('/(hr)/users')}
            style={styles.shortcutCard}
          >
            <View style={[styles.shortcutIcon, { backgroundColor: '#DCFCE7' }]}>
              <Users size={22} color={COLORS.success} />
            </View>
            <Text style={styles.shortcutTitle}>Nhân sự</Text>
            <Text style={styles.shortcutDesc}>Tạo & quản lý NV</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push('/(hr)/reports')}
            style={styles.shortcutCard}
          >
            <View style={[styles.shortcutIcon, { backgroundColor: '#FEF3C7' }]}>
              <FileBarChart size={22} color={COLORS.warning} />
            </View>
            <Text style={styles.shortcutTitle}>Báo cáo</Text>
            <Text style={styles.shortcutDesc}>Thống kê & PDF</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  adminBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  adminBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  content: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxxl,
  },
  errorBanner: {
    backgroundColor: COLORS.dangerLight,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: '#FECACA',
    marginBottom: SPACING.md,
  },
  errorBannerText: {
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  metricCard: {
    width: '47.5%',
    padding: SPACING.md,
    alignItems: 'center',
    marginBottom: 0,
  },
  metricIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  metricNumber: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  metricLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 2,
  },
  todayCard: {
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  todayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  todayTitle: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  todayDateText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  todayQuotaRow: {
    backgroundColor: COLORS.surfaceSubtle,
    paddingVertical: 6,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.sm,
    marginBottom: SPACING.sm,
  },
  todayQuotaText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  bold: {
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  todayUsers: {
    gap: 6,
    marginTop: 4,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  userNameText: {
    fontSize: 12,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  todayEmpty: {
    paddingVertical: SPACING.sm,
  },
  todayEmptyText: {
    fontSize: 12,
    color: COLORS.danger,
    fontStyle: 'italic',
  },
  sectionHeading: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  shortcutsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  shortcutCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  shortcutIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  shortcutTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  shortcutDesc: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 2,
    textAlign: 'center',
  },
});
