import { useCallback, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { BackButton } from '../../../components/ui/BackButton';
import { EmptyState } from '../../../components/ui/EmptyState';
import { FilterChip } from '../../../components/ui/FilterChip';
import { useColorMode, useTheme, useThemedStyles } from '../../../constants/theme';
import { useTranslation } from '../../../i18n/useTranslation';
import { RollCard } from '../../rolls/components/RollCard';
import { formatRollMonth } from '../../rolls/utils/rollMonth';
import { useRollPlaces } from '../hooks/useRollPlaces';
import { createPlacesMapStyles } from '../styles/places-map.styles';
import { clusterPlaces, inTab, regionFor, type Coordinate, type MapRegion, type PlaceTab, type RollPlace } from '../utils/rollPlaces';
import { PlacePin } from './PlacePin';

const SIDE_PADDING = 48;
/** Moves the pin's bubble, not the whole pin with its label, onto the coordinate. */
const PIN_CENTER_OFFSET = { x: 0, y: 12 };

/** Every place the user has shot, sized by roll count, with a sheet ranking them or showing one place's rolls. */
export function PlacesMapScreen() {
  const styles = useThemedStyles(createPlacesMapStyles);
  const colors = useTheme();
  const colorMode = useColorMode();
  const { t, language } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();
  const { places: allPlaces, spots: allSpots, countries, tabs, rollCount } = useRollPlaces(language);
  const map = useRef<MapView>(null);
  const [region, setRegion] = useState<MapRegion | undefined>(() => regionFor(allSpots));
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [chosenTab, setTab] = useState<Pick<PlaceTab, 'kind' | 'name'> | null>(null);
  // A tab that no longer exists (tabs switched from provinces to countries, or its rolls were moved) shows everything.
  const tab = chosenTab && tabs.some(item => item.kind === chosenTab.kind && item.name === chosenTab.name) ? chosenTab : null;
  const places = useMemo(() => tab ? allPlaces.filter(place => inTab(place, tab)) : allPlaces, [allPlaces, tab]);
  /** Pins sit on each exact spot; the list and tabs group spots by province. */
  const spots = useMemo(() => tab ? allSpots.filter(spot => inTab(spot, tab)) : allSpots, [allSpots, tab]);
  const [headerHeight, setHeaderHeight] = useState(insets.top + 120);
  const selected = places.find(place => place.key === selectedKey) ?? spots.find(spot => spot.key === selectedKey);
  const selectedSpot = !!selected && selected.key.startsWith('spot:');
  const clusters = useMemo(() => region ? clusterPlaces(spots, region) : [], [spots, region]);
  const maxRolls = places[0]?.rolls.length ?? 1;

  const collapsedHeight = 232 + insets.bottom;
  const expandedHeight = Math.max(collapsedHeight, Math.round(screenHeight * 0.6));
  const [sheetHeight] = useState(() => new Animated.Value(collapsedHeight));
  const [sheetOpen, setSheetOpen] = useState(false);
  const snapSheet = useCallback((open: boolean) => {
    setSheetOpen(open);
    Animated.spring(sheetHeight, { toValue: open ? expandedHeight : collapsedHeight, useNativeDriver: false, bounciness: 0, speed: 16 }).start();
  }, [sheetHeight, collapsedHeight, expandedHeight]);
  const pan = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_event, gesture) => Math.abs(gesture.dy) > 6,
    onPanResponderMove: (_event, gesture) => {
      const start = sheetOpen ? expandedHeight : collapsedHeight;
      sheetHeight.setValue(Math.min(expandedHeight + 24, Math.max(collapsedHeight - 40, start - gesture.dy)));
    },
    onPanResponderRelease: (_event, gesture) => {
      const start = sheetOpen ? expandedHeight : collapsedHeight;
      snapSheet(gesture.vy < -0.3 || (gesture.vy <= 0.3 && start - gesture.dy > (collapsedHeight + expandedHeight) / 2));
    },
  }), [sheetHeight, snapSheet, sheetOpen, collapsedHeight, expandedHeight]);

  /** Centres a point in the map area left between the header and the sheet. */
  const focus = useCallback((point: Coordinate, sheet: number, delta = 0.25) => {
    const visibleCenter = (headerHeight + screenHeight - sheet) / 2;
    const shift = ((screenHeight / 2 - visibleCenter) / screenHeight) * delta;
    map.current?.animateToRegion({ latitude: point.latitude - shift, longitude: point.longitude, latitudeDelta: delta, longitudeDelta: delta }, 400);
  }, [headerHeight, screenHeight]);
  const fit = useCallback((list: readonly RollPlace[], animated = true, sheet = collapsedHeight) => {
    if (!list.length) return;
    if (list.length === 1) { focus(list[0], sheet, 0.2); return; }
    map.current?.fitToCoordinates(list.map(({ latitude, longitude }) => ({ latitude, longitude })), {
      edgePadding: { top: headerHeight + 36, bottom: sheet + 36, left: SIDE_PADDING, right: SIDE_PADDING }, animated,
    });
  }, [focus, headerHeight, collapsedHeight]);

  function select(place: RollPlace) {
    setSelectedKey(place.key);
    snapSheet(true);
    if (place.key.startsWith('spot:')) focus(place, expandedHeight);
    // A province shows every spot shot in it.
    else fit(spots.filter(spot => spot.group === place.group), true, expandedHeight);
  }
  function closePlace() {
    setSelectedKey(null);
    snapSheet(false);
    fit(spots);
  }
  function chooseTab(next: Pick<PlaceTab, 'kind' | 'name'> | null) {
    setTab(next);
    fit(next ? allSpots.filter(spot => inTab(spot, next)) : allSpots);
  }
  const back = () => router.canGoBack() ? router.back() : router.replace('/');

  if (!allPlaces.length) return <View style={[styles.screen, styles.empty, { paddingTop: insets.top + 8 }]}>
    <View style={styles.emptyBack}><BackButton onPress={back} /></View>
    <EmptyState title={t('noLocationRolls')} description={t('mapEmptyBody')} />
  </View>;

  const summary = [
    t(allPlaces.length === 1 ? 'mapPlaceCountOne' : 'mapPlaceCountOther', { count: allPlaces.length }),
    t(rollCount === 1 ? 'rollCountOne' : 'rollCountOther', { count: rollCount }),
    ...(countries.length ? [t(countries.length === 1 ? 'mapCountryCountOne' : 'mapCountryCountOther', { count: countries.length })] : []),
  ].join(' · ');
  const placeSubtitle = selected ? [selectedSpot ? selected.group : undefined, countries.length > 1 ? selected.country : undefined, t('mapLastShot', { date: formatRollMonth(selected.latestDate, language) })].filter(Boolean).join(' · ') : '';

  return <View style={styles.screen}>
    <MapView ref={map} style={styles.map} initialRegion={region} mapType="mutedStandard" userInterfaceStyle={colorMode}
      showsPointsOfInterests={false} showsBuildings={false} showsUserLocation={false} toolbarEnabled={false} pitchEnabled={false}
      onMapReady={() => fit(allSpots, false)} onRegionChangeComplete={setRegion}>
      {clusters.map(cluster => {
        const single = cluster.places.length === 1;
        const isSelected = !!selected && cluster.places.some(spot => selectedSpot ? spot.key === selected.key : spot.group === selected.group);
        const label = single ? cluster.places[0].title : cluster.places.slice(0, 2).map(place => place.title).join(' · ') +
          (cluster.places.length > 2 ? ` ${t('mapMore', { count: cluster.places.length - 2 })}` : '');
        return <Marker key={`${cluster.key}:${isSelected ? 'on' : selected ? 'dim' : 'off'}`} coordinate={cluster}
          centerOffset={PIN_CENTER_OFFSET} accessibilityLabel={`${label}, ${t(cluster.rollCount === 1 ? 'rollCountOne' : 'rollCountOther', { count: cluster.rollCount })}`}
          onPress={() => single ? select(cluster.places[0]) : fit(cluster.places)}>
          <PlacePin count={cluster.rollCount} label={label} cluster={!single} selected={isSelected && (single || !selectedSpot)} dimmed={!!selected && !isSelected} />
        </Marker>;
      })}
    </MapView>

    {selected ? <View onLayout={event => setHeaderHeight(event.nativeEvent.layout.height)} style={[styles.floatingHeader, { paddingTop: insets.top + 8 }]}>
      <BackButton onPress={back} />
      <Pressable accessibilityRole="button" onPress={closePlace} style={({ pressed }) => [styles.pill, pressed && styles.pressed]}>
        <Text style={styles.pillText}>{t('mapShowAll', { count: places.length })}</Text>
      </Pressable>
    </View> : <View onLayout={event => setHeaderHeight(event.nativeEvent.layout.height)} style={[styles.header, { paddingTop: insets.top + 8 }]}>
      <View style={styles.headerRow}>
        <BackButton onPress={back} />
        <View style={styles.headerText}>
          <Text accessibilityRole="header" style={styles.title}>{t('mapTitle')}</Text>
          <Text style={styles.subtitle}>{summary}</Text>
        </View>
      </View>
      {tabs.length ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        <FilterChip label={t('all')} selected={tab === null} onPress={() => chooseTab(null)} />
        {tabs.map(item => <FilterChip key={`${item.kind}:${item.name}`} label={`${item.name} · ${item.rollCount}`}
          selected={tab?.kind === item.kind && tab.name === item.name} onPress={() => chooseTab(item)} />)}
      </ScrollView> : null}
    </View>}

    {selected ? null : <Pressable accessibilityRole="button" accessibilityLabel={t('mapFitAll')} hitSlop={6}
      onPress={() => chooseTab(tab)} style={({ pressed }) => [styles.fitButton, { top: headerHeight + 12 }, pressed && styles.pressed]}>
      <SymbolView name="scope" size={19} weight="medium" tintColor={colors.text} fallback={<Text style={styles.fitGlyph}>⌖</Text>} />
    </Pressable>}

    <Animated.View style={[styles.sheet, { height: sheetHeight }]}>
      <View {...pan.panHandlers} style={styles.handleArea}>
        <Pressable accessibilityRole="adjustable" accessibilityLabel={t('mapDragHint')} onPress={() => snapSheet(!sheetOpen)} hitSlop={10} style={styles.handleHit}>
          <View style={styles.handle} />
        </Pressable>
        {selected ? <View style={styles.placeHeader}>
          <View style={styles.placeHeaderText}>
            <Text accessibilityRole="header" numberOfLines={1} style={styles.placeTitle}>{selected.title}</Text>
            <Text numberOfLines={1} style={styles.secondary}>{placeSubtitle}</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={t('mapClosePlace')} hitSlop={8} onPress={closePlace} style={({ pressed }) => [styles.close, pressed && styles.pressed]}>
            <SymbolView name="xmark" size={12} weight="bold" tintColor={colors.text} fallback={<Text style={styles.closeGlyph}>✕</Text>} />
          </Pressable>
        </View> : <View style={styles.rankHeader}>
          <Text accessibilityRole="header" style={styles.sheetTitle}>{t('mapTopPlaces')}</Text>
          {places.length > 3 ? <Text style={styles.secondary}>{t('mapDragHint')}</Text> : null}
        </View>}
      </View>

      {selected ? <ScrollView key={selected.key} contentContainerStyle={[styles.sheetContent, { paddingBottom: insets.bottom + 24 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.tiles}>
          <View style={styles.tile}><Text style={styles.tileValue}>{selected.rolls.length}</Text><Text style={styles.tileLabel}>{t('mapRollsLabel')}</Text></View>
          <View style={styles.tile}><Text style={styles.tileValue}>{selected.photoCount}</Text><Text style={styles.tileLabel}>{t('mapPhotosLabel')}</Text></View>
          {selected.topFilm ? <View style={[styles.tile, styles.wideTile]}>
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={styles.tileFilm}>{selected.topFilm.name}</Text>
            <Text style={styles.tileLabel}>{t('mapTopFilm')}</Text>
          </View> : null}
        </View>
        {selected.rolls.map(roll => <RollCard key={roll.id} roll={roll} onPress={() => router.push({ pathname: '/rolls/[id]', params: { id: roll.id } })} />)}
      </ScrollView> : <ScrollView contentContainerStyle={[styles.rankList, { paddingBottom: insets.bottom + 24 }]} showsVerticalScrollIndicator={false}>
        {places.map((place, index) => <Pressable key={place.key} accessibilityRole="button" onPress={() => select(place)}
          style={({ pressed }) => [styles.rankRow, index < places.length - 1 && styles.rankDivider, pressed && styles.pressed]}>
          <Text style={styles.rankIndex}>{String(index + 1).padStart(2, '0')}</Text>
          <View style={styles.rankBody}>
            <View style={styles.rankLine}>
              <Text numberOfLines={1} style={styles.rankName}>{place.title}</Text>
              <Text style={styles.rankCount}>{t(place.rolls.length === 1 ? 'rollCountOne' : 'rollCountOther', { count: place.rolls.length })}</Text>
            </View>
            <View style={styles.bar}><View style={[styles.barFill, { width: `${Math.max(6, (place.rolls.length / maxRolls) * 100)}%` }]} /></View>
          </View>
        </Pressable>)}
      </ScrollView>}
    </Animated.View>
  </View>;
}
