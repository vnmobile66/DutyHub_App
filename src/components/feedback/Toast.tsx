import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react-native';
import { useToastStore, ToastType } from '@/stores/toastStore';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/theme';

export const ToastContainer = () => {
  const insets = useSafeAreaInsets();
  const { toasts, hide } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <View style={[styles.container, { top: insets.top + SPACING.sm }]}>
      {toasts.map((toast) => {
        let Icon = Info;
        let iconColor: string = COLORS.primary;
        let borderLeftColor: string = COLORS.primary;

        switch (toast.type) {
          case 'success':
            Icon = CheckCircle2;
            iconColor = COLORS.success;
            borderLeftColor = COLORS.success;
            break;
          case 'error':
            Icon = XCircle;
            iconColor = COLORS.danger;
            borderLeftColor = COLORS.danger;
            break;
          case 'warning':
            Icon = AlertTriangle;
            iconColor = COLORS.warning;
            borderLeftColor = COLORS.warning;
            break;
        }

        return (
          <View
            key={toast.id}
            style={[styles.toastCard, { borderLeftColor }]}
          >
            <Icon size={20} color={iconColor} style={styles.icon} />
            <View style={styles.content}>
              <Text style={styles.message}>{toast.message}</Text>
              {toast.description && (
                <Text style={styles.description}>{toast.description}</Text>
              )}
            </View>
            <TouchableOpacity
              onPress={() => hide(toast.id)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <X size={16} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: SPACING.lg,
    right: SPACING.lg,
    zIndex: 9999,
  },
  toastCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.sm,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  icon: {
    marginRight: SPACING.md,
  },
  content: {
    flex: 1,
  },
  message: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.textPrimary,
  },
  description: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});
