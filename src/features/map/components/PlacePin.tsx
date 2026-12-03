import { Text, View } from 'react-native';
import { useThemedStyles } from '../../../constants/theme';
import { createPlacePinStyles } from '../styles/place-pin.styles';
import { pinSize } from '../utils/rollPlaces';

type Props = {
  count: number;
  label: string;
  /** Several nearby places merged at this zoom: drawn as a stacked outline. */
  cluster?: boolean;
  selected?: boolean;
  /** Another place is selected: this pin steps back to an outline. */
  dimmed?: boolean;
};

/** A map pin whose size follows the number of rolls shot at the place. */
export function PlacePin({ count, label, cluster = false, selected = false, dimmed = false }: Props) {
  const styles = useThemedStyles(createPlacePinStyles);
  const size = pinSize(count) + (selected ? 8 : 0);
  const outline = cluster || dimmed;
  const bubble = <View style={[styles.bubble, { width: size, height: size, borderRadius: size / 2 }, outline ? styles.outline : styles.filled, dimmed && styles.dimmed]}>
    <Text style={[styles.count, { fontSize: Math.round(size * 0.36) }, outline ? styles.outlineCount : styles.filledCount]}>{count}</Text>
  </View>;
  return <View style={styles.pin}>
    {cluster ? <View style={[styles.stack, { width: size + 4, height: size + 4 }]}>
      <View style={[styles.stackShadow, { width: size, height: size, borderRadius: size / 2 }]} />
      {bubble}
    </View> : selected ? <View style={[styles.halo, { width: size + 14, height: size + 14, borderRadius: (size + 14) / 2 }]}>{bubble}</View> : bubble}
    {selected ? null : <Text numberOfLines={1} style={[styles.label, dimmed && styles.dimmedLabel]}>{label}</Text>}
  </View>;
}
