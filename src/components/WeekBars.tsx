import { StyleSheet, Text, View } from 'react-native';

import { theme } from '@/theme';

export function WeekBars({
  days,
  goal,
}: {
  days: { date: string; steps: number; label: string }[];
  goal: number;
}) {
  const max = Math.max(goal, ...days.map((day) => day.steps), 1);
  return (
    <View style={styles.row}>
      {days.map((day, index) => {
        const height = 8 + (day.steps / max) * 64;
        const met = day.steps >= goal && goal > 0;
        const today = index === days.length - 1;
        return (
          <View key={day.date} style={styles.col}>
            <View style={styles.track}>
              <View
                style={[
                  styles.bar,
                  { height },
                  met ? styles.met : null,
                  today && !met ? styles.today : null,
                ]}
              />
            </View>
            <Text style={[styles.label, today ? styles.labelToday : null]}>{day.label}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, alignItems: 'flex-end' },
  col: { flex: 1, alignItems: 'center', gap: 8 },
  track: { height: 72, justifyContent: 'flex-end', width: '100%' },
  bar: {
    width: '100%',
    borderRadius: 6,
    backgroundColor: theme.line,
    minHeight: 8,
  },
  today: { backgroundColor: theme.amber },
  met: { backgroundColor: theme.moss },
  label: { color: theme.faint, fontSize: 12 },
  labelToday: { color: theme.cream },
});
