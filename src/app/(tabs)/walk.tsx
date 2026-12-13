import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { activeKcal, distanceKm, formatInt, formatKm, paceKmh } from '@/health/metrics';
import { useGame } from '@/state/GameContext';
import { theme } from '@/theme';

type Phase = 'idle' | 'run' | 'pause' | 'done';

export default function WalkScreen() {
  const { save, sensor, addManualSteps } = useGame();
  const [phase, setPhase] = useState<Phase>('idle');
  const [frozenSteps, setFrozenSteps] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const startedAt = useRef(0);
  const baseSteps = useRef(0);
  const pausedElapsed = useRef(0);

  const liveSteps =
    phase === 'run' ? Math.max(0, save.today.steps - baseSteps.current) : frozenSteps;

  useEffect(() => {
    if (phase !== 'run') return;
    const timer = setInterval(() => {
      setElapsed(pausedElapsed.current + (Date.now() - startedAt.current));
    }, 500);
    return () => clearInterval(timer);
  }, [phase]);

  function start() {
    baseSteps.current = save.today.steps - (phase === 'pause' ? frozenSteps : 0);
    startedAt.current = Date.now();
    setPhase('run');
  }

  function pause() {
    pausedElapsed.current = elapsed;
    setFrozenSteps(Math.max(0, save.today.steps - baseSteps.current));
    setPhase('pause');
  }

  function finish() {
    pausedElapsed.current = elapsed;
    setFrozenSteps(Math.max(0, save.today.steps - baseSteps.current));
    setPhase('done');
  }

  function reset() {
    pausedElapsed.current = 0;
    setElapsed(0);
    setFrozenSteps(0);
    setPhase('idle');
  }

  const km = distanceKm(liveSteps, save.profile.heightCm);
  const kcal = activeKcal(liveSteps, save.profile.heightCm, save.profile.weightKg);
  const pace = paceKmh(liveSteps, save.profile.heightCm, elapsed);
  const fill = Math.min(1, save.today.steps / save.profile.dailyGoal);
  const clock = formatClock(elapsed);

  return (
    <Screen>
      <Text style={styles.kicker}>Đi</Text>
      <Text style={styles.title}>{phase === 'idle' ? 'Một phiên có chủ đích' : clock}</Text>
      <Text style={styles.lead}>
        Số bước cả ngày vẫn đếm ở màn Hôm nay. Phiên này chỉ để nhìn nhịp của một quãng.
      </Text>

      <View style={styles.board}>
        <Stat label="Bước phiên" value={formatInt(liveSteps)} />
        <Stat label="Km ước tính" value={formatKm(km)} />
        <Stat label="Nhịp" value={pace == null ? '—' : `${formatKm(pace)} km/h`} />
        <Stat label="Kcal ước tính" value={kcal == null ? '—' : formatInt(kcal)} />
      </View>

      <View>
        <Text style={styles.barLabel}>Vạch ngày</Text>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${fill * 100}%` }]} />
        </View>
      </View>

      {phase === 'idle' ? <Button label="Bắt đầu" onPress={start} /> : null}
      {phase === 'run' ? (
        <View style={styles.row}>
          <View style={styles.flex}>
            <Button label="Tạm dừng" tone="ghost" onPress={pause} />
          </View>
          <View style={styles.flex}>
            <Button label="Kết thúc" onPress={finish} />
          </View>
        </View>
      ) : null}
      {phase === 'pause' ? (
        <View style={styles.row}>
          <View style={styles.flex}>
            <Button label="Đi tiếp" tone="ghost" onPress={start} />
          </View>
          <View style={styles.flex}>
            <Button label="Kết thúc" onPress={finish} />
          </View>
        </View>
      ) : null}
      {phase === 'done' ? (
        <View style={styles.summary}>
          <Text style={styles.summaryTitle}>Xong một quãng</Text>
          <Text style={styles.summaryBody}>
            {formatInt(liveSteps)} bước · {formatKm(km)} km · {clock}
            {kcal == null ? '' : ` · ${formatInt(kcal)} kcal ước tính`}
          </Text>
          <Button label="Đi quãng khác" tone="ghost" onPress={reset} />
        </View>
      ) : null}

      {sensor !== 'ok' && phase === 'run' ? (
        <Button label="Cộng 1.000 bước của phiên" tone="ghost" onPress={() => addManualSteps(1000)} />
      ) : null}
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function formatClock(ms: number): string {
  const total = Math.floor(ms / 1000);
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  kicker: { color: theme.amber, fontSize: 13, letterSpacing: 1.2, textTransform: 'uppercase' },
  title: { color: theme.cream, fontSize: 32, fontWeight: '600' },
  lead: { color: theme.muted, fontSize: 15, lineHeight: 22 },
  board: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  stat: {
    width: '47%',
    backgroundColor: theme.raised,
    borderRadius: 14,
    padding: 14,
    gap: 4,
  },
  statValue: { color: theme.cream, fontSize: 22, fontWeight: '600', fontVariant: ['tabular-nums'] },
  statLabel: { color: theme.faint, fontSize: 13 },
  barLabel: { color: theme.faint, marginBottom: 8 },
  track: { height: 10, backgroundColor: theme.line, borderRadius: 99, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: theme.amber },
  row: { flexDirection: 'row', gap: 10 },
  flex: { flex: 1 },
  summary: { gap: 12, backgroundColor: theme.raised, borderRadius: 16, padding: 16 },
  summaryTitle: { color: theme.cream, fontSize: 20, fontWeight: '600' },
  summaryBody: { color: theme.muted, lineHeight: 22 },
});
