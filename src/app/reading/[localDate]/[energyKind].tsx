import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AltArrowLeftIcon } from '@solar-icons/react-native/outline/alt-arrow-left';

import { ENERGY_ORDER, type EnergyKind } from '@/components/dashboard/content';
import { ThemedText } from '@/components/themed-text';
import { LocalDate, type DailyReading } from '@/core/numerology/index';
import { DailyHistoryRepository } from '@/data';
import { DailyReadingSchema, ValidationError } from '@/data/schemas';
import { CompactRow } from '@/features/energy-detail/compact-row';
import { ENERGY_DETAIL_COPY } from '@/features/energy-detail/content';
import { formatDetailDate } from '@/features/energy-detail/dates';
import { FocusedBlock } from '@/features/energy-detail/focused-block';
import { DetailInsightBlock } from '@/features/energy-detail/insight-block';
import {
  clearPendingSibling,
  markSiblingNavigation,
  shouldAnnounceSibling,
} from '@/features/energy-detail/sibling-announcement';
import { DetailLoading, DetailMessage } from '@/features/energy-detail/state-views';
import { useTheme, type ThemeTokens } from '@/theme';

const historyRepository = new DailyHistoryRepository();

type DetailState =
  | { key: string; status: 'loading' }
  | { key: string; status: 'ready'; reading: DailyReading }
  | { key: string; status: 'missing' }
  | { key: string; status: 'corrupt' }
  | { key: string; status: 'readError' };

function parseKind(value: unknown): EnergyKind | null {
  if (typeof value !== 'string') return null;
  return (ENERGY_ORDER as readonly string[]).includes(value) ? (value as EnergyKind) : null;
}

function parseLocalDate(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  try {
    const parts = LocalDate.parseKey(value);
    return LocalDate.formatKey(parts) === value ? value : null;
  } catch {
    return null;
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
      gap: tokens.spacing.lg,
    },
    headerRow: {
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
    date: {
      color: tokens.textPrimary,
      flexShrink: 1,
    },
    rows: {
      gap: tokens.spacing.sm,
    },
  });
}

export default function EnergyDetailScreen() {
  const tokens = useTheme();
  const styles = makeStyles(tokens);
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    localDate?: string | string[];
    energyKind?: string | string[];
  }>();

  const dateKey = parseLocalDate(params.localDate);
  const kind = parseKind(params.energyKind);
  const valid = dateKey !== null && kind !== null;
  const key = valid ? `${dateKey}|${kind}` : 'invalid';

  const [state, setState] = useState<DetailState>(() => ({
    key: '',
    status: valid ? 'loading' : 'corrupt',
  }));
  const tokenRef = useRef(0);
  const inflightRef = useRef<string | null>(null);

  const performRead = useCallback(
    async (targetKey: string, dateValue: string, kindValue: EnergyKind) => {
      if (inflightRef.current === targetKey) return;
      inflightRef.current = targetKey;
      const token = ++tokenRef.current;
      try {
        const result = await historyRepository.getReadingForDate(dateValue);
        if (token !== tokenRef.current) return;
        if (result === null) {
          clearPendingSibling();
          setState({ key: targetKey, status: 'missing' });
          return;
        }
        if ('raw' in result) {
          clearPendingSibling();
          setState({ key: targetKey, status: 'corrupt' });
          return;
        }
        const parsed = DailyReadingSchema.safeParse(result.reading);
        if (!parsed.success || parsed.data.localDate !== dateValue) {
          clearPendingSibling();
          setState({ key: targetKey, status: 'corrupt' });
          return;
        }
        const reading = parsed.data as DailyReading;
        setState({ key: targetKey, status: 'ready', reading });
        if (shouldAnnounceSibling(targetKey)) {
          AccessibilityInfo.announceForAccessibility(
            ENERGY_DETAIL_COPY.showing(reading[kindValue].label)
          );
        }
      } catch (error) {
        if (token !== tokenRef.current) return;
        clearPendingSibling();
        setState({
          key: targetKey,
          status: error instanceof ValidationError ? 'corrupt' : 'readError',
        });
      } finally {
        if (inflightRef.current === targetKey) inflightRef.current = null;
      }
    },
    []
  );

  // One automatic read per valid param set per push of the route.
  useFocusEffect(
    useCallback(() => {
      if (!valid || dateKey === null || kind === null) return;
      if (state.key === key) return;
      void performRead(key, dateKey, kind);
    }, [valid, dateKey, kind, key, state.key, performRead])
  );

  // Drop results that arrive after unmount.
  useEffect(() => {
    return () => {
      tokenRef.current += 1;
      inflightRef.current = null;
    };
  }, []);

  const effectiveState: DetailState =
    state.key === key
      ? state
      : { key, status: valid ? 'loading' : 'corrupt' };

  const handleBack = () => {
    clearPendingSibling();
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  const handleRetry = () => {
    if (!valid || dateKey === null || kind === null) return;
    if (inflightRef.current === key) return;
    setState({ key, status: 'loading' });
    void performRead(key, dateKey, kind);
  };

  const handleOpenSibling = (nextKind: EnergyKind) => {
    if (dateKey === null) return;
    markSiblingNavigation(`${dateKey}|${nextKind}`);
    router.replace({
      pathname: '/reading/[localDate]/[energyKind]',
      params: { localDate: dateKey, energyKind: nextKind },
    });
  };

  const headerDate =
    effectiveState.status === 'ready'
      ? formatDetailDate(effectiveState.reading.localDate)
      : dateKey !== null
        ? formatDetailDate(dateKey)
        : null;

  const reading = effectiveState.status === 'ready' ? effectiveState.reading : null;
  const siblingKinds = kind ? ENERGY_ORDER.filter((item) => item !== kind) : [];

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + tokens.spacing.md,
            paddingBottom: insets.bottom + tokens.spacing.xl,
          },
        ]}>
        <View style={styles.headerRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={ENERGY_DETAIL_COPY.back}
            onPress={handleBack}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
            <AltArrowLeftIcon size={22} color={tokens.textPrimary} />
          </Pressable>
          {headerDate !== null && (
            <ThemedText accessibilityRole="header" type="default" style={styles.date}>
              {headerDate}
            </ThemedText>
          )}
        </View>

        {effectiveState.status === 'loading' && <DetailLoading />}

        {effectiveState.status === 'missing' && (
          <DetailMessage message={ENERGY_DETAIL_COPY.missing} />
        )}

        {effectiveState.status === 'corrupt' && (
          <DetailMessage message={ENERGY_DETAIL_COPY.corrupt} />
        )}

        {effectiveState.status === 'readError' && (
          <DetailMessage message={ENERGY_DETAIL_COPY.readError} onRetry={handleRetry} />
        )}

        {reading !== null && kind !== null && (
          <>
            <FocusedBlock
              kind={kind}
              energy={reading[kind]}
              reflectionPrompt={reading.combinedInsight.reflectionPrompt}
            />
            <View style={styles.rows}>
              {siblingKinds.map((sibling) => (
                <CompactRow
                  key={sibling}
                  kind={sibling}
                  energy={reading[sibling]}
                  onPress={() => handleOpenSibling(sibling)}
                />
              ))}
            </View>
            <DetailInsightBlock insight={reading.combinedInsight} />
          </>
        )}
      </ScrollView>
    </View>
  );
}
