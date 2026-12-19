import { useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';

import { PrimaryButton, SecondaryButton } from '@/components/onboarding/buttons';
import { ThemedText } from '@/components/themed-text';
import { LocalDate, type NumerologyNumber } from '@/core/numerology/index';
import { calculateLifePathNumber } from '@/core/numerology/index';
import { useReducedMotion, useTheme } from '@/theme';

import { SETTINGS_COPY } from './content';
import { formatDisplayDate, validateDobText } from './dates';
import { makeOverlayStyles } from './ui';

type DobModalProps = {
  currentBirthDate: string;
  onClose: () => void;
  /** Returns null on success, or a plain error message on failure. */
  onConfirm: (dob: string) => Promise<string | null>;
};

const MASTER_VALUES: readonly number[] = [11, 22, 33];

function dateFromText(text: string): Date {
  const result = validateDobText(text);
  if (result.ok) {
    const { year, month, day } = result.parts;
    return new Date(year, month - 1, day);
  }
  return new Date(1990, 0, 1);
}

export function DobModal({ currentBirthDate, onClose, onConfirm }: DobModalProps) {
  const tokens = useTheme();
  const reduceMotion = useReducedMotion();
  const overlay = makeOverlayStyles(tokens);

  const styles = StyleSheet.create({
    scroll: {
      maxHeight: '100%',
    },
    content: {
      gap: tokens.spacing.md,
    },
    helper: {
      color: tokens.textSecondary,
    },
    inputLabel: {
      color: tokens.textPrimary,
      fontWeight: '700',
    },
    input: {
      minHeight: 44,
      borderRadius: tokens.radii.medium,
      borderWidth: 1,
      borderColor: tokens.border,
      backgroundColor: tokens.background,
      color: tokens.textPrimary,
      paddingHorizontal: tokens.spacing.md,
      paddingVertical: tokens.spacing.sm,
      fontSize: tokens.typography.body.fontSize,
    },
    error: {
      color: tokens.danger,
    },
    field: {
      gap: tokens.spacing.xs,
    },
    previewRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: tokens.spacing.sm,
      flexWrap: 'wrap',
    },
    previewLabel: {
      color: tokens.textSecondary,
      fontWeight: '700',
    },
    previewValue: {
      color: tokens.textPrimary,
      flexShrink: 1,
    },
    lifePathRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: tokens.spacing.sm,
    },
    lifePathValue: {
      color: tokens.accentStrong,
      fontSize: 36,
      lineHeight: 42,
    },
    master: {
      color: tokens.textSecondary,
      fontWeight: '700',
    },
    notice: {
      color: tokens.textSecondary,
    },
    pickerButton: {
      minHeight: 44,
      borderRadius: tokens.radii.medium,
      borderWidth: 1,
      borderColor: tokens.border,
      backgroundColor: tokens.surfaceElevated,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: tokens.spacing.md,
    },
    pickerButtonText: {
      color: tokens.textPrimary,
      fontWeight: '700',
    },
    pressed: {
      opacity: 0.8,
    },
  });

  const [step, setStep] = useState<'edit' | 'preview'>('edit');
  const [manualText, setManualText] = useState(currentBirthDate);
  const [error, setError] = useState<string | null>(null);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [preview, setPreview] = useState<{ dob: string; lifePath: NumerologyNumber } | null>(null);
  const [saving, setSaving] = useState(false);

  const handlePickerChange = (event: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === 'android') setPickerVisible(false);
    if (event.type === 'dismissed' || !date) return;
    try {
      const parts = LocalDate.toLocalParts(date);
      setManualText(LocalDate.formatKey(parts));
      setError(null);
    } catch {
      setError(SETTINGS_COPY.dob.invalidError);
    }
  };

  const handleContinue = () => {
    const result = validateDobText(manualText);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    if (result.dob === currentBirthDate) {
      onClose();
      return;
    }
    try {
      const lifePath = calculateLifePathNumber(result.parts);
      setPreview({ dob: result.dob, lifePath });
      setError(null);
      setStep('preview');
    } catch {
      setError(SETTINGS_COPY.dob.invalidError);
    }
  };

  const handleConfirm = async () => {
    if (!preview || saving) return;
    const result = validateDobText(preview.dob);
    if (!result.ok) {
      setError(result.error);
      setStep('edit');
      return;
    }
    setSaving(true);
    setError(null);
    const failure = await onConfirm(preview.dob);
    setSaving(false);
    if (failure) {
      setError(failure);
      return;
    }
    onClose();
  };

  return (
    <Modal
      visible
      transparent
      animationType={reduceMotion ? 'none' : 'fade'}
      onRequestClose={saving ? undefined : onClose}>
      <View style={overlay.backdrop}>
        <View style={[overlay.dialog, styles.scroll]} accessibilityViewIsModal>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            {step === 'edit' ? (
              <>
                <ThemedText accessibilityRole="header" type="subtitle" style={overlay.dialogTitle}>
                  {SETTINGS_COPY.dob.modalTitle}
                </ThemedText>
                <ThemedText type="small" style={styles.helper}>
                  {SETTINGS_COPY.dob.helper}
                </ThemedText>

                <View style={styles.field}>
                  <ThemedText type="smallBold" style={styles.inputLabel}>
                    {SETTINGS_COPY.dob.manualLabel}
                  </ThemedText>
                  <TextInput
                    value={manualText}
                    onChangeText={(value) => {
                      setManualText(value);
                      setError(null);
                    }}
                    placeholder={SETTINGS_COPY.dob.placeholder}
                    placeholderTextColor={tokens.textSecondary}
                    accessibilityLabel={SETTINGS_COPY.dob.manualLabel}
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="numbers-and-punctuation"
                    maxLength={10}
                    style={styles.input}
                  />
                </View>

                {Platform.OS === 'ios' ? (
                  <DateTimePicker
                    value={dateFromText(manualText)}
                    mode="date"
                    display="spinner"
                    accessibilityLabel={SETTINGS_COPY.dob.modalTitle}
                    themeVariant={tokens.scheme}
                    onChange={handlePickerChange}
                  />
                ) : (
                  <>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={SETTINGS_COPY.dob.openPicker}
                      onPress={() => setPickerVisible(true)}
                      style={({ pressed }) => [styles.pickerButton, pressed && styles.pressed]}>
                      <ThemedText style={styles.pickerButtonText}>
                        {SETTINGS_COPY.dob.openPicker}
                      </ThemedText>
                    </Pressable>
                    {pickerVisible && (
                      <DateTimePicker
                        value={dateFromText(manualText)}
                        mode="date"
                        display="default"
                        onChange={handlePickerChange}
                      />
                    )}
                  </>
                )}

                {error && (
                  <ThemedText type="small" style={styles.error} accessibilityLiveRegion="polite">
                    {error}
                  </ThemedText>
                )}

                <SecondaryButton label={SETTINGS_COPY.dob.cancel} onPress={onClose} />
                <PrimaryButton label={SETTINGS_COPY.dob.continue} onPress={handleContinue} />
              </>
            ) : (
              preview && (
                <>
                  <ThemedText accessibilityRole="header" type="subtitle" style={overlay.dialogTitle}>
                    {SETTINGS_COPY.dob.previewTitle}
                  </ThemedText>
                  <View style={styles.previewRow}>
                    <ThemedText type="small" style={styles.previewLabel}>
                      {SETTINGS_COPY.dob.currentLabel}
                    </ThemedText>
                    <ThemedText type="small" style={styles.previewValue}>
                      {formatDisplayDate(currentBirthDate)}
                    </ThemedText>
                  </View>
                  <View style={styles.previewRow}>
                    <ThemedText type="small" style={styles.previewLabel}>
                      {SETTINGS_COPY.dob.newLabel}
                    </ThemedText>
                    <ThemedText type="small" style={styles.previewValue}>
                      {formatDisplayDate(preview.dob)}
                    </ThemedText>
                  </View>
                  <ThemedText type="small" style={styles.previewLabel}>
                    {SETTINGS_COPY.dob.newLifePathLabel}
                  </ThemedText>
                  <View style={styles.lifePathRow}>
                    <ThemedText style={styles.lifePathValue}>{String(preview.lifePath)}</ThemedText>
                    {MASTER_VALUES.includes(preview.lifePath) && (
                      <ThemedText type="smallBold" style={styles.master}>
                        {SETTINGS_COPY.profile.master}
                      </ThemedText>
                    )}
                  </View>
                  <ThemedText type="default" style={styles.notice}>
                    {SETTINGS_COPY.dob.notice}
                  </ThemedText>

                  {error && (
                    <ThemedText type="small" style={styles.error} accessibilityLiveRegion="polite">
                      {error}
                    </ThemedText>
                  )}

                  <SecondaryButton
                    label={SETTINGS_COPY.dob.back}
                    onPress={() => {
                      setError(null);
                      setStep('edit');
                    }}
                    disabled={saving}
                  />
                  <PrimaryButton
                    label={saving ? SETTINGS_COPY.dob.saving : SETTINGS_COPY.dob.confirm}
                    onPress={() => void handleConfirm()}
                    disabled={saving}
                  />
                </>
              )
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
