import { StyleSheet, View } from 'react-native';
import { BellIcon } from '@solar-icons/react-native/outline/bell';

import { ThemedText } from '@/components/themed-text';
import { useTheme, type ThemeTokens } from '@/theme';

import { PrimaryButton, SecondaryButton } from './buttons';
import { ONBOARDING_COPY } from './content';
import { StepShell } from './step-shell';

type ReminderStepProps = {
  busy: boolean;
  reminderEnabled: boolean | null;
  note: string | null;
  onBack: () => void;
  onRemindMe: () => void;
  onNotNow: () => void;
};

function makeStyles(tokens: ThemeTokens) {
  return StyleSheet.create({
    body: {
      color: tokens.textSecondary,
    },
    card: {
      backgroundColor: tokens.surface,
      borderRadius: tokens.radii.medium,
      borderWidth: 1,
      borderColor: tokens.border,
      padding: tokens.spacing.md,
      gap: tokens.spacing.sm,
      alignItems: 'flex-start',
    },
    status: {
      color: tokens.textPrimary,
    },
    note: {
      color: tokens.textSecondary,
    },
    actions: {
      gap: tokens.spacing.sm,
    },
  });
}

export function ReminderStep({
  busy,
  reminderEnabled,
  note,
  onBack,
  onRemindMe,
  onNotNow,
}: ReminderStepProps) {
  const tokens = useTheme();
  const styles = makeStyles(tokens);
  const copy = ONBOARDING_COPY.reminder;

  return (
    <StepShell step={5} title={copy.title} onBack={onBack}>
      <View style={styles.card}>
        <BellIcon size={24} color={tokens.accentStrong} />
        <ThemedText type="default" style={styles.body}>
          {copy.body}
        </ThemedText>
        {reminderEnabled === true && (
          <ThemedText type="small" style={styles.status}>
            {copy.grantedNote}
          </ThemedText>
        )}
      </View>

      {note && reminderEnabled !== true && (
        <ThemedText type="small" style={styles.note} accessibilityLiveRegion="polite">
          {note}
        </ThemedText>
      )}

      <View style={styles.actions}>
        <PrimaryButton label={copy.optIn} onPress={onRemindMe} disabled={busy} />
        <SecondaryButton label={copy.decline} onPress={onNotNow} disabled={busy} />
      </View>
    </StepShell>
  );
}
