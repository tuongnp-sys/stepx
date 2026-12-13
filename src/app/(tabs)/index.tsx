import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Paper } from '@/components/Paper';
import { Ring } from '@/components/Ring';
import { Screen } from '@/components/Screen';
import { WeekBars } from '@/components/WeekBars';
import { chapterButtonLabel, formatToday, fragmentById, livedDays, shoeLine, weekDays } from '@/game/engine';
import { activeKcal, distanceKm, formatInt, formatKm } from '@/health/metrics';
import { useGame } from '@/state/GameContext';
import { DISCLAIMER, theme } from '@/theme';

export default function TodayScreen() {
  const { save, sensor, addManualSteps, requestSensor } = useGame();
  const [metric, setMetric] = useState(0);
  const steps = save.today.steps;
  const goal = save.profile.dailyGoal;
  const kcal = activeKcal(steps, save.profile.heightCm, save.profile.weightKg);
  const km = distanceKm(steps, save.profile.heightCm);
  const fragment = fragmentById(save.today.fragmentId);
  const lines = fragment.lines.slice(0, save.today.revealed);
  const action = chapterButtonLabel(save);

  const display =
    metric === 1
      ? { value: kcal == null ? '—' : formatInt(kcal), unit: 'kcal ước tính', hint: 'Chạm để xem km' }
      : metric === 2
        ? { value: formatKm(km), unit: 'km ước tính', hint: 'Chạm để xem bước' }
        : { value: formatInt(steps), unit: 'bước', hint: 'Chạm để xem kcal' };

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.kicker}>Hôm nay</Text>
        <Text style={styles.date}>{formatToday()}</Text>
        <Text style={styles.life}>
          Kiếp {save.life.lives} · đã sống {livedDays(save.life)} ngày
        </Text>
      </View>

      <Ring
        progress={goal === 0 ? 0 : steps / goal}
        value={display.value}
        unit={display.unit}
        hint={display.hint}
        onPress={() => setMetric((current) => (current + 1) % 3)}
      />
      <Text style={styles.goal}>Mốc {formatInt(goal)} bước</Text>

      <WeekBars days={weekDays(save)} goal={goal} />
      <Paper>{shoeLine(save)}</Paper>

      {lines.length > 0 ? (
        <View style={styles.fragment}>
          <Text style={styles.fragmentLabel}>Mảnh nhiễu</Text>
          {lines.map((line) => (
            <Text key={line} style={styles.fragmentLine}>
              {line}
            </Text>
          ))}
        </View>
      ) : null}

      {action ? <Button label={action} onPress={() => router.push('/story')} /> : null}

      {sensor === 'denied' ? (
        <Button label="Cho phép đếm bước" tone="ghost" onPress={requestSensor} />
      ) : null}
      {sensor !== 'ok' ? (
        <Button label="Cộng 1.000 bước để thử" tone="ghost" onPress={() => addManualSteps(1000)} />
      ) : null}
      {sensor === 'ok' ? (
        <Text style={styles.note}>
          Trên Android, bước được cộng khi StepX đang mở. iOS lấy số bước của cả ngày từ cảm biến.
        </Text>
      ) : (
        <Text style={styles.note}>
          Máy này không có cảm biến bước. Nút thử chỉ để xem truyện. Trên điện thoại, bước chân tự đếm.
        </Text>
      )}
      <Text style={styles.disclaimer}>{DISCLAIMER}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 4 },
  kicker: { color: theme.amber, fontSize: 13, letterSpacing: 1.2, textTransform: 'uppercase' },
  date: { color: theme.cream, fontSize: 28, fontWeight: '600' },
  life: { color: theme.muted, fontSize: 14 },
  goal: { color: theme.faint, textAlign: 'center', marginTop: -8 },
  fragment: {
    borderWidth: 1,
    borderColor: theme.line,
    borderRadius: 16,
    padding: 14,
    gap: 8,
  },
  fragmentLabel: { color: theme.amber, fontSize: 13 },
  fragmentLine: { color: theme.cream, fontSize: 15, lineHeight: 22 },
  note: { color: theme.faint, fontSize: 13, lineHeight: 18 },
  disclaimer: { color: theme.faint, fontSize: 12, lineHeight: 18 },
});
