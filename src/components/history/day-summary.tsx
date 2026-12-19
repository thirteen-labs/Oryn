import { Pressable, StyleSheet, View } from 'react-native';
import { CloseIcon } from '@solar-icons/react-native/outline/close';
import { CalendarIcon } from '@solar-icons/react-native/outline/calendar';
import { GlobeIcon } from '@solar-icons/react-native/outline/globe';
import { UserIcon } from '@solar-icons/react-native/outline/user';

import { ThemedText } from '@/components/themed-text';
import type { DailyReading, EnergyResult } from '@/core/numerology/index';
import { useTheme, type ThemeTokens } from '@/theme';

import { HISTORY_COPY } from './content';
import { formatLongDate } from './dates';
import type { EnergyKind } from '@/components/dashboard/content';
import { ENERGY_ORDER, MASTER_VALUES } from '@/components/dashboard/content';

type DaySummaryProps = {
  reading: DailyReading;
  onClose: () => void;
  onOpenEnergy: (kind: EnergyKind) => void;
};

function makeStyles(tokens: ThemeTokens) {
  return StyleSheet.create({
    card: {
      backgroundColor: tokens.surface,
      borderRadius: tokens.radii.large,
      borderWidth: 1,
      borderColor: tokens.border,
      padding: tokens.spacing.lg,
      gap: tokens.spacing.md,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: tokens.spacing.sm,
    },
    headerText: {
      flexShrink: 1,
      gap: tokens.spacing.xs,
    },
    heading: {
      color: tokens.textPrimary,
    },
    date: {
      color: tokens.textSecondary,
    },
    closeButton: {
      width: 44,
      height: 44,
      minWidth: 44,
      minHeight: 44,
      borderRadius: tokens.radii.medium,
      borderWidth: 1,
      borderColor: tokens.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pressed: {
      opacity: 0.75,
    },
    rows: {
      gap: tokens.spacing.sm,
    },
    row: {
      backgroundColor: tokens.surfaceElevated,
      borderRadius: tokens.radii.medium,
      borderWidth: 1,
      borderColor: tokens.border,
      padding: tokens.spacing.md,
      gap: tokens.spacing.xs,
      minHeight: 44,
    },
    rowHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: tokens.spacing.xs,
      flexWrap: 'wrap',
    },
    rowLabel: {
      color: tokens.textPrimary,
      fontWeight: '700',
    },
    rowValue: {
      color: tokens.accentStrong,
      fontWeight: '700',
      fontSize: 20,
    },
    rowMaster: {
      color: tokens.textSecondary,
      fontWeight: '700',
    },
    rowTheme: {
      color: tokens.textSecondary,
    },
    section: {
      gap: tokens.spacing.xs,
    },
    insightTitle: {
      color: tokens.textPrimary,
    },
    insightSummary: {
      color: tokens.textPrimary,
    },
    sectionLabel: {
      color: tokens.textSecondary,
      fontWeight: '700',
      letterSpacing: 0.5,
      textTransform: 'uppercase',
    },
    prompt: {
      color: tokens.textPrimary,
    },
    affirmation: {
      color: tokens.accentStrong,
    },
  });
}

function rowIcon(kind: EnergyKind, color: string) {
  if (kind === 'dayEnergy') return <CalendarIcon size={18} color={color} />;
  if (kind === 'universalEnergy') return <GlobeIcon size={18} color={color} />;
  return <UserIcon size={18} color={color} />;
}

function EnergyRow({
  kind,
  energy,
  onPress,
}: {
  kind: EnergyKind;
  energy: EnergyResult;
  onPress: () => void;
}) {
  const tokens = useTheme();
  const styles = makeStyles(tokens);
  const isMaster = MASTER_VALUES.includes(energy.value);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={HISTORY_COPY.energyRowLabel(
        energy.label,
        energy.value,
        isMaster,
        energy.canonicalTheme
      )}
      accessibilityHint={HISTORY_COPY.energyRowHint(energy.label)}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.rowHeader}>
        {rowIcon(kind, tokens.accentStrong)}
        <ThemedText type="smallBold" style={styles.rowLabel}>
          {energy.label}
        </ThemedText>
        <ThemedText style={styles.rowValue}>{String(energy.value)}</ThemedText>
        {isMaster && (
          <ThemedText type="smallBold" style={styles.rowMaster}>
            {HISTORY_COPY.master}
          </ThemedText>
        )}
      </View>
      <ThemedText type="small" style={styles.rowTheme}>
        {energy.canonicalTheme}
      </ThemedText>
    </Pressable>
  );
}

export function DaySummary({ reading, onClose, onOpenEnergy }: DaySummaryProps) {
  const tokens = useTheme();
  const styles = makeStyles(tokens);
  const insight = reading.combinedInsight;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <ThemedText accessibilityRole="header" type="subtitle" style={styles.heading}>
            {HISTORY_COPY.summaryHeading}
          </ThemedText>
          <ThemedText type="small" style={styles.date}>
            {formatLongDate(reading.localDate)}
          </ThemedText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={HISTORY_COPY.closeSummary}
          accessibilityHint={HISTORY_COPY.closeSummaryHint}
          hitSlop={8}
          onPress={onClose}
          style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}>
          <CloseIcon size={22} color={tokens.textPrimary} />
        </Pressable>
      </View>

      <View style={styles.rows}>
        {ENERGY_ORDER.map((kind) => (
          <EnergyRow
            key={kind}
            kind={kind}
            energy={reading[kind]}
            onPress={() => onOpenEnergy(kind)}
          />
        ))}
      </View>

      <View style={styles.section}>
        <ThemedText type="smallBold" style={styles.insightTitle}>
          {insight.title}
        </ThemedText>
        <ThemedText type="default" style={styles.insightSummary}>
          {insight.summary}
        </ThemedText>
      </View>

      {insight.reflectionPrompt.trim().length > 0 && (
        <View style={styles.section}>
          <ThemedText type="small" style={styles.sectionLabel}>
            {HISTORY_COPY.reflectionLabel}
          </ThemedText>
          <ThemedText type="default" style={styles.prompt}>
            {insight.reflectionPrompt}
          </ThemedText>
        </View>
      )}

      {insight.affirmation.trim().length > 0 && (
        <View style={styles.section}>
          <ThemedText type="small" style={styles.sectionLabel}>
            {HISTORY_COPY.affirmationLabel}
          </ThemedText>
          <ThemedText type="default" style={styles.affirmation}>
            {insight.affirmation}
          </ThemedText>
        </View>
      )}
    </View>
  );
}
