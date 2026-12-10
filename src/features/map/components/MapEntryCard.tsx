import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useRouter } from 'expo-router';
import { type ThemeColors, typography, useColorMode, useThemedStyles } from '../../../constants/theme';
import { useTranslation } from '../../../i18n/useTranslation';
import { useRollPlaces } from '../hooks/useRollPlaces';
import { regionFor } from '../utils/rollPlaces';

/** Home's way into the map: a still mini map of every place with a short summary. */
export function MapEntryCard() {
  const styles = useThemedStyles(createStyles);
  const colorMode = useColorMode();
  const { t, language } = useTranslation();
  const router = useRouter();
  const { places, spots, countries } = useRollPlaces(language);
  const region = useMemo(() => {
    const base = regionFor(spots, 0.5);
    return base && { ...base, latitudeDelta: base.latitudeDelta * 1.15, longitudeDelta: base.longitudeDelta * 1.15 };
  }, [spots]);
  if (!places.length || !region) return null;
  const top = places[0];
  const summary = [
    t(places.length === 1 ? 'mapPlaceCountOne' : 'mapPlaceCountOther', { count: places.length }),
    ...(countries.length ? [t(countries.length === 1 ? 'mapCountryCountOne' : 'mapCountryCountOther', { count: countries.length })] : []),
  ].join(' · ');
  const most = t('mapMostShot', { place: top.title, rolls: t(top.rolls.length === 1 ? 'rollCountOne' : 'rollCountOther', { count: top.rolls.length }) });

  return <Pressable accessibilityRole="button" accessibilityLabel={`${t('mapTitle')}, ${summary}. ${t('mapOpen')}`}
    onPress={() => router.push('/map')} style={({ pressed }) => [styles.card, pressed && { opacity: 0.8 }]}>
    {/* A still preview: every gesture belongs to the card, the full map opens on tap. */}
    <View pointerEvents="none" style={styles.mapBox}>
      <MapView style={StyleSheet.absoluteFill} region={region} mapType="mutedStandard" userInterfaceStyle={colorMode}
        scrollEnabled={false} zoomEnabled={false} rotateEnabled={false} pitchEnabled={false}
        showsPointsOfInterests={false} showsBuildings={false} toolbarEnabled={false} showsCompass={false}>
        {spots.map(spot => {
          const size = Math.min(16, 7 + spot.rolls.length * 1.5);
          return <Marker key={spot.key} coordinate={spot} tracksViewChanges={false}>
            <View style={[styles.dot, { width: size, height: size, borderRadius: size / 2 }]} />
          </Marker>;
        })}
      </MapView>
    </View>
    <View style={styles.body}>
      <View style={styles.text}>
        <Text style={styles.title}>{t('mapTitle')}</Text>
        <Text style={styles.secondary}>{summary}</Text>
        <Text numberOfLines={2} style={styles.secondary}>{most}</Text>
      </View>
      <Text style={styles.action}>{t('mapOpen')} ›</Text>
    </View>
  </Pressable>;
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  card: { flexDirection: 'row', height: 156, marginTop: 24, borderRadius: 22, overflow: 'hidden', backgroundColor: colors.surface },
  mapBox: { width: 130, backgroundColor: colors.border },
  dot: { backgroundColor: colors.text, borderWidth: 2, borderColor: colors.background },
  body: { flex: 1, padding: 18, justifyContent: 'space-between' },
  text: { gap: 4 },
  title: { color: colors.text, fontSize: 18, fontWeight: typography.weight.semibold },
  secondary: { color: colors.secondaryText, fontSize: 14, lineHeight: 20 },
  action: { color: colors.text, fontSize: 15, fontWeight: typography.weight.medium },
});
