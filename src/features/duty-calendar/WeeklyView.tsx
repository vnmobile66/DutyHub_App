import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { UserCheck, AlertCircle, Clock, ChevronRight, User as UserIcon } from 'lucide-react-native';
import { DutySchedule, User } from '@/types';
import { Badge } from '@/components/common/Badge';
import { Card } from '@/components/common/Card';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/theme';
import { formatDateVN, formatISODate, getDayOfWeekVN, isToday } from '@/utils/dateUtils';
import { computeDutyStatus, getDutyStatusColors, getDutyStatusLabel } from '@/utils/dutyStatusUtils';

export interface WeeklyViewProps {
  weekDays: Date[];
  schedulesMap: Record<string, DutySchedule>;
  onSelectDay: (dateStr: string, schedule?: DutySchedule) => void;
  refreshing?: boolean;
  onRefresh?: () => void;
  currentUser?: User | null;
}

export const WeeklyView: React.FC<WeeklyViewProps> = ({
  weekDays,
  schedulesMap,
  onSelectDay,
  refreshing = false,
  onRefresh,
  currentUser,
}) => {
  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
          />
        ) : undefined
      }
    >
      {weekDays.map((date) => {
        const dateStr = formatISODate(date);
        const schedule = schedulesMap[dateStr];
        const dayIsToday = isToday(date);
        const dayName = getDayOfWeekVN(date);
        const dateFormatted = formatDateVN(date, 'dd/MM');

        const required = schedule?.requiredPersonnel || 0;
        const assigned = schedule?.assignedUsers || [];
        const status = computeDutyStatus(required, assigned.length);
        const statusColors = getDutyStatusColors(status);
        const statusLabel = getDutyStatusLabel(status);

        // Check if current user is on duty this day
        const isUserAssigned =
          currentUser &&
          assigned.some(
            (u) =>
              (u.id && u.id === currentUser.id) ||
              (u._id && u._id === currentUser.id) ||
              u.employeeCode === currentUser.employeeCode
          );

        return (
          <Card
            key={dateStr}
            onPress={() => onSelectDay(dateStr, schedule)}
            style={[
              styles.dayCard,
              dayIsToday ? styles.todayCard : undefined,
              status === 'UNDERSTAFFED' ? styles.understaffedBorder : undefined,
            ]}
          >
            {/* Header row: Day name + Date + Status */}
            <View style={styles.cardHeader}>
              <View style={styles.dateInfo}>
                <View style={[styles.dayBadge, dayIsToday && styles.todayBadge]}>
                  <Text style={[styles.dayName, dayIsToday && styles.todayDayName]}>
                    {dayName}
                  </Text>
                  <Text style={[styles.dateNumber, dayIsToday && styles.todayDateNumber]}>
                    {dateFormatted}
                  </Text>
                </View>
                {dayIsToday && (
                  <View style={styles.todayPill}>
                    <Text style={styles.todayPillText}>Hôm nay</Text>
                  </View>
                )}
                {isUserAssigned && (
                  <View style={styles.myDutyPill}>
                    <Text style={styles.myDutyPillText}>Ca của bạn</Text>
                  </View>
                )}
              </View>

              <Badge
                label={statusLabel}
                bg={statusColors.badgeBg}
                textColor={statusColors.badgeText}
                border={statusColors.border}
                size="sm"
              />
            </View>

            {/* Quota Row: Required vs Assigned */}
            <View style={styles.quotaRow}>
              <View style={styles.quotaItem}>
                <Text style={styles.quotaLabel}>Yêu cầu:</Text>
                <Text style={styles.quotaValue}>{required} người</Text>
              </View>
              <Text style={styles.quotaDivider}>•</Text>
              <View style={styles.quotaItem}>
                <Text style={styles.quotaLabel}>Thực tế:</Text>
                <Text
                  style={[
                    styles.quotaValue,
                    { color: statusColors.text, fontWeight: '700' },
                  ]}
                >
                  {assigned.length} người
                </Text>
              </View>
              <View style={styles.spacer} />
              <ChevronRight size={16} color={COLORS.textMuted} />
            </View>

            {/* Assigned Personnel Chips */}
            <View style={styles.personnelContainer}>
              {assigned.length > 0 ? (
                <View style={styles.chipsWrap}>
                  {assigned.map((user, idx) => (
                    <View key={user.id || user._id || idx} style={styles.userChip}>
                      <UserIcon size={12} color={COLORS.primary} />
                      <Text style={styles.chipText} numberOfLines={1}>
                        {user.fullName}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : (
                <View style={styles.emptyPersonnel}>
                  <AlertCircle size={14} color={COLORS.textMuted} />
                  <Text style={styles.emptyText}>Chưa có nhân sự được phân công</Text>
                </View>
              )}
            </View>

            {/* Notes if any */}
            {schedule?.notes ? (
              <View style={styles.notesRow}>
                <Text style={styles.notesText} numberOfLines={1}>
                  Ghi chú: {schedule.notes}
                </Text>
              </View>
            ) : null}
          </Card>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxxl,
  },
  dayCard: {
    padding: SPACING.md + 2,
    marginBottom: SPACING.md,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  todayCard: {
    borderLeftColor: COLORS.secondary,
    backgroundColor: '#FAF5FF',
    borderColor: '#E9D5FF',
  },
  understaffedBorder: {
    borderLeftColor: COLORS.danger,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  dateInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  dayBadge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  todayBadge: {
    // Extra styling for today
  },
  dayName: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.textPrimary,
  },
  todayDayName: {
    color: COLORS.primaryDark,
  },
  dateNumber: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
    color: COLORS.textSecondary,
  },
  todayDateNumber: {
    color: COLORS.secondary,
    fontWeight: TYPOGRAPHY.fontWeights.bold,
  },
  todayPill: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  todayPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  myDutyPill: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  myDutyPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#B45309',
  },
  quotaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceSubtle,
    paddingVertical: 6,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.sm,
  },
  quotaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  quotaLabel: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textSecondary,
  },
  quotaValue: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.textPrimary,
  },
  quotaDivider: {
    marginHorizontal: 8,
    color: COLORS.textMuted,
    fontSize: 10,
  },
  spacer: {
    flex: 1,
  },
  personnelContainer: {
    marginTop: 2,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  userChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#EFF6FF',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  chipText: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
    color: COLORS.primary,
    maxWidth: 130,
  },
  emptyPersonnel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  emptyText: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },
  notesRow: {
    marginTop: SPACING.sm,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  notesText: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
  },
});
