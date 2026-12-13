import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { GOAL_MAX, GOAL_MIN, GOAL_STEP, clampGoal } from '@/game/engine';
import { useGame } from '@/state/GameContext';
import { DISCLAIMER, theme } from '@/theme';

export default function OnboardingScreen() {
  const { save, completeOnboarding } = useGame();
  const [height, setHeight] = useState('165');
  const [weight, setWeight] = useState('');
  const [goal, setGoal] = useState(7000);
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState('');

  if (save.profile.onboarded) return <Redirect href="/" />;

  function submit() {
    const heightCm = Number(height);
    const weightKg = weight.trim() === '' ? null : Number(weight);
    if (!Number.isFinite(heightCm) || heightCm < 120 || heightCm > 220) {
      setError('Chiều cao từ 120 đến 220 cm.');
      return;
    }
    if (weightKg != null && (!Number.isFinite(weightKg) || weightKg < 30 || weightKg > 250)) {
      setError('Cân nặng từ 30 đến 250 kg, hoặc để trống.');
      return;
    }
    if (!accepted) {
      setError('Cần xác nhận dòng miễn trừ trước khi bắt đầu.');
      return;
    }
    completeOnboarding({ heightCm, weightKg, dailyGoal: goal });
    router.replace('/');
  }

  return (
    <Screen>
      <Text style={styles.kicker}>StepX</Text>
      <Text style={styles.title}>Mỗi bước mở một ngày.</Text>
      <Text style={styles.lead}>
        Vòng bước là việc chính. Khi đủ mốc, cậu có thể mở một ngày trong kiếp sống. Không mở cũng không mất gì.
      </Text>

      <Field label="Chiều cao (cm)" value={height} onChangeText={setHeight} />
      <Field label="Cân nặng (kg, để trống nếu không muốn ước tính kcal)" value={weight} onChangeText={setWeight} />

      <View style={styles.goalBox}>
        <Text style={styles.fieldLabel}>Mốc bước mỗi ngày</Text>
        <View style={styles.goalRow}>
          <Pressable
            onPress={() => setGoal((current) => clampGoal(current - GOAL_STEP))}
            style={styles.step}
          >
            <Text style={styles.stepText}>−</Text>
          </Pressable>
          <Text style={styles.goalValue}>{goal.toLocaleString('vi-VN')}</Text>
          <Pressable
            onPress={() => setGoal((current) => clampGoal(current + GOAL_STEP))}
            style={styles.step}
          >
            <Text style={styles.stepText}>+</Text>
          </Pressable>
        </View>
        <Text style={styles.range}>
          Từ {GOAL_MIN.toLocaleString('vi-VN')} đến {GOAL_MAX.toLocaleString('vi-VN')}
        </Text>
      </View>

      <Pressable onPress={() => setAccepted((value) => !value)} style={styles.checkRow}>
        <View style={[styles.box, accepted ? styles.boxOn : null]} />
        <Text style={styles.checkText}>{DISCLAIMER}</Text>
      </Pressable>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button label="Bắt đầu" onPress={submit} />
    </Screen>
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
  kicker: { color: theme.amber, letterSpacing: 1.4, textTransform: 'uppercase' },
  title: { color: theme.cream, fontSize: 34, fontWeight: '600', lineHeight: 40 },
  lead: { color: theme.muted, fontSize: 16, lineHeight: 24 },
  field: { gap: 6 },
  fieldLabel: { color: theme.muted, lineHeight: 20 },
  input: {
    backgroundColor: theme.raised,
    color: theme.cream,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  goalBox: { gap: 8 },
  goalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  goalValue: { color: theme.cream, fontSize: 28, fontWeight: '600', fontVariant: ['tabular-nums'] },
  step: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: theme.raised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { color: theme.cream, fontSize: 24 },
  range: { color: theme.faint },
  checkRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 1, borderColor: theme.amber, marginTop: 2 },
  boxOn: { backgroundColor: theme.amber },
  checkText: { color: theme.muted, flex: 1, lineHeight: 20 },
  error: { color: '#e7b1a0' },
});
