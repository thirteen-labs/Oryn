import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  AppState,
  Platform,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DASHBOARD_COPY, ENERGY_ORDER } from '@/components/dashboard/content';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { EnergyCard } from '@/components/dashboard/energy-card';
import { InsightBlock } from '@/components/dashboard/insight-block';
import { ErrorState, LoadingState, UnsavedNotice } from '@/components/dashboard/state-views';
import {
  DailyHistoryRepository,
  ProfileRepository,
  toDailyHistoryInsert,
} from '@/data';
import { useProfilePresence } from '@/features/profile/profile-presence';
import {
  LocalDate,
  calculateDailyReading,
  type DailyReading,
  type NumerologyNumber,
} from '@/core/numerology/index';
import { useTheme, type ThemeTokens } from '@/theme';

const profileRepository = new ProfileRepository();
const historyRepository = new DailyHistoryRepository();

type DashboardState =
  | { status: 'loading'; key: string }
  | { status: 'corrupt'; key: string; lifePath: NumerologyNumber }
  | { status: 'error'; key: string }
  | { status: 'ready'; key: string; reading: DailyReading }
  | { status: 'readyUnsaved'; key: string; reading: DailyReading };

function currentLocalKey(): string {
  return LocalDate.formatKey(LocalDate.toLocalParts(new Date()));
}

function formatDateText(key: string): string {
  try {
    const parts = LocalDate.parseKey(key);
    const date = new Date(parts.year, parts.month - 1, parts.day);
    return new Intl.DateTimeFormat(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }).format(date);
  } catch {
    return key;
  }
}

function makeStyles(tokens: ThemeTokens) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: tokens.background,
    },
    content: {
      flexGrow: 1,
      width: '100%',
      maxWidth: 560,
      alignSelf: 'center',
      paddingHorizontal: tokens.spacing.lg,
      paddingBottom: tokens.spacing.xl,
      gap: tokens.spacing.lg,
    },
    cardsRow: {
      flexDirection: 'row',
      gap: tokens.spacing.sm,
    },
    cardsColumn: {
      flexDirection: 'column',
      gap: tokens.spacing.sm,
    },
    cardFlex: {
      flex: 1,
    },
  });
}

export default function DashboardScreen() {
  const tokens = useTheme();
  const styles = makeStyles(tokens);
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const { setProfilePresence } = useProfilePresence();

  const [state, setState] = useState<DashboardState>(() => ({
    status: 'loading',
    key: currentLocalKey(),
  }));
  const stateRef = useRef<DashboardState>(state);
  const tokenRef = useRef(0);
  const inflightRef = useRef<{ key: string; token: number } | null>(null);

  const setDashboardState = useCallback((next: DashboardState) => {
    stateRef.current = next;
    setState(next);
  }, []);

  const requestLoad = useCallback(
    async (key: string) => {
      if (inflightRef.current?.key === key) return;
      const token = ++tokenRef.current;
      inflightRef.current = { key, token };

      const previous = stateRef.current;
      if (previous.key !== key || previous.status === 'error' || previous.status === 'corrupt') {
        const wasShowing = previous.status === 'ready' || previous.status === 'readyUnsaved';
        setDashboardState({ status: 'loading', key });
        if (wasShowing) AccessibilityInfo.announceForAccessibility(DASHBOARD_COPY.updatedAnnouncement);
      }

      try {
        const profile = await profileRepository.getProfile();
        if (token !== tokenRef.current) return;
        if (!profile) {
          // The root gate redirects to onboarding when presence flips to false.
          setProfilePresence(false);
          return;
        }

        const result = await historyRepository.getReadingForDate(key);
        if (token !== tokenRef.current) return;

        if (result && 'raw' in result) {
          setDashboardState({ status: 'corrupt', key, lifePath: profile.lifePathNumber });
          return;
        }
        if (result) {
          setDashboardState({ status: 'ready', key, reading: result.reading });
          return;
        }

        const reading = calculateDailyReading(LocalDate.parseKey(key), profile.lifePathNumber);
        try {
          await historyRepository.saveReading(toDailyHistoryInsert(reading));
          if (token !== tokenRef.current) return;
          setDashboardState({ status: 'ready', key, reading });
        } catch {
          if (token !== tokenRef.current) return;
          setDashboardState({ status: 'readyUnsaved', key, reading });
        }
      } catch {
        if (token !== tokenRef.current) return;
        setDashboardState({ status: 'error', key });
      } finally {
        if (inflightRef.current?.token === token) inflightRef.current = null;
      }
    },
    [setDashboardState, setProfilePresence]
  );

  const retrySave = useCallback(
    async (key: string, reading: DailyReading) => {
      if (inflightRef.current?.key === key) return;
      const token = ++tokenRef.current;
      inflightRef.current = { key, token };
      try {
        await historyRepository.saveReading(toDailyHistoryInsert(reading));
        if (token !== tokenRef.current) return;
        setDashboardState({ status: 'ready', key, reading });
      } catch {
        if (token !== tokenRef.current) return;
        setDashboardState({ status: 'readyUnsaved', key, reading });
      } finally {
        if (inflightRef.current?.token === token) inflightRef.current = null;
      }
    },
    [setDashboardState]
  );

  const trigger = useCallback(() => {
    const key = currentLocalKey();
    const current = stateRef.current;
    if (current.key === key) {
      if (current.status === 'readyUnsaved') {
        void retrySave(key, current.reading);
      } else if (current.status === 'loading' || current.status === 'error') {
        // The initial state is `loading` with the current key, so no key change
        // ever occurs on first focus. Explicitly start (or retry) the load here.
        // requestLoad's in-flight guard prevents duplicate requests.
        void requestLoad(key);
      }
      return;
    }
    void requestLoad(key);
  }, [requestLoad, retrySave]);

  // Focus, foreground and local midnight freshness triggers.
  useFocusEffect(
    useCallback(() => {
      trigger();
    }, [trigger])
  );

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'active') trigger();
    });
    return () => subscription.remove();
  }, [trigger]);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    const schedule = () => {
      const now = new Date();
      const nextMidnight = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1,
        0,
        0,
        0,
        50
      );
      timeout = setTimeout(
        () => {
          trigger();
          schedule();
        },
        Math.max(1000, nextMidnight.getTime() - now.getTime())
      );
    };
    schedule();
    return () => clearTimeout(timeout);
  }, [trigger]);

  // Ignore results that arrive after unmount.
  useEffect(() => {
    return () => {
      tokenRef.current += 1;
      inflightRef.current = null;
    };
  }, []);

  const handleRecalculate = useCallback(async () => {
    const current = stateRef.current;
    if (current.status !== 'corrupt') return;
    if (inflightRef.current?.key === current.key) return;
    const token = ++tokenRef.current;
    inflightRef.current = { key: current.key, token };
    try {
      const reading = calculateDailyReading(LocalDate.parseKey(current.key), current.lifePath);
      try {
        await historyRepository.saveReading(toDailyHistoryInsert(reading));
        if (token !== tokenRef.current) return;
        setDashboardState({ status: 'ready', key: current.key, reading });
      } catch {
        if (token !== tokenRef.current) return;
        setDashboardState({ status: 'readyUnsaved', key: current.key, reading });
      }
    } catch {
      if (token !== tokenRef.current) return;
      setDashboardState({ status: 'error', key: current.key });
    } finally {
      if (inflightRef.current?.token === token) inflightRef.current = null;
    }
  }, [setDashboardState]);

  const handleRetry = useCallback(() => {
    void requestLoad(currentLocalKey());
  }, [requestLoad]);

  const handleRetrySave = useCallback(() => {
    const current = stateRef.current;
    if (current.status === 'readyUnsaved') void retrySave(current.key, current.reading);
  }, [retrySave]);

  const reading =
    state.status === 'ready' || state.status === 'readyUnsaved' ? state.reading : null;
  const stacked = width < 360 || fontScale >= 1.3;
  const platformPadding = Platform.select({
    android: { paddingTop: insets.top + tokens.spacing.md },
    default: { paddingTop: insets.top + tokens.spacing.lg },
  });

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[styles.content, platformPadding]}
        keyboardShouldPersistTaps="handled">
        <DashboardHeader
          dateText={formatDateText(state.key)}
          lifePath={reading ? reading.lifePathNumber : null}
          onHistory={() => router.push('/history')}
          onSettings={() => router.push('/settings')}
        />

        {state.status === 'loading' && <LoadingState />}

        {state.status === 'error' && (
          <ErrorState
            title={DASHBOARD_COPY.errorTitle}
            actionLabel={DASHBOARD_COPY.retry}
            onAction={handleRetry}
          />
        )}

        {state.status === 'corrupt' && (
          <ErrorState
            title={DASHBOARD_COPY.corruptTitle}
            actionLabel={DASHBOARD_COPY.recalculate}
            onAction={handleRecalculate}
          />
        )}

        {reading && (
          <>
            {state.status === 'readyUnsaved' && <UnsavedNotice onRetry={handleRetrySave} />}

            <View style={stacked ? styles.cardsColumn : styles.cardsRow}>
              {ENERGY_ORDER.map((kind) => (
                <EnergyCard
                  key={kind}
                  kind={kind}
                  energy={reading[kind]}
                  style={stacked ? undefined : styles.cardFlex}
                  onPress={() =>
                    router.push({
                      pathname: '/reading/[localDate]/[energyKind]',
                      params: { localDate: reading.localDate, energyKind: kind },
                    })
                  }
                />
              ))}
            </View>

            <InsightBlock insight={reading.combinedInsight} />
          </>
        )}
      </ScrollView>
    </View>
  );
}
