import type { ReactNode } from 'react';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { AltArrowDownIcon } from '@solar-icons/react-native/outline/alt-arrow-down';
import { AltArrowUpIcon } from '@solar-icons/react-native/outline/alt-arrow-up';

import { PrimaryButton, SecondaryButton } from '@/components/onboarding/buttons';
import { ThemedText } from '@/components/themed-text';
import { useReducedMotion, useTheme, type ThemeTokens } from '@/theme';

type SectionCardProps = {
  title: string;
  children: ReactNode;
};

export function SectionCard({ title, children }: SectionCardProps) {
  const tokens = useTheme();
  const styles = StyleSheet.create({
    card: {
      backgroundColor: tokens.surface,
      borderRadius: tokens.radii.large,
      borderWidth: 1,
      borderColor: tokens.border,
      padding: tokens.spacing.lg,
      gap: tokens.spacing.md,
    },
    title: {
      color: tokens.textPrimary,
    },
  });
  return (
    <View style={styles.card}>
      <ThemedText accessibilityRole="header" type="subtitle" style={styles.title}>
        {title}
      </ThemedText>
      {children}
    </View>
  );
}

type ActionRowProps = {
  label: string;
  value?: string;
  hint?: string;
  destructive?: boolean;
  disabled?: boolean;
  onPress: () => void;
};

export function ActionRow({
  label,
  value,
  hint,
  destructive = false,
  disabled = false,
  onPress,
}: ActionRowProps) {
  const tokens = useTheme();
  const styles = StyleSheet.create({
    row: {
      minHeight: 44,
      borderRadius: tokens.radii.medium,
      borderWidth: 1,
      borderColor: tokens.border,
      backgroundColor: tokens.surfaceElevated,
      paddingHorizontal: tokens.spacing.md,
      paddingVertical: tokens.spacing.sm,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: tokens.spacing.sm,
      flexWrap: 'wrap',
    },
    pressed: {
      opacity: 0.8,
    },
    disabled: {
      opacity: 0.5,
    },
    label: {
      color: destructive ? tokens.danger : tokens.textPrimary,
      fontWeight: '700',
      flexShrink: 1,
    },
    value: {
      color: tokens.textSecondary,
      flexShrink: 1,
    },
  });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}, ${value}` : label}
      accessibilityHint={hint}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}>
      <ThemedText style={styles.label}>{label}</ThemedText>
      {value !== undefined && <ThemedText style={styles.value}>{value}</ThemedText>}
    </Pressable>
  );
}

type ExpandableSectionProps = {
  title: string;
  body: string;
};

export function ExpandableSection({ title, body }: ExpandableSectionProps) {
  const tokens = useTheme();
  const [open, setOpen] = useState(false);
  const styles = StyleSheet.create({
    container: {
      gap: tokens.spacing.sm,
    },
    header: {
      minHeight: 44,
      borderRadius: tokens.radii.medium,
      borderWidth: 1,
      borderColor: tokens.border,
      backgroundColor: tokens.surfaceElevated,
      paddingHorizontal: tokens.spacing.md,
      paddingVertical: tokens.spacing.sm,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: tokens.spacing.sm,
    },
    pressed: {
      opacity: 0.8,
    },
    title: {
      color: tokens.textPrimary,
      fontWeight: '700',
      flexShrink: 1,
    },
    body: {
      color: tokens.textSecondary,
    },
  });

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((value) => !value)}
        style={({ pressed }) => [styles.header, pressed && styles.pressed]}>
        <ThemedText style={styles.title}>{title}</ThemedText>
        {open ? (
          <AltArrowUpIcon size={20} color={tokens.textSecondary} />
        ) : (
          <AltArrowDownIcon size={20} color={tokens.textSecondary} />
        )}
      </Pressable>
      {open && (
        <ThemedText type="default" style={styles.body}>
          {body}
        </ThemedText>
      )}
    </View>
  );
}

type ConfirmDialogProps = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  busy?: boolean;
  destructive?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel,
  busy = false,
  destructive = false,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  const tokens = useTheme();
  const reduceMotion = useReducedMotion();
  const styles = makeOverlayStyles(tokens);

  return (
    <Modal
      visible={visible}
      transparent
      animationType={reduceMotion ? 'none' : 'fade'}
      onRequestClose={busy ? undefined : onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.dialog} accessibilityViewIsModal>
          <ThemedText accessibilityRole="header" type="subtitle" style={styles.dialogTitle}>
            {title}
          </ThemedText>
          <ThemedText type="default" style={styles.dialogText}>
            {message}
          </ThemedText>
          <View style={styles.dialogActions}>
            <SecondaryButton label={cancelLabel} onPress={onCancel} disabled={busy} />
            <PrimaryButton label={confirmLabel} onPress={onConfirm} disabled={busy} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function makeOverlayStyles(tokens: ThemeTokens) {
  return StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: tokens.overlay,
      justifyContent: 'center',
      padding: tokens.spacing.lg,
    },
    dialog: {
      backgroundColor: tokens.surface,
      borderRadius: tokens.radii.large,
      borderWidth: 1,
      borderColor: tokens.border,
      padding: tokens.spacing.lg,
      gap: tokens.spacing.md,
      width: '100%',
      maxWidth: 480,
      alignSelf: 'center',
    },
    dialogTitle: {
      color: tokens.textPrimary,
    },
    dialogText: {
      color: tokens.textSecondary,
    },
    dialogActions: {
      gap: tokens.spacing.sm,
    },
  });
}
