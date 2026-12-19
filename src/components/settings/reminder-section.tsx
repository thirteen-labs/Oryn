import { useState } from 'react';
import { Linking, Platform, Pressable, StyleSheet, Switch, View } from 'react-native';
import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { PrimaryButton, SecondaryButton } from '@/components/onboarding/buttons';
import { ThemedText } from '@/components/themed-text';
import type { ReminderSettings } from '@/data';
import { NotificationScheduler } from '@/notifications/NotificationScheduler';
import { useTheme, type ThemeTokens } from '@/theme';

import { SETTINGS_COPY } from './content';
import { formatTime } from './dates';
import { ActionRow } from './ui';

type ReminderSectionProps = {
  enabled: boolean;
  hour: number;
  minute: number;
  privacy: 'reading' | 'generic';
  externalBusy?: boolean;
  onSave: (settings: ReminderSettings, callReconcile: boolean) => Promise<boolean>;
  onError: (message: string) => void;
};

function makeStyles(tokens: ThemeTokens) {
  return StyleSheet.create({
    section: {
      gap: tokens.spacing.md,
    },
    row: {
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: tokens.spacing.sm,
      flexWrap: 'wrap',
    },
    rowLabel: {
      color: tokens.textPrimary,
      fontWeight: '700',
      flexShrink: 1,
    },
    card: {
      backgroundColor: tokens.surfaceElevated,
      borderRadius: tokens.radii.medium,
      borderWidth: 1,
      borderColor: tokens.border,
      padding: tokens.spacing.md,
      gap: tokens.spacing.sm,
    },
    cardTitle: {
      color: tokens.textPrimary,
    },
    cardBody: {
      color: tokens.textSecondary,
    },
    notice: {
      color: tokens.textSecondary,
    },
    pressed: {
      opacity: 0.8,
    },
    privacyOption: {
      minHeight: 44,
      borderRadius: tokens.radii.medium,
      borderWidth: 1,
      borderColor: tokens.border,
      backgroundColor: tokens.surfaceElevated,
      paddingHorizontal: tokens.spacing.md,
      paddingVertical: tokens.spacing.sm,
      gap: 2,
    },
    privacySelected: {
      borderColor: tokens.accentStrong,
      backgroundColor: tokens.surface,
    },
    privacyLabel: {
      color: tokens.textPrimary,
      fontWeight: '700',
    },
    privacyHint: {
      color: tokens.textSecondary,
    },
    privacySelectedText: {
      color: tokens.textSecondary,
    },
  });
}

export function ReminderSection({
  enabled,
  hour,
  minute,
  privacy,
  externalBusy = false,
  onSave,
  onError,
}: ReminderSectionProps) {
  const tokens = useTheme();
  const styles = makeStyles(tokens);
  const copy = SETTINGS_COPY.reminder;

  const [explainVisible, setExplainVisible] = useState(false);
  const [deniedVisible, setDeniedVisible] = useState(false);
  const [timeOpen, setTimeOpen] = useState(false);
  const [pendingTime, setPendingTime] = useState(() => new Date(2000, 0, 1, hour, minute));
  const [localBusy, setLocalBusy] = useState(false);

  const saving = localBusy || externalBusy;

  const save = async (settings: ReminderSettings, callReconcile: boolean): Promise<boolean> => {
    setLocalBusy(true);
    try {
      const ok = await onSave(settings, callReconcile);
      if (!ok) onError(copy.error);
      return ok;
    } finally {
      setLocalBusy(false);
    }
  };

  const handleToggleOn = () => {
    if (saving) return;
    setExplainVisible(true);
  };

  const handleToggleOff = () => {
    if (saving) return;
    void save({ enabled: false, hour, minute, privacy }, true);
  };

  const handleExplainContinue = async () => {
    if (saving) return;
    setExplainVisible(false);
    setLocalBusy(true);
    try {
      let granted = false;
      try {
        const current = await NotificationScheduler.getPermissionStatus();
        if (current === 'granted') {
          granted = true;
        } else {
          const requested = await NotificationScheduler.requestNotificationPermissions();
          granted = requested === 'granted';
        }
      } catch {
        granted = false;
      }

      if (granted) {
        setDeniedVisible(false);
        await save({ enabled: true, hour, minute, privacy }, true);
      } else {
        await save({ enabled: false, hour, minute, privacy }, false);
        setDeniedVisible(true);
      }
    } finally {
      setLocalBusy(false);
    }
  };

  const openTimePicker = () => {
    if (!enabled || saving) return;
    setPendingTime(new Date(2000, 0, 1, hour, minute));
    setTimeOpen(true);
  };

  const saveTime = async (date: Date) => {
    const nextHour = date.getHours();
    const nextMinute = date.getMinutes();
    if (nextHour === hour && nextMinute === minute) return;
    await save({ enabled: true, hour: nextHour, minute: nextMinute, privacy }, true);
  };

  const handleTimeChange = (event: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === 'android') {
      setTimeOpen(false);
      if (event.type === 'dismissed' || !date) return;
      void saveTime(date);
      return;
    }
    if (date) setPendingTime(date);
  };

  const handlePrivacy = (next: 'reading' | 'generic') => {
    if (saving || next === privacy) return;
    void save({ enabled, hour, minute, privacy: next }, enabled);
  };

  return (
    <View style={styles.section}>
      <View style={styles.row}>
        <ThemedText style={styles.rowLabel}>{copy.enabled}</ThemedText>
        <Switch
          accessibilityRole="switch"
          accessibilityLabel={copy.enabled}
          accessibilityState={{ checked: enabled, disabled: saving }}
          value={enabled}
          disabled={saving}
          onValueChange={(value) => {
            if (value) handleToggleOn();
            else handleToggleOff();
          }}
          trackColor={{ false: tokens.border, true: tokens.accentStrong }}
          thumbColor={tokens.onAccent}
        />
      </View>

      {explainVisible && (
        <View style={styles.card}>
          <ThemedText type="smallBold" style={styles.cardTitle}>
            {copy.explainTitle}
          </ThemedText>
          <ThemedText type="small" style={styles.cardBody}>
            {copy.explainBody}
          </ThemedText>
          <SecondaryButton
            label={copy.explainCancel}
            onPress={() => setExplainVisible(false)}
            disabled={saving}
          />
          <PrimaryButton
            label={copy.explainContinue}
            onPress={() => void handleExplainContinue()}
            disabled={saving}
          />
        </View>
      )}

      {deniedVisible && (
        <View style={styles.card}>
          <ThemedText type="small" style={styles.notice} accessibilityLiveRegion="polite">
            {copy.deniedMessage}
          </ThemedText>
          <SecondaryButton
            label={copy.openSettings}
            onPress={() => {
              void Linking.openSettings().catch(() => {});
            }}
          />
        </View>
      )}

      <ActionRow
        label={copy.time}
        value={formatTime(hour, minute)}
        hint={enabled ? copy.changeTime : undefined}
        disabled={!enabled || saving}
        onPress={openTimePicker}
      />

      {timeOpen && (
        <View style={styles.card}>
          {Platform.OS === 'ios' ? (
            <>
              <DateTimePicker
                value={pendingTime}
                mode="time"
                display="spinner"
                accessibilityLabel={copy.time}
                themeVariant={tokens.scheme}
                onChange={handleTimeChange}
              />
              <PrimaryButton
                label={copy.done}
                onPress={() => {
                  setTimeOpen(false);
                  void saveTime(pendingTime);
                }}
                disabled={saving}
              />
            </>
          ) : (
            <DateTimePicker
              value={pendingTime}
              mode="time"
              display="default"
              onChange={handleTimeChange}
            />
          )}
        </View>
      )}

      <ThemedText style={styles.rowLabel}>{copy.privacy}</ThemedText>
      <View style={{ gap: tokens.spacing.sm }} accessibilityRole="radiogroup">
        {(
          [
            { value: 'reading', label: copy.readingOption, hint: copy.readingHint },
            { value: 'generic', label: copy.genericOption, hint: copy.genericHint },
          ] as const
        ).map((option) => {
          const selected = privacy === option.value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityState={{ selected, disabled: saving }}
              disabled={saving}
              onPress={() => handlePrivacy(option.value)}
              style={({ pressed }) => [
                styles.privacyOption,
                selected && styles.privacySelected,
                pressed && !saving && styles.pressed,
              ]}>
              <ThemedText style={styles.privacyLabel}>{option.label}</ThemedText>
              <ThemedText type="small" style={styles.privacyHint}>
                {option.hint}
              </ThemedText>
              {selected && (
                <ThemedText type="small" style={styles.privacySelectedText}>
                  {SETTINGS_COPY.appearance.selected}
                </ThemedText>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
