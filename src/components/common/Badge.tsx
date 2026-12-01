import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { RADIUS, SPACING, TYPOGRAPHY } from '@/theme';

export interface BadgeProps {
  label: string;
  bg?: string;
  textColor?: string;
  border?: string;
  size?: 'sm' | 'md';
  icon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  bg = '#F1F5F9',
  textColor = '#475569',
  border,
  size = 'md',
  icon,
  style,
  textStyle,
}) => {
  const isSm = size === 'sm';

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: bg,
          borderColor: border || 'transparent',
          borderWidth: border ? 1 : 0,
          paddingVertical: isSm ? 2 : 4,
          paddingHorizontal: isSm ? SPACING.sm : SPACING.md,
        },
        style,
      ]}
    >
      {icon && <View style={styles.icon}>{icon}</View>}
      <Text
        style={[
          styles.text,
          {
            color: textColor,
            fontSize: isSm ? TYPOGRAPHY.fontSizes.xs : TYPOGRAPHY.fontSizes.sm,
          },
          textStyle,
        ]}
      >
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: RADIUS.full,
  },
  icon: {
    marginRight: 4,
  },
  text: {
    fontWeight: TYPOGRAPHY.fontWeights.medium,
  },
});
