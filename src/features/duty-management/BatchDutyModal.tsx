import React, { useState } from 'react';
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
import { X, Calendar, Plus, Minus, Layers } from 'lucide-react-native';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/theme';
import { formatISODate } from '@/utils/dateUtils';

export interface BatchDutyModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    startDate: string;
    endDate: string;
    requiredPersonnel: number;
    notes?: string;
  }) => Promise<void>;
}

export const BatchDutyModal: React.FC<BatchDutyModalProps> = ({
  visible,
  onClose,
  onSubmit,
}) => {
  const insets = useSafeAreaInsets();
  const todayStr = formatISODate(new Date());

  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(todayStr);
  const [required, setRequired] = useState(2);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setError('');
    if (!startDate || !endDate) {
      setError('Vui lòng nhập ngày bắt đầu và kết thúc');
      return;
    }
    if (startDate > endDate) {
      setError('Ngày kết thúc phải sau hoặc bằng ngày bắt đầu');
      return;
    }
    setLoading(true);
    try {
      await onSubmit({
        startDate,
        endDate,
        requiredPersonnel: required,
        notes: notes.trim(),
      });
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Có lỗi xảy ra khi tạo lịch hàng loạt');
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
            <Layers size={20} color={COLORS.primary} />
            <Text style={styles.title}>Thiết lập lịch theo khoảng ngày</Text>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <X size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.tipText}>
            Hệ thống sẽ tự động tạo từng ca trực độc lập cho từng ngày trong khoảng thời gian đã chọn với số lượng nhân sự yêu cầu được thiết lập.
          </Text>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <Input
            label="Ngày bắt đầu (YYYY-MM-DD)"
            placeholder="2026-12-01"
            value={startDate}
            onChangeText={setStartDate}
            leftIcon={<Calendar size={18} color={COLORS.textSecondary} />}
          />

          <Input
            label="Ngày kết thúc (YYYY-MM-DD)"
            placeholder="2026-12-31"
            value={endDate}
            onChangeText={setEndDate}
            leftIcon={<Calendar size={18} color={COLORS.textSecondary} />}
          />

          <View style={styles.counterSection}>
            <Text style={styles.counterLabel}>Số lượng nhân sự yêu cầu mỗi ngày:</Text>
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
                <Text style={styles.counterUnit}>người / ca</Text>
              </View>
              <TouchableOpacity
                onPress={() => setRequired(required + 1)}
                style={styles.counterBtn}
              >
                <Plus size={18} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>
          </View>

          <Input
            label="Ghi chú chung (Tùy chọn)"
            placeholder="Ghi chú áp dụng cho các ca trực trong khoảng ngày này"
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
            style={{ minHeight: 70, textAlignVertical: 'top' }}
          />
        </ScrollView>

        <View style={styles.footer}>
          <Button
            title="Khởi tạo lịch trực hàng loạt"
            onPress={handleSubmit}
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
  tipText: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textSecondary,
    backgroundColor: '#EFF6FF',
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.secondary,
    marginBottom: SPACING.lg,
    lineHeight: 18,
  },
  errorText: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.danger,
    marginBottom: SPACING.sm,
  },
  counterSection: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  counterLabel: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xl,
    paddingVertical: SPACING.xs,
  },
  counterBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterValueBox: {
    alignItems: 'center',
    minWidth: 80,
  },
  counterValue: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.primary,
  },
  counterUnit: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textSecondary,
  },
  footer: {
    padding: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
});
