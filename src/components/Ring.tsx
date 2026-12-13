import Svg, { Circle, G } from 'react-native-svg';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { theme } from '@/theme';

const SIZE = 228;

export function Ring({
  progress,
  value,
  unit,
  hint,
  onPress,
}: {
  progress: number;
  value: string;
  unit: string;
  hint: string;
  onPress: () => void;
}) {
  const stroke = 14;
  const radius = (SIZE - stroke) / 2;
  const cx = SIZE / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(1, progress));

  return (
    <Pressable onPress={onPress} style={styles.wrap} accessibilityRole="button">
      <Svg width={SIZE} height={SIZE}>
        <G transform={`rotate(-90 ${cx} ${cx})`}>
          <Circle cx={cx} cy={cx} r={radius} stroke={theme.line} strokeWidth={stroke} fill="none" />
          <Circle
            cx={cx}
            cy={cx}
            r={radius}
            stroke={theme.amber}
            strokeWidth={stroke}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={circumference * (1 - clamped)}
          />
        </G>
      </Svg>
      <View style={styles.center} pointerEvents="none">
        <Text style={styles.value}>{value}</Text>
        <Text style={styles.unit}>{unit}</Text>
        <Text style={styles.hint}>{hint}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: 'center', width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' },
  center: { position: 'absolute', alignItems: 'center', paddingHorizontal: 28 },
  value: { color: theme.cream, fontSize: 42, fontWeight: '600', fontVariant: ['tabular-nums'] },
  unit: { color: theme.amber, fontSize: 16, marginTop: 2 },
  hint: { color: theme.faint, fontSize: 12, marginTop: 6 },
});
