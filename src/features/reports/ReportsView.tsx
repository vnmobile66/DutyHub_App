import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import {
  FileText,
  Share2,
  Calendar,
  Users,
  CheckCircle,
  AlertTriangle,
  Clock,
} from 'lucide-react-native';
import {
  format,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfQuarter,
  endOfQuarter,
  startOfYear,
  endOfYear,
} from 'date-fns';
import { DutyReportSummary } from '@/types';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/feedback/EmptyState';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/theme';
import { formatDateVN, formatISODate } from '@/utils/dateUtils';
import { generateAndSharePdf } from '@/hooks/useReportsData';

export type ReportPeriod = 'WEEK' | 'MONTH' | 'QUARTER' | 'YEAR';

export interface ReportsViewProps {
  summary?: DutyReportSummary | null;
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onFilterChange: (startDate: string, endDate: string) => void;
  onRefresh?: () => void;
  refreshing?: boolean;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  summary,
  isLoading = false,
  isError = false,
  errorMessage,
  onFilterChange,
  onRefresh,
  refreshing = false,
}) => {
  const [period, setPeriod] = useState<ReportPeriod>('MONTH');
  const [isExporting, setIsExporting] = useState(false);

  const applyPeriod = (newPeriod: ReportPeriod) => {
    setPeriod(newPeriod);
    const now = new Date();
    let start = now;
    let end = now;

    if (newPeriod === 'WEEK') {
      start = startOfWeek(now, { weekStartsOn: 1 });
      end = endOfWeek(now, { weekStartsOn: 1 });
    } else if (newPeriod === 'MONTH') {
      start = startOfMonth(now);
      end = endOfMonth(now);
    } else if (newPeriod === 'QUARTER') {
      start = startOfQuarter(now);
      end = endOfQuarter(now);
    } else if (newPeriod === 'YEAR') {
      start = startOfYear(now);
      end = endOfYear(now);
    }

    onFilterChange(formatISODate(start), formatISODate(end));
  };

  const handleExportPdf = async () => {
    if (!summary) return;
    setIsExporting(true);
    try {
      await generateAndSharePdf(summary);
    } finally {
      setIsExporting(false);
    }
  };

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
      {/* Period Filter Buttons */}
      <View style={styles.periodRow}>
        {(['WEEK', 'MONTH', 'QUARTER', 'YEAR'] as ReportPeriod[]).map((p) => {
          const labelMap: Record<ReportPeriod, string> = {
            WEEK: 'Tuần này',
            MONTH: 'Tháng này',
            QUARTER: 'Quý này',
            YEAR: 'Năm nay',
          };
          const isActive = period === p;
          return (
            <TouchableOpacity
              key={p}
              onPress={() => applyPeriod(p)}
              style={[styles.periodBtn, isActive && styles.periodBtnActive]}
            >
              <Text style={[styles.periodText, isActive && styles.periodTextActive]}>
                {labelMap[p]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Date range label & PDF button */}
      <View style={styles.headerActionCard}>
        <View style={styles.dateRangeBox}>
          <Calendar size={18} color={COLORS.primary} />
          <Text style={styles.dateRangeText}>
            {summary
              ? `${formatDateVN(summary.startDate)} - ${formatDateVN(summary.endDate)}`
              : 'Đang tải thống kê...'}
          </Text>
        </View>

        <Button
          title="Xuất PDF A4"
          variant="primary"
          size="sm"
          icon={<Share2 size={16} color="#FFF" />}
          onPress={handleExportPdf}
          loading={isExporting}
          disabled={!summary || summary.totalDays === 0}
        />
      </View>

      {summary ? (
        <>
          {/* Key Metrics Grid */}
          <View style={styles.statsGrid}>
            <Card style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: '#EFF6FF' }]}>
                <Clock size={20} color={COLORS.secondary} />
              </View>
              <Text style={styles.statNumber}>{summary.totalDays}</Text>
              <Text style={styles.statLabel}>Tổng ngày ca trực</Text>
            </Card>

            <Card style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: COLORS.successLight }]}>
                <CheckCircle size={20} color={COLORS.success} />
              </View>
              <Text style={[styles.statNumber, { color: COLORS.success }]}>
                {summary.sufficientDays}
              </Text>
              <Text style={styles.statLabel}>Ngày đủ nhân sự</Text>
            </Card>

            <Card style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: COLORS.dangerLight }]}>
                <AlertTriangle size={20} color={COLORS.danger} />
              </View>
              <Text style={[styles.statNumber, { color: COLORS.danger }]}>
                {summary.understaffedDays}
              </Text>
              <Text style={styles.statLabel}>Ngày thiếu nhân sự</Text>
            </Card>

            <Card style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: COLORS.warningLight }]}>
                <Users size={20} color={COLORS.warning} />
              </View>
              <Text style={[styles.statNumber, { color: COLORS.warning }]}>
                {summary.overstaffedDays}
              </Text>
              <Text style={styles.statLabel}>Ngày vượt số lượng</Text>
            </Card>
          </View>

          {/* Personnel Duty Count Table */}
          <Card style={styles.tableCard}>
            <View style={styles.tableHeader}>
              <Text style={styles.tableTitle}>Thống kê số ca trực theo nhân sự</Text>
              <Text style={styles.tableSubtitle}>
                Tổng cộng: {summary.personnelStats.length} nhân sự
              </Text>
            </View>

            {summary.personnelStats.length > 0 ? (
              summary.personnelStats.map((item, idx) => (
                <View key={item.user.id || item.user._id || idx} style={styles.tableRow}>
                  <View style={styles.rankBadge}>
                    <Text style={styles.rankText}>{idx + 1}</Text>
                  </View>
                  <View style={styles.personnelDetail}>
                    <Text style={styles.userName}>{item.user.fullName}</Text>
                    <Text style={styles.userSub}>
                      {item.user.employeeCode} • {item.user.department || 'Nhân sự'}
                    </Text>
                  </View>
                  <View style={styles.dutyCountBadge}>
                    <Text style={styles.dutyCountNumber}>{item.dutyCount}</Text>
                    <Text style={styles.dutyCountLabel}>ca</Text>
                  </View>
                </View>
              ))
            ) : (
              <EmptyState
                title="Chưa có dữ liệu phân công"
                description="Không có ca trực nào được phân công trong giai đoạn này"
              />
            )}
          </Card>
        </>
      ) : isError ? (
        <EmptyState
          title="Không thể tải dữ liệu báo cáo"
          description={errorMessage || 'Đã xảy ra lỗi khi kết nối máy chủ.'}
          actionTitle={onRefresh ? 'Thử lại' : undefined}
          onAction={onRefresh}
        />
      ) : (
        <EmptyState
          title="Đang tải dữ liệu báo cáo"
          description="Vui lòng chờ trong giây lát..."
        />
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxxl,
  },
  periodRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: RADIUS.md,
    padding: 3,
    marginBottom: SPACING.md,
  },
  periodBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: RADIUS.sm,
  },
  periodBtnActive: {
    backgroundColor: COLORS.primary,
  },
  periodText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  periodTextActive: {
    color: '#FFF',
  },
  headerActionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  dateRangeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateRangeText: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  statCard: {
    width: '47.5%',
    padding: SPACING.md,
    alignItems: 'center',
    marginBottom: 0,
  },
  statIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 2,
  },
  tableCard: {
    padding: SPACING.lg,
  },
  tableHeader: {
    marginBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: SPACING.sm,
  },
  tableTitle: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  tableSubtitle: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceSubtle,
  },
  rankBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  rankText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  personnelDetail: {
    flex: 1,
  },
  userName: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  userSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  dutyCountBadge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    gap: 2,
  },
  dutyCountNumber: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primary,
  },
  dutyCountLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
  },
});
