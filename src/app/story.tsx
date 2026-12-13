import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { EVENTS } from '@/game/content';
import { omenSentence, selectEvent } from '@/game/engine';
import { Choice, Direction, StoryEvent } from '@/game/types';
import { useGame } from '@/state/GameContext';
import { serif, theme } from '@/theme';

export default function StoryScreen() {
  const { save, choose, beginNextLife } = useGame();
  const [direction, setDirection] = useState<Direction | null>(null);
  const [chosen, setChosen] = useState<Choice | null>(null);
  const event: StoryEvent | null = chosen
    ? (EVENTS.find((item) => item.choices.some((choice) => choice.tag === chosen.tag)) ?? null)
    : selectEvent(save.life);

  useEffect(() => {
    setChosen(null);
    setDirection(null);
  }, [save.life.lives]);

  if (save.life.finished && !chosen) {
    return (
      <Screen>
        <Text style={styles.kicker}>Kiếp đã khép</Text>
        <Text style={styles.title}>Bàn còn một chỗ</Text>
        <Text style={styles.body}>{save.life.lastResult}</Text>
        <Button
          label="Sang kiếp sau"
          onPress={() => {
            beginNextLife();
          }}
        />
        <Button label="Ở lại hôm nay" tone="ghost" onPress={() => router.replace('/')} />
      </Screen>
    );
  }

  if (!event) return <Redirect href="/" />;

  if (!chosen && event.day > 0 && !direction) {
    return (
      <Screen>
        <Text style={styles.kicker}>Ngày {event.day}</Text>
        <Text style={styles.title}>{event.title}</Text>
        <Text style={styles.lead}>Cậu muốn nhìn về phía nào?</Text>
        <Button label="Nhìn về phía sau" onPress={() => setDirection('past')} />
        <Button label="Nhìn về phía trước" tone="paper" onPress={() => setDirection('future')} />
        <Button label="Để sau" tone="ghost" onPress={() => router.replace('/')} />
      </Screen>
    );
  }

  const lead =
    event.day === 0
      ? null
      : direction === 'future'
        ? (event.futureLead ?? 'Cậu nhìn về phía trước.')
        : (event.pastLead ?? 'Cậu ngoảnh lại.');
  const echo = event.echo?.(save.life.tags) ?? null;
  const omen = event.day > 0 ? omenSentence(save.life.pendingOmen) : null;
  const heir =
    event.day === 0 && save.life.lives > 1 && save.life.lastResult ? save.life.lastResult : null;

  function pick(choice: Choice) {
    setChosen(choice);
    choose(choice, direction);
  }

  return (
    <Screen>
      <Text style={styles.kicker}>{event.day === 0 ? 'Đêm' : `Ngày ${event.day}`}</Text>
      <Text style={styles.title}>{event.title}</Text>
      {heir ? <Text style={styles.body}>{heir}</Text> : null}
      {lead ? <Text style={styles.lead}>{lead}</Text> : null}
      {echo ? <Text style={styles.echo}>{echo}</Text> : null}
      {omen ? <Text style={styles.omen}>{omen}</Text> : null}
      <Text style={styles.body}>{event.body}</Text>

      {chosen ? (
        <View style={styles.result}>
          <Text style={styles.resultText}>{chosen.result}</Text>
          {event.ending ? (
            <Button label="Sang kiếp sau" onPress={beginNextLife} />
          ) : (
            <Button label="Về hôm nay" onPress={() => router.replace('/')} />
          )}
        </View>
      ) : (
        <View style={styles.choices}>
          {event.choices.map((choice) => (
            <Button key={choice.tag} label={choice.text} tone="paper" onPress={() => pick(choice)} />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  kicker: { color: theme.amber, fontSize: 13, letterSpacing: 1.2, textTransform: 'uppercase' },
  title: { ...serif, color: theme.cream, fontSize: 32, lineHeight: 38 },
  lead: { ...serif, color: theme.muted, fontSize: 16, lineHeight: 24 },
  echo: { ...serif, color: theme.cream, fontSize: 16, lineHeight: 24 },
  omen: { ...serif, color: theme.amber, fontSize: 16, lineHeight: 24 },
  body: { ...serif, color: theme.cream, fontSize: 18, lineHeight: 28 },
  choices: { gap: 10 },
  result: { gap: 14 },
  resultText: { ...serif, color: theme.paper, fontSize: 18, lineHeight: 28 },
});
