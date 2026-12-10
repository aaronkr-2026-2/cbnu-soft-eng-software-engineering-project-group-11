import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useTheme, useThemedStyles } from '../../../constants/theme';
import { useTranslation } from '../../../i18n/useTranslation';
import type { RollLocation } from '../../rolls/types';
import { locationService, type PlaceSuggestion, type SearchArea } from '../services/locationService';
import { createLocationPickerStyles } from '../styles/location-picker.styles';

type Row = { key: string; title: string; subtitle?: string } & ({ suggestion: PlaceSuggestion } | { location: RollLocation });
const SUGGEST_DELAY = 250;

/**
 * Apple Maps suggestions while typing (places, landmarks, streets), each with its full address.
 * Without the native search, it falls back to address geocoding on submit.
 */
export function LocationSearch({ onSelect, near }: { onSelect: (location: RollLocation) => void; near?: () => SearchArea | undefined }) {
  const { t, language } = useTranslation();
  const colors = useTheme();
  const styles = useThemedStyles(createLocationPickerStyles);
  const [live] = useState(() => locationService.suggestionsAvailable());
  const [query, setQuery] = useState('');
  const [rows, setRows] = useState<Row[]>([]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'empty' | 'error'>('idle');
  const [resolving, setResolving] = useState<string | null>(null);
  const request = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { request.current++; if (timer.current) clearTimeout(timer.current); }, []);

  async function suggest(text: string, id: number) {
    try {
      const found = await locationService.suggest(text, near?.());
      if (id !== request.current) return;
      setRows(found.map(suggestion => ({ key: suggestion.id, title: suggestion.title, subtitle: suggestion.subtitle || undefined, suggestion })));
      setStatus(found.length ? 'idle' : 'empty');
    } catch { if (id === request.current) setStatus('error'); }
  }
  function change(value: string) {
    const id = ++request.current;
    setQuery(value); setResolving(null);
    if (timer.current) clearTimeout(timer.current);
    if (!live || value.trim().length < 2) { setRows([]); setStatus('idle'); return; }
    setStatus('loading');
    timer.current = setTimeout(() => { void suggest(value, id); }, SUGGEST_DELAY);
  }
  async function submit() {
    if (!query.trim()) return;
    if (live) {
      // Return picks the top suggestion once it has arrived.
      if (rows[0]) void pick(rows[0]);
      return;
    }
    Keyboard.dismiss();
    const id = ++request.current;
    setStatus('loading'); setRows([]);
    try {
      const found = await locationService.search(query, language);
      if (id !== request.current) return;
      setRows(found.map(location => ({ key: `${location.latitude},${location.longitude}`, title: location.name ?? query.trim(), subtitle: location.address, location })));
      setStatus(found.length ? 'idle' : 'empty');
    } catch { if (id === request.current) setStatus('error'); }
  }
  async function pick(row: Row) {
    if (resolving) return;
    if ('location' in row) { request.current++; setRows([]); onSelect(row.location); return; }
    const id = ++request.current;
    setResolving(row.key);
    try {
      const location = await locationService.resolveSuggestion(row.suggestion, language);
      if (id !== request.current) return;
      if (!location) { setResolving(null); setStatus('error'); return; }
      Keyboard.dismiss();
      setRows([]); setResolving(null); setStatus('idle'); setQuery(row.title);
      onSelect(location);
    } catch { if (id === request.current) { setResolving(null); setStatus('error'); } }
  }
  function clear() { change(''); }

  return <View>
    <View style={styles.searchField}>
      <SymbolView name="magnifyingglass" size={16} tintColor={colors.secondaryText} fallback={<Text style={styles.secondary}>⌕</Text>} />
      <TextInput accessibilityLabel={t('searchLocation')} placeholder={t('searchLocationHint')} placeholderTextColor={colors.placeholder}
        value={query} onChangeText={change} onSubmitEditing={() => { void submit(); }} returnKeyType="search" autoCorrect={false} style={styles.searchInput} />
      {status === 'loading' ? <ActivityIndicator size="small" color={colors.secondaryText} /> : null}
      {query ? <Pressable accessibilityRole="button" accessibilityLabel={t('clearSearch')} hitSlop={10} onPress={clear} style={styles.clearButton}>
        <SymbolView name="xmark.circle.fill" size={17} tintColor={colors.secondaryText} fallback={<Text style={styles.secondary}>✕</Text>} />
      </Pressable> : null}
      {!live ? <Pressable accessibilityRole="button" disabled={status === 'loading' || !query.trim()} style={styles.searchButton} onPress={() => { void submit(); }}>
        <Text style={styles.text}>{t('searchAction')}</Text>
      </Pressable> : null}
    </View>
    {status === 'empty' || status === 'error' ? <Text accessibilityLiveRegion="polite" style={[styles.secondary, styles.searchStatus]}>
      {t(status === 'empty' ? 'noLocations' : 'locationSearchUnavailable')}</Text> : null}
    {rows.length ? <ScrollView keyboardShouldPersistTaps="handled" style={styles.results}>
      {rows.map((row, index) => <Pressable key={row.key} accessibilityRole="button" accessibilityLabel={[row.title, row.subtitle].filter(Boolean).join(', ')}
        disabled={!!resolving} onPress={() => { void pick(row); }}
        style={({ pressed }) => [styles.result, index === rows.length - 1 && styles.lastResult, pressed && styles.pressed]}>
        <View style={styles.resultIcon}>
          <SymbolView name="mappin" size={14} tintColor={colors.text} fallback={<Text style={styles.secondary}>•</Text>} />
        </View>
        <View style={styles.resultText}>
          <Text numberOfLines={1} style={styles.resultTitle}>{row.title}</Text>
          {row.subtitle ? <Text numberOfLines={2} style={styles.secondary}>{row.subtitle}</Text> : null}
        </View>
        {resolving === row.key ? <ActivityIndicator size="small" color={colors.secondaryText} /> : null}
      </Pressable>)}
    </ScrollView> : null}
  </View>;
}
