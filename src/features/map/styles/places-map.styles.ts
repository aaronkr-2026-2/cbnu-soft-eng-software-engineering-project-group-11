import { StyleSheet } from 'react-native';
import { type ThemeColors, spacing, typography } from '../../../constants/theme';

export const createPlacesMapStyles = (colors: ThemeColors) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  map: StyleSheet.absoluteFill,
  pressed: { opacity: 0.7 },
  secondary: { color: colors.secondaryText, fontSize: 13 },

  empty: { paddingHorizontal: spacing.screen },
  emptyBack: { marginBottom: spacing.xl },

  header: {
    position: 'absolute', top: 0, left: 0, right: 0, gap: 14,
    paddingHorizontal: spacing.screen, paddingBottom: 14,
    backgroundColor: colors.background, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerText: { flex: 1, gap: 2 },
  title: { color: colors.text, fontSize: 22, fontWeight: typography.weight.semibold, letterSpacing: -0.3 },
  subtitle: { color: colors.secondaryText, fontSize: 13 },
  chips: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 1 },

  floatingHeader: {
    position: 'absolute', top: 0, left: 0, right: 0, paddingHorizontal: 16, paddingBottom: 8,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  pill: {
    minHeight: 44, paddingHorizontal: 16, borderRadius: 22, justifyContent: 'center',
    backgroundColor: colors.background, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border,
  },
  pillText: { color: colors.text, fontSize: 14, fontWeight: typography.weight.medium },

  fitButton: {
    position: 'absolute', right: 16, width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.background, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border,
  },
  fitGlyph: { color: colors.text, fontSize: 20 },

  sheet: {
    position: 'absolute', left: 0, right: 0, bottom: 0, overflow: 'hidden',
    backgroundColor: colors.background, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 16, shadowOffset: { width: 0, height: -4 },
  },
  handleArea: { paddingHorizontal: spacing.screen, paddingBottom: 6 },
  handleHit: { alignSelf: 'center', paddingVertical: 8, paddingHorizontal: 24 },
  handle: { width: 36, height: 5, borderRadius: 3, backgroundColor: colors.border },
  rankHeader: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 6 },
  sheetTitle: { color: colors.text, fontSize: 17, fontWeight: typography.weight.semibold },

  rankList: { paddingHorizontal: spacing.screen },
  rankRow: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  rankDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  rankIndex: { width: 22, color: colors.secondaryText, fontSize: 13, fontVariant: ['tabular-nums'] },
  rankBody: { flex: 1, gap: 7 },
  rankLine: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  rankName: { flex: 1, color: colors.text, fontSize: 15, fontWeight: typography.weight.medium },
  rankCount: { color: colors.text, fontSize: 15, fontWeight: typography.weight.medium },
  bar: { height: 4, borderRadius: 2, backgroundColor: colors.surface },
  barFill: { height: 4, borderRadius: 2, backgroundColor: colors.text },

  placeHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginTop: 4 },
  placeHeaderText: { flex: 1, gap: 2 },
  placeTitle: { color: colors.text, fontSize: 28, fontWeight: typography.weight.semibold, letterSpacing: -0.5 },
  close: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  closeGlyph: { color: colors.text, fontSize: 13 },
  sheetContent: { paddingHorizontal: spacing.screen, paddingTop: 10, gap: 12 },
  tiles: { flexDirection: 'row', gap: 8 },
  tile: { flex: 1, minHeight: 68, backgroundColor: colors.surface, borderRadius: 14, padding: 12, gap: 2, justifyContent: 'center' },
  wideTile: { flex: 1.6 },
  tileValue: { color: colors.text, fontSize: 22, fontWeight: typography.weight.semibold, fontVariant: ['tabular-nums'] },
  tileFilm: { color: colors.text, fontSize: 15, fontWeight: typography.weight.semibold, lineHeight: 26 },
  tileLabel: { color: colors.secondaryText, fontSize: 12 },
});
