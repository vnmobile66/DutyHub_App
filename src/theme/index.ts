export const COLORS = {
  primary: '#1E3A8A', // Deep Navy Blue
  primaryDark: '#172554',
  primaryLight: '#3B82F6',
  secondary: '#2563EB', // Royal Blue
  secondaryLight: '#60A5FA',
  background: '#F8FAFC', // Slate 50
  surface: '#FFFFFF',
  surfaceSubtle: '#F1F5F9', // Slate 100
  
  // Status Colors
  success: '#16A34A', // Green 600 - Đủ nhân sự
  successLight: '#DCFCE7', // Green 100
  warning: '#F59E0B', // Amber 500 - Vượt số lượng
  warningLight: '#FEF3C7', // Amber 100
  danger: '#DC2626', // Red 600 - Thiếu nhân sự
  dangerLight: '#FEE2E2', // Red 100
  unassigned: '#64748B', // Slate 500 - Chưa phân công
  unassignedLight: '#F1F5F9', // Slate 100

  // Text Colors
  textPrimary: '#0F172A', // Slate 900
  textSecondary: '#64748B', // Slate 500
  textMuted: '#94A3B8', // Slate 400
  textInverse: '#FFFFFF',

  // Borders & Dividers
  border: '#E2E8F0', // Slate 200
  borderDark: '#CBD5E1', // Slate 300
  
  // Accents
  cardShadow: 'rgba(15, 23, 42, 0.08)',
  overlay: 'rgba(15, 23, 42, 0.5)',
} as const;

export const TYPOGRAPHY = {
  fontSizes: {
    xs: 11,
    sm: 13,
    base: 15,
    lg: 17,
    xl: 20,
    xxl: 24,
    title: 28,
  },
  fontWeights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const RADIUS = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 18,
  full: 9999,
};
