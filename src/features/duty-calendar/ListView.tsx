import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { ChevronRight, Calendar as CalIcon } from 'lucide-react-native';
import { DutySchedule, User } from '@/types';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { EmptyState } from '@/components/feedback/EmptyState';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/theme';
import { formatDateVN, getDayOfWeekVN } from '@/utils/dateUtils';
import { computeDutyStatus, getDutyStatusColors, getDutyStatusLabel } from '@/utils/dutyStatusUtils';

export interface ListViewProps {
  schedules: DutySchedule[];
  onSelectDay: (dateStr: string, schedule?: DutySchedule) => void;
  refreshing?: boolean;
  onRefresh?: () => void;
  currentUser?: User | null;
}

export const ListView: React.FC<ListViewProps> = ({
  schedules,
  onSelectDay,
  refreshing = false,
  onRefresh,
}) => {
  // Sort schedules ascending by date
  const sortedSchedules = [...schedules].sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  return (
    <FlatList
      data={sortedSchedules}
      keyExtractor={(item) => item.id || item._id || item.date}
      contentContainerStyle={styles.listContent}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
          />
        ) : undefined
      }
      renderItem={({ item }) => {
        const required = item.requiredPersonnel;
        const assigned = item.assignedUsers || [];
        const status = computeDutyStatus(required, assigned.length);
        const statusColors = getDutyStatusColors(status);
        const statusLabel = getDutyStatusLabel(status);

        return (
          <Card
            onPress={() => onSelectDay(item.date, item)}
            style={styles.card}
          >
            <View style={styles.headerRow}>
              <View>
                <Text style={styles.dateTitle}>
                  {getDayOfWeekVN(item.date)}, {formatDateVN(item.date)}
                </Text>
                <Text style={styles.quotaText}>
                  Yêu cầu: <Text style={styles.bold}>{required}</Text> | Đã phân công:{' '}
                  <Text style={[styles.bold, { color: statusColors.text }]}>
                    {assigned.length}
                  </Text>
                </Text>
              </View>
              <Badge
                label={statusLabel}
                bg={statusColors.badgeBg}
                textColor={statusColors.badgeText}
                border={statusColors.border}
                size="sm"
              />
            </View>

            {/* Personnel names */}
            <View style={styles.personnelList}>
              <Text style={styles.personnelLabel}>Nhân sự trực:</Text>
              <Text style={styles.personnelNames} numberOfLines={2}>
                {assigned.length > 0
                  ? assigned.map((u) => u.fullName).join(', ')
                  : 'Chưa phân công nhân sự'}
              </Text>
            </View>

            {item.notes ? (
              <Text style={styles.notesText} numberOfLines={1}>
                Ghi chú: {item.notes}
              </Text>
            ) : null}
          </Card>
        );
      }}
      ListEmptyComponent={
        <EmptyState
          title="Không có ca trực nào"
          description="Chưa có ca trực nào được tạo trong giai đoạn đã chọn."
        />
      }
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxxl,
  },
  card: {
    padding: SPACING.md + 2,
    marginBottom: SPACING.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  dateTitle: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.textPrimary,
  },
  quotaText: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  bold: {
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  personnelList: {
    backgroundColor: COLORS.surfaceSubtle,
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
    marginTop: 4,
  },
  personnelLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  personnelNames: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  notesText: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
    marginTop: SPACING.xs + 2,
  },
});
