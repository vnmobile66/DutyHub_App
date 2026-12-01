import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Phone, Mail, ChevronRight, Shield, ShieldCheck, Lock } from 'lucide-react-native';
import { User } from '@/types';
import { Badge } from '@/components/common/Badge';
import { Card } from '@/components/common/Card';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/theme';

export interface UserListItemProps {
  user: User;
  onPress: () => void;
}

export const UserListItem: React.FC<UserListItemProps> = ({ user, onPress }) => {
  const isLocked = user.status === 'LOCKED';
  const isInactive = user.status === 'INACTIVE';
  const isHR = user.role === 'HR';

  return (
    <Card
      onPress={onPress}
      style={[styles.card, (isLocked || isInactive) ? styles.cardLocked : undefined]}
    >
      <View style={styles.headerRow}>
        <View style={styles.nameRow}>
          <Text style={styles.fullName}>{user.fullName}</Text>
          <Text style={styles.empCode}>({user.employeeCode})</Text>
        </View>

        <View style={styles.badges}>
          <Badge
            label={isHR ? 'Quản trị (HR)' : 'Nhân sự (User)'}
            bg={isHR ? '#DBEAFE' : '#F1F5F9'}
            textColor={isHR ? COLORS.primary : COLORS.textSecondary}
            size="sm"
            icon={isHR ? <ShieldCheck size={12} color={COLORS.primary} /> : undefined}
          />
          {isLocked && (
            <Badge
              label="Đã khóa"
              bg={COLORS.dangerLight}
              textColor={COLORS.danger}
              size="sm"
              icon={<Lock size={12} color={COLORS.danger} />}
            />
          )}
          {isInactive && (
            <Badge
              label="Vô hiệu hóa"
              bg="#F1F5F9"
              textColor={COLORS.textSecondary}
              size="sm"
            />
          )}
        </View>
      </View>

      <Text style={styles.positionText}>
        {user.position || 'Cán bộ'} • {user.department || 'Đơn vị công tác'}
      </Text>

      <View style={styles.contactRow}>
        <View style={styles.contactItem}>
          <Phone size={13} color={COLORS.textSecondary} />
          <Text style={styles.contactText}>{user.phoneNumber || '-'}</Text>
        </View>
        <Text style={styles.divider}>•</Text>
        <View style={styles.contactItem}>
          <Mail size={13} color={COLORS.textSecondary} />
          <Text style={styles.contactText} numberOfLines={1}>
            {user.email || '-'}
          </Text>
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: SPACING.md + 2,
    marginBottom: SPACING.sm,
  },
  cardLocked: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  fullName: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.textPrimary,
  },
  empCode: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  badges: {
    flexDirection: 'row',
    gap: 4,
  },
  positionText: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 8,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  contactText: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  divider: {
    color: COLORS.textMuted,
    fontSize: 10,
  },
});
