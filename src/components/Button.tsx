import { Pressable, StyleSheet, Text } from 'react-native';

import { theme } from '@/theme';

export function Button({
  label,
  onPress,
  tone = 'amber',
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  tone?: 'amber' | 'paper' | 'ghost';
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[styles.base, styles[tone], disabled ? styles.disabled : null]}
    >
      <Text style={[styles.label, tone === 'ghost' ? styles.cream : styles.ink]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: 14, paddingVertical: 14, paddingHorizontal: 16, alignItems: 'center' },
  amber: { backgroundColor: theme.amber },
  paper: { backgroundColor: theme.paper },
  ghost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: theme.line },
  disabled: { opacity: 0.45 },
  label: { fontSize: 16, fontWeight: '600' },
  cream: { color: theme.cream },
  ink: { color: theme.ink },
});
