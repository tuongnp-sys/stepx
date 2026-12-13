import { StyleSheet, Text, View } from 'react-native';

import { serif, theme } from '@/theme';

export function Paper({ children }: { children: string }) {
  return (
    <View style={styles.paper}>
      <Text style={styles.text}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  paper: {
    backgroundColor: theme.paper,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  text: { ...serif, color: theme.ink, fontSize: 16, lineHeight: 24 },
});
