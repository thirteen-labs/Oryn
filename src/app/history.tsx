import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  AppState,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AltArrowLeftIcon } from '@solar-icons/react-native/outline/alt-arrow-left';

import type { EnergyKind } from '@/components/dashboard/content';
import { CalendarGrid } from '@/components/history/calendar-grid';
import { HISTORY_COPY } from '@/components/history/content';
import { DaySummary } from '@/components/history/day-summary';
import { formatLongDate } from '@/components/history/dates';
import { PrimaryButton } from '@/components/onboarding/buttons';
import { ThemedText } from '@/components/themed-text';
import { LocalDate, type DailyReading } from '@/core/numerology/index';
import { ValidationError } from '@/data/schemas';
import { DailyHistoryRepository } from '@/data';
import { useTheme, type ThemeTokens } from '@/theme';

const historyRepository = new DailyHistoryRepository();

type MonthState = { year: number; month: number };

type SummaryState =
  | { status: 'none' }
  | { status: 'open'; date: string; reading: DailyReading }
  | { status: 'invalid'; date: string };

type ListStatus = 'loading' | 'ready' | 'error';

function currentParts() {
  const parts = LocalDate.toLocalParts(new Date());
  return { parts, key: LocalDate.formatKey(parts), month: { year: parts.year, month: parts.month } };
}

function clampMonth(month: MonthState, todayParts: { year: number; month: number }): MonthState {
  if (month.year < 1900 || (month.year === 1900 && month.month < 1)) return { year: 1900, month: 1 };
  if (month.year > todayParts.year || (month.year === todayParts.year && month.month > todayParts.month)) {
    return { year: todayParts.year, month: todayParts.month };
  }
  return month;
}

function stepMonth(month: MonthState, delta: -1 | 1): MonthState {
  if (delta === -1) {
    return month.month === 1 ? { year: month.year - 1, month: 12 } : { year: month.year, month: month.month - 1 };
  }
  return month.month === 12 ? { year: month.year + 1, month: 1 } : { year: month.year, month: month.month + 1 };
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
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: tokens.spacing.sm,
      minHeight: 44,
    },
    backButton: {
      width: 44,
      height: 44,
      borderRadius: tokens.radii.medium,
      borderWidth: 1,
      borderColor: tokens.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pressed: {
      opacity: 0.75,
    },
    title: {
      color: tokens.textPrimary,
    },
    panel: {
      backgroundColor: tokens.surface,
      borderRadius: tokens.radii.large,
      borderWidth: 1,
      borderColor: tokens.border,
      padding: tokens.spacing.lg,
      gap: tokens.spacing.md,
      alignItems: 'center',
    },
    panelTitle: {
      color: tokens.textPrimary,
      textAlign: 'center',
    },
    panelText: {
      color: tokens.textSecondary,
      textAlign: 'center',
    },
  });
}

export default function HistoryScreen() {
  const tokens = useTheme();
  const styles = makeStyles(tokens);
  const insets = useSafeAreaInsets();

  const [initial] = useState(() => currentParts());
  const [viewedMonth, setViewedMonth] = useState<MonthState>(() => ({
    year: initial.parts.year,
    month: initial.parts.month,
  }));
  const [today, setToday] = useState(() => ({ parts: initial.parts, key: initial.key }));
  const [dates, setDates] = useState<string[] | null>(null);
  const [listStatus, setListStatus] = useState<ListStatus>('loading');
  const [invalidDates, setInvalidDates] = useState<ReadonlySet<string>>(new Set());
  const [summary, setSummary] = useState<SummaryState>({ status: 'none' });

  const lastSeenKeyRef = useRef<string>(initial.key);
  const viewedMonthRef = useRef<MonthState>({
    year: initial.parts.year,
    month: initial.parts.month,
  });
  const todayRef = useRef({ parts: initial.parts, key: initial.key });
  const datesRef = useRef<string[] | null>(null);
  const invalidRef = useRef<ReadonlySet<string>>(new Set());
  const listTokenRef = useRef(0);
  const listInflightRef = useRef(false);
  const summaryTokenRef = useRef(0);
  const summaryInflightRef = useRef<string | null>(null);

  const updateViewedMonth = useCallback((next: MonthState) => {
    viewedMonthRef.current = next;
    setViewedMonth(next);
  }, []);

  const clearSummary = useCallback(() => {
    summaryTokenRef.current += 1;
    summaryInflightRef.current = null;
    setSummary({ status: 'none' });
  }, []);

  const updateInvalid = useCallback((next: ReadonlySet<string>) => {
    invalidRef.current = next;
    setInvalidDates(next);
  }, []);

  const readDates = useCallback(async () => {
    if (listInflightRef.current) return;
    listInflightRef.current = true;
    const token = ++listTokenRef.current;
    try {
      const list = await historyRepository.getAllDates();
      if (token !== listTokenRef.current) return;
      datesRef.current = list;
      setDates(list);
      setListStatus('ready');
      const nextInvalid = new Set(
        Array.from(invalidRef.current).filter((date) => list.includes(date))
      );
      updateInvalid(nextInvalid);
    } catch {
      if (token !== listTokenRef.current) return;
      setListStatus('error');
    } finally {
      if (listTokenRef.current === token) listInflightRef.current = false;
    }
  }, [updateInvalid]);

  const handleTrigger = useCallback(() => {
    const now = currentParts();
    const previousKey = lastSeenKeyRef.current;
    const previousToday = todayRef.current;

    if (now.key !== previousKey) {
      const movedForward = now.key > previousKey;
      const viewed = viewedMonthRef.current;
      if (movedForward) {
        const wasShowingPreviousCurrentMonth =
          viewed.year === previousToday.parts.year && viewed.month === previousToday.parts.month;
        if (wasShowingPreviousCurrentMonth) {
          updateViewedMonth(now.month);
          clearSummary();
        }
      }
      lastSeenKeyRef.current = now.key;
      todayRef.current = { parts: now.parts, key: now.key };
      setToday({ parts: now.parts, key: now.key });
    }

    void readDates();
  }, [clearSummary, readDates, updateViewedMonth]);

  useFocusEffect(
    useCallback(() => {
      handleTrigger();
    }, [handleTrigger])
  );

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'active') handleTrigger();
    });
    return () => subscription.remove();
  }, [handleTrigger]);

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
          handleTrigger();
          schedule();
        },
        Math.max(1000, nextMidnight.getTime() - now.getTime())
      );
    };
    schedule();
    return () => clearTimeout(timeout);
  }, [handleTrigger]);

  useEffect(() => {
    return () => {
      listTokenRef.current += 1;
      summaryTokenRef.current += 1;
      listInflightRef.current = false;
      summaryInflightRef.current = null;
    };
  }, []);

  // Announce the day summary when it opens.
  useEffect(() => {
    if (summary.status === 'open') {
      AccessibilityInfo.announceForAccessibility(
        `${HISTORY_COPY.summaryAnnouncement}. ${formatLongDate(summary.date)}`
      );
    }
  }, [summary]);

  const handleSelectDate = useCallback(async (key: string) => {
    if (summaryInflightRef.current === key) return;
    summaryInflightRef.current = key;
    const token = ++summaryTokenRef.current;
    try {
      const result = await historyRepository.getReadingForDate(key);
      if (token !== summaryTokenRef.current) return;
      if (result && !('raw' in result)) {
        setSummary({ status: 'open', date: key, reading: result.reading });
        if (invalidRef.current.has(key)) {
          const next = new Set(invalidRef.current);
          next.delete(key);
          updateInvalid(next);
        }
        return;
      }
      // Missing row or corrupt snapshot.
      const next = new Set(invalidRef.current);
      next.add(key);
      updateInvalid(next);
      setSummary({ status: 'invalid', date: key });
    } catch (error) {
      if (token !== summaryTokenRef.current) return;
      if (error instanceof ValidationError) {
        const next = new Set(invalidRef.current);
        next.add(key);
        updateInvalid(next);
        setSummary({ status: 'invalid', date: key });
      } else {
        setListStatus('error');
        setSummary({ status: 'none' });
      }
    } finally {
      if (summaryInflightRef.current === key) summaryInflightRef.current = null;
    }
  }, [updateInvalid]);

  const todayParts = today.parts;
  const currentMonth = { year: todayParts.year, month: todayParts.month };

  const handlePreviousMonth = () => {
    const next = clampMonth(stepMonth(viewedMonthRef.current, -1), currentMonth);
    updateViewedMonth(next);
    clearSummary();
  };

  const handleNextMonth = () => {
    const next = clampMonth(stepMonth(viewedMonthRef.current, 1), currentMonth);
    updateViewedMonth(next);
    clearSummary();
  };

  const handleOpenEnergy = (kind: EnergyKind) => {
    if (summary.status !== 'open') return;
    router.push({
      pathname: '/reading/[localDate]/[energyKind]',
      params: { localDate: summary.reading.localDate, energyKind: kind },
    });
  };

  const savedSet = new Set(dates ?? []);
  const isEmptyHistory = dates !== null && dates.length === 0;
  const showError = listStatus === 'error';

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + tokens.spacing.md }]}
        keyboardShouldPersistTaps="handled">
        <View style={styles.topBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={HISTORY_COPY.backLabel}
            onPress={() => router.back()}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
            <AltArrowLeftIcon size={22} color={tokens.textPrimary} />
          </Pressable>
          <ThemedText accessibilityRole="header" type="subtitle" style={styles.title}>
            {HISTORY_COPY.title}
          </ThemedText>
        </View>

        {isEmptyHistory && listStatus !== 'error' ? (
          <View style={styles.panel}>
            <ThemedText accessibilityRole="header" type="subtitle" style={styles.panelTitle}>
              {HISTORY_COPY.emptyTitle}
            </ThemedText>
            <ThemedText type="default" style={styles.panelText}>
              {HISTORY_COPY.emptyDescription}
            </ThemedText>
          </View>
        ) : (
          <CalendarGrid
            year={viewedMonth.year}
            month={viewedMonth.month}
            todayYear={todayParts.year}
            todayMonth={todayParts.month}
            todayKey={today.key}
            savedSet={savedSet}
            invalidSet={invalidDates}
            selectedDate={summary.status === 'open' || summary.status === 'invalid' ? summary.date : null}
            onPreviousMonth={handlePreviousMonth}
            onNextMonth={handleNextMonth}
            onSelectDate={(key) => void handleSelectDate(key)}
          />
        )}

        {showError ? (
          <View style={styles.panel}>
            <ThemedText type="default" style={styles.panelText} accessibilityLiveRegion="polite">
              {HISTORY_COPY.errorTitle}
            </ThemedText>
            <PrimaryButton
              label={HISTORY_COPY.retry}
              accessibilityLabel={HISTORY_COPY.retry}
              onPress={() => {
                setListStatus('loading');
                void readDates();
              }}
            />
          </View>
        ) : dates === null ? (
          <View style={styles.panel} accessibilityLabel={HISTORY_COPY.loading} accessibilityRole="progressbar">
            <ActivityIndicator color={tokens.accentStrong} />
          </View>
        ) : null}

        {summary.status === 'open' && (
          <DaySummary
            reading={summary.reading}
            onClose={clearSummary}
            onOpenEnergy={handleOpenEnergy}
          />
        )}

        {summary.status === 'invalid' && (
          <View style={styles.panel}>
            <ThemedText type="smallBold" style={styles.panelTitle}>
              {HISTORY_COPY.invalidNote}
            </ThemedText>
            <ThemedText type="default" style={styles.panelText} accessibilityLiveRegion="polite">
              {HISTORY_COPY.summaryError}
            </ThemedText>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
