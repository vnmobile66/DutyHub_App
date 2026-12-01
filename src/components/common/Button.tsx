import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  View,
  StyleProp,
} from 'react-native';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/theme';

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: TextStyle;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  style,
  textStyle,
}) => {
  const sizeStyle: ViewStyle =
    size === 'sm'
      ? { paddingVertical: SPACING.xs + 2, paddingHorizontal: SPACING.md }
      : size === 'lg'
      ? { paddingVertical: SPACING.lg - 2, paddingHorizontal: SPACING.xxl }
      : { paddingVertical: SPACING.md, paddingHorizontal: SPACING.xl };

  const variantStyle: ViewStyle =
    variant === 'secondary'
      ? { backgroundColor: COLORS.secondary }
      : variant === 'danger'
      ? { backgroundColor: COLORS.danger }
      : variant === 'outline'
      ? { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: COLORS.primary }
      : variant === 'ghost'
      ? { backgroundColor: 'transparent' }
      : { backgroundColor: COLORS.primary };

  const getTextColor = (): string => {
    if (variant === 'outline') return COLORS.primary;
    if (variant === 'ghost') return COLORS.primary;
    return COLORS.textInverse;
  };

  const fontSize =
    size === 'sm'
      ? TYPOGRAPHY.fontSizes.sm
      : size === 'lg'
      ? TYPOGRAPHY.fontSizes.lg
      : TYPOGRAPHY.fontSizes.base;

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.base,
        sizeStyle,
        variantStyle,
        (disabled || loading) && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={getTextColor()}
          style={{ marginRight: SPACING.sm }}
        />
      ) : icon ? (
        <View style={{ marginRight: SPACING.sm }}>{icon}</View>
      ) : null}
      <Text
        style={[
          styles.text,
          { color: getTextColor(), fontSize },
          textStyle,
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.md,
  },
  disabled: {
    opacity: 0.55,
  },
  text: {
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    textAlign: 'center',
  },
});
