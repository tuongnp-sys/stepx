import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { Paper } from '@/components/Paper';
import { Screen } from '@/components/Screen';
import { GOAL_MAX, GOAL_MIN, livedDays } from '@/game/engine';
import { useGame } from '@/state/GameContext';
import { DISCLAIMER, serif, theme } from '@/theme';

export default function ShoeScreen() {
  const { save, updateProfile } = useGame();
  const [height, setHeight] = useState(String(save.profile.heightCm));
  const [weight, setWeight] = useState(save.profile.weightKg ? String(save.profile.weightKg) : '');
  const [goal, setGoal] = useState(String(save.profile.dailyGoal));
  const [note, setNote] = useState('');

  function saveMeasures() {
    const heightCm = Number(height);
    const weightKg = weight.trim() === '' ? null : Number(weight);
    const dailyGoal = Number(goal);
    if (!Number.isFinite(heightCm) || heightCm < 120 || heightCm > 220) {
      setNote('Chiều cao từ 120 đến 220 cm.');
      return;
    }
    if (weightKg != null && (!Number.isFinite(weightKg) || weightKg < 30 || weightKg > 250)) {
      setNote('Cân nặng từ 30 đến 250 kg, hoặc để trống.');
      return;
    }
    if (!Number.isFinite(dailyGoal) || dailyGoal < GOAL_MIN || dailyGoal > GOAL_MAX) {
      setNote(`Mốc bước từ ${GOAL_MIN} đến ${GOAL_MAX}.`);
      return;
    }
    updateProfile({ heightCm, weightKg, dailyGoal });
    setNote('Đã lưu.');
  }

  return (
    <Screen>
      <Text style={styles.kicker}>Giày</Text>
      <Text style={styles.title}>Kiếp {save.life.lives}</Text>
      <Text style={styles.lead}>Đã sống {livedDays(save.life)} / 21 ngày</Text>

      <View style={styles.labels}>
        <Label name="Tiền" value={save.life.labels.money} />
        <Label name="Địa vị" value={save.life.labels.status} />
        <Label name="Quan hệ" value={save.life.labels.bond} />
      </View>

      {save.life.lastResult ? <Paper>{save.life.lastResult}</Paper> : null}

      <Text style={styles.section}>Sổ mảnh</Text>
      {save.journal.length === 0 ? (
        <Text style={styles.empty}>Chưa có mảnh. Đi thêm sau mốc ngày, nhiễu sẽ hiện từng dòng.</Text>
      ) : (
        save.journal.map((entry) => (
          <View key={entry.date} style={styles.entry}>
            <Text style={styles.entryDate}>{entry.date}</Text>
            {entry.lines.map((line) => (
              <Text key={line} style={styles.entryLine}>
                {line}
              </Text>
            ))}
            {entry.lines.length < 3 ? <Text style={styles.partial}>Mảnh còn dở.</Text> : null}
          </View>
        ))
      )}

      <Text style={styles.section}>Số đo</Text>
      <Field label="Chiều cao (cm)" value={height} onChangeText={setHeight} />
      <Field label="Cân nặng (kg, có thể trống)" value={weight} onChangeText={setWeight} />
      <Field label="Mốc bước mỗi ngày" value={goal} onChangeText={setGoal} />
      <Button label="Lưu số đo" tone="paper" onPress={saveMeasures} />
      {note ? <Text style={styles.note}>{note}</Text> : null}
      <Text style={styles.disclaimer}>{DISCLAIMER}</Text>
    </Screen>
  );
}

function Label({ name, value }: { name: string; value: string }) {
  return (
    <View style={styles.label}>
      <Text style={styles.labelName}>{name}</Text>
      <Text style={styles.labelValue}>{value}</Text>
    </View>
  );
}

function Field({
  label,
  value,
  onChangeText,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        keyboardType="decimal-pad"
        style={styles.input}
        placeholderTextColor={theme.faint}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  kicker: { color: theme.amber, fontSize: 13, letterSpacing: 1.2, textTransform: 'uppercase' },
  title: { color: theme.cream, fontSize: 32, fontWeight: '600' },
  lead: { color: theme.muted },
  labels: { gap: 8 },
  label: {
    backgroundColor: theme.raised,
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  labelName: { color: theme.faint },
  labelValue: { color: theme.cream, flexShrink: 1, textAlign: 'right' },
  section: { color: theme.cream, fontSize: 18, fontWeight: '600', marginTop: 8 },
  empty: { color: theme.muted, lineHeight: 22 },
  entry: { gap: 6, paddingBottom: 8 },
  entryDate: { color: theme.amber, fontSize: 13 },
  entryLine: { ...serif, color: theme.cream, fontSize: 15, lineHeight: 22 },
  partial: { color: theme.faint, fontSize: 12 },
  field: { gap: 6 },
  fieldLabel: { color: theme.muted },
  input: {
    backgroundColor: theme.raised,
    color: theme.cream,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  note: { color: theme.moss },
  disclaimer: { color: theme.faint, fontSize: 12, lineHeight: 18 },
});
