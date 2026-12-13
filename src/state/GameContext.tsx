import AsyncStorage from '@react-native-async-storage/async-storage';
import { Pedometer } from 'expo-sensors';
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';

import {
  addSteps,
  applyChoice,
  clampGoal,
  createSave,
  rebirth,
  rollForward,
  setSteps,
  todayKey,
} from '@/game/engine';
import { Choice, Direction, Profile, SaveFile, SensorStatus } from '@/game/types';

const STORAGE_KEY = 'stepx-save-v1';

type GameContextValue = {
  ready: boolean;
  save: SaveFile;
  sensor: SensorStatus;
  addManualSteps: (amount: number) => void;
  choose: (choice: Choice, direction: Direction | null) => void;
  beginNextLife: () => void;
  completeOnboarding: (profile: Pick<Profile, 'heightCm' | 'weightKg' | 'dailyGoal'>) => void;
  updateProfile: (profile: Pick<Profile, 'heightCm' | 'weightKg' | 'dailyGoal'>) => void;
  requestSensor: () => void;
};

const GameContext = createContext<GameContextValue | null>(null);

function isSaveFile(value: unknown): value is SaveFile {
  if (!value || typeof value !== 'object') return false;
  const save = value as SaveFile;
  return save.version === 1 && !!save.profile && !!save.life && !!save.today;
}

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [save, setSave] = useState<SaveFile>(() => createSave());
  const [ready, setReady] = useState(false);
  const [sensor, setSensor] = useState<SensorStatus>('checking');
  const [sensorNonce, setSensorNonce] = useState(0);
  const saveRef = useRef(save);
  saveRef.current = save;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (cancelled) return;
        if (raw) {
          const parsed: unknown = JSON.parse(raw);
          if (isSaveFile(parsed)) {
            setSave(rollForward(parsed, todayKey()));
            return;
          }
        }
      } catch {
        // Giữ bản mới nếu bộ nhớ hỏng.
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(save)).catch(() => undefined);
  }, [ready, save]);

  useEffect(() => {
    if (!ready) return;
    const tick = () => {
      const key = todayKey();
      setSave((current) => (current.today.date === key ? current : rollForward(current, key)));
    };
    const timer = setInterval(tick, 30_000);
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') tick();
    });
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, [ready]);

  const applyDelta = (amount: number) => {
    setSave((current) => addSteps(rollForward(current, todayKey()), amount));
  };
  const applyAbsolute = (steps: number) => {
    setSave((current) => {
      const rolled = rollForward(current, todayKey());
      return setSteps(rolled, Math.max(rolled.today.steps, steps));
    });
  };
  const deltaRef = useRef(applyDelta);
  const absoluteRef = useRef(applyAbsolute);
  deltaRef.current = applyDelta;
  absoluteRef.current = applyAbsolute;

  const listen = async () => {
    if (Platform.OS === 'web') {
      setSensor('unavailable');
      return undefined;
    }
    const permission = await Pedometer.requestPermissionsAsync();
    if (!permission.granted) {
      setSensor('denied');
      return undefined;
    }
    const available = await Pedometer.isAvailableAsync();
    if (!available) {
      setSensor('unavailable');
      return undefined;
    }
    setSensor('ok');

    if (Platform.OS === 'ios') {
      const pull = async () => {
        const end = new Date();
        const start = new Date();
        start.setHours(0, 0, 0, 0);
        const result = await Pedometer.getStepCountAsync(start, end);
        if (result) absoluteRef.current(result.steps);
      };
      await pull();
      const timer = setInterval(() => {
        pull().catch(() => undefined);
      }, 8000);
      const appSub = AppState.addEventListener('change', (state) => {
        if (state === 'active') pull().catch(() => undefined);
      });
      return () => {
        clearInterval(timer);
        appSub.remove();
      };
    }

    let last: number | null = null;
    const subscription = Pedometer.watchStepCount(({ steps }) => {
      if (last == null) {
        last = steps;
        return;
      }
      const delta = steps - last;
      last = steps;
      if (delta > 0 && delta < 20_000) deltaRef.current(delta);
    });
    return () => subscription.remove();
  };

  useEffect(() => {
    if (!ready) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    listen()
      .then((cleanup) => {
        if (cancelled) cleanup?.();
        else stop = cleanup;
      })
      .catch(() => setSensor('unavailable'));
    return () => {
      cancelled = true;
      stop?.();
    };
  }, [ready, sensorNonce]);

  const value = useMemo<GameContextValue>(
    () => ({
      ready,
      save,
      sensor,
      addManualSteps: (amount) => {
        if (sensor === 'ok') return;
        setSave((current) => addSteps(rollForward(current, todayKey()), amount));
      },
      choose: (choice, direction) => {
        setSave((current) => applyChoice(rollForward(current, todayKey()), choice, direction));
      },
      beginNextLife: () => {
        setSave((current) => rebirth(rollForward(current, todayKey())));
      },
      completeOnboarding: (profile) => {
        setSave((current) => ({
          ...rollForward(current, todayKey()),
          profile: {
            heightCm: profile.heightCm,
            weightKg: profile.weightKg,
            dailyGoal: clampGoal(profile.dailyGoal),
            onboarded: true,
          },
        }));
      },
      updateProfile: (profile) => {
        setSave((current) => ({
          ...current,
          profile: {
            ...current.profile,
            heightCm: profile.heightCm,
            weightKg: profile.weightKg,
            dailyGoal: clampGoal(profile.dailyGoal),
          },
        }));
      },
      requestSensor: () => setSensorNonce((nonce) => nonce + 1),
    }),
    [ready, save, sensor],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const value = useContext(GameContext);
  if (!value) throw new Error('useGame phải nằm trong GameProvider');
  return value;
}
