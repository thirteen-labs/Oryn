import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';

import { ThemedText } from '@/components/themed-text';
import { useTheme, type ThemeTokens } from '@/theme';

import { PrimaryButton, SecondaryButton } from './buttons';
import { ONBOARDING_COPY } from './content';
import { StepShell } from './step-shell';

type DobStepProps = {
  value: Date;
  touched: boolean;
  error: string | null;
  canContinue: boolean;
  onBack: () => void;
  onChange: (date: Date) => void;
  onContinue: () => void;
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
    },
    label: {
      color: tokens.textPrimary,
      fontWeight: '700',
    },
    hint: {
      color: tokens.textSecondary,
    },
    error: {
      color: tokens.danger,
    },
    picker: {
      alignSelf: 'center',
    },
  });
}

export function DobStep({
  value,
  touched,
  error,
  canContinue,
  onBack,
  onChange,
  onContinue,
}: DobStepProps) {
  const tokens = useTheme();
  const styles = makeStyles(tokens);
  const copy = ONBOARDING_COPY.dob;
  const [pickerVisible, setPickerVisible] = useState(false);

  const handleChange = (event: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === 'android') setPickerVisible(false);
    if (event.type === 'dismissed') return;
    if (date) onChange(date);
  };

  return (
    <StepShell step={3} title={copy.title} onBack={onBack}>
      <ThemedText type="default" style={styles.body}>
        {copy.body}
      </ThemedText>

      <View style={styles.card}>
        <ThemedText type="default" style={styles.label}>
          {copy.pickerLabel}
        </ThemedText>

        {Platform.OS === 'ios' ? (
          <DateTimePicker
            value={value}
            mode="date"
            display="spinner"
            accessibilityLabel={copy.pickerLabel}
            themeVariant={tokens.scheme}
            onChange={handleChange}
            style={styles.picker}
          />
        ) : (
          <>
            <SecondaryButton
              label={copy.openPicker}
              onPress={() => setPickerVisible(true)}
            />
            {pickerVisible && (
              <DateTimePicker
                value={value}
                mode="date"
                display="default"
                onChange={handleChange}
              />
            )}
          </>
        )}

        {error ? (
          <ThemedText type="small" style={styles.error} accessibilityLiveRegion="polite">
            {error}
          </ThemedText>
        ) : !touched ? (
          <ThemedText type="small" style={styles.hint}>
            {copy.untouchedHint}
          </ThemedText>
        ) : null}
      </View>

      <PrimaryButton label={copy.continue} onPress={onContinue} disabled={!canContinue} />
    </StepShell>
  );
}
