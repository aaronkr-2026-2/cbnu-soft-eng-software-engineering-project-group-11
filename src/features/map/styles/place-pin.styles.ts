import { StyleSheet } from 'react-native';
import { type ThemeColors, typography } from '../../../constants/theme';

export const createPlacePinStyles = (colors: ThemeColors) => StyleSheet.create({
  pin: { alignItems: 'center', gap: 4, maxWidth: 140 },
  bubble: { alignItems: 'center', justifyContent: 'center', borderWidth: 3 },
  filled: { backgroundColor: colors.text, borderColor: colors.background },
  outline: { backgroundColor: colors.background, borderColor: colors.text, borderWidth: 2 },
  dimmed: { borderColor: colors.fieldBorder, borderWidth: 1.5 },
  count: { fontWeight: typography.weight.semibold, fontVariant: ['tabular-nums'] },
  filledCount: { color: colors.background },
  outlineCount: { color: colors.text },
  stack: { alignItems: 'flex-start', justifyContent: 'flex-end' },
  stackShadow: { position: 'absolute', top: 0, right: 0, backgroundColor: colors.background, borderWidth: 2, borderColor: colors.text },
  halo: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.border },
  label: {
    color: colors.text, backgroundColor: colors.background, opacity: 0.94, overflow: 'hidden',
    borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2,
    fontSize: typography.size.small, fontWeight: typography.weight.medium,
  },
  dimmedLabel: { color: colors.secondaryText },
});
