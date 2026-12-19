import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import Constants from 'expo-constants';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AltArrowLeftIcon } from '@solar-icons/react-native/outline/alt-arrow-left';

import { PrimaryButton } from '@/components/onboarding/buttons';
import { SETTINGS_COPY } from '@/components/settings/content';
import { formatDisplayDate } from '@/components/settings/dates';
import { DobModal } from '@/components/settings/dob-modal';
import { ReminderSection } from '@/components/settings/reminder-section';
import { ThemeSelector } from '@/components/settings/theme-selector';
import {
  ActionRow,
  ConfirmDialog,
  ExpandableSection,
  SectionCard,
} from '@/components/settings/ui';
import { ThemedText } from '@/components/themed-text';
import {
  DailyHistoryRepository,
  ProfileRepository,
  type ReminderSettings,
  type UserProfile,
} from '@/data';
import { useProfilePresence } from '@/features/profile/profile-presence';
import { NotificationScheduler } from '@/notifications/NotificationScheduler';
import {
  DEFAULT_THEME_MODE,
  useApplyThemeMode,
  useTheme,
  type ThemeTokens,
} from '@/theme';

const profileRepository = new ProfileRepository();
const historyRepository = new DailyHistoryRepository();

const MASTER_VALUES: readonly number[] = [11, 22, 33];

type LoadState = 'loading' | 'ready' | 'error';
type ConfirmKind = 'clear' | 'delete' | null;
type Notice = { kind: 'success' | 'error'; text: string } | null;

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
    panelText: {
      color: tokens.textPrimary,
      textAlign: 'center',
    },
    noticeSuccess: {
      color: tokens.success,
    },
    noticeError: {
      color: tokens.danger,
    },
    infoRow: {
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
    infoLabel: {
      color: tokens.textPrimary,
      fontWeight: '700',
      flexShrink: 1,
    },
    infoValue: {
      color: tokens.textSecondary,
      flexShrink: 1,
    },
    futureNotice: {
      color: tokens.textSecondary,
    },
  });
}

function appVersion(): string {
  return Constants.expoConfig?.version ?? Constants.nativeApplicationVersion ?? SETTINGS_COPY.about.unknownVersion;
}

export default function SettingsScreen() {
  const { setProfilePresence } = useProfilePresence();
  const tokens = useTheme();
  const styles = makeStyles(tokens);
  const insets = useSafeAreaInsets();
  const applyThemeMode = useApplyThemeMode();

  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [dobModalVisible, setDobModalVisible] = useState(false);
  const [confirmKind, setConfirmKind] = useState<ConfirmKind>(null);
  const [actionBusy, setActionBusy] = useState(false);
  const loadTokenRef = useRef(0);

  const loadProfile = useCallback(async () => {
    const token = ++loadTokenRef.current;
    try {
      const result = await profileRepository.getProfile();
      if (token !== loadTokenRef.current) return;
      if (!result) {
        // The root gate redirects to onboarding when presence flips to false.
        setProfilePresence(false);
        return;
      }
      setProfile(result);
      setLoadState('ready');
    } catch {
      if (token !== loadTokenRef.current) return;
      setLoadState('error');
    }
  }, [setProfilePresence]);

  useFocusEffect(
    useCallback(() => {
      void loadProfile();
      return () => {
        loadTokenRef.current += 1;
      };
    }, [loadProfile])
  );

  const handleConfirmDob = useCallback(async (dob: string): Promise<string | null> => {
    try {
      await profileRepository.updateDateOfBirth(dob);
    } catch {
      return SETTINGS_COPY.dob.saveError;
    }
    await NotificationScheduler.reconcile();
    try {
      const refreshed = await profileRepository.getProfile();
      if (refreshed) setProfile(refreshed);
    } catch {
      // The change is saved; a reread failure keeps the old display until reload.
    }
    return null;
  }, []);

  const handleSaveReminder = useCallback(
    async (settings: ReminderSettings, callReconcile: boolean): Promise<boolean> => {
      try {
        await profileRepository.updateReminderSettings(settings);
        if (callReconcile) await NotificationScheduler.reconcile();
        setProfile((current) =>
          current
            ? {
                ...current,
                reminderEnabled: settings.enabled,
                reminderHour: settings.hour,
                reminderMinute: settings.minute,
                notificationPrivacy: settings.privacy,
              }
            : current
        );
        setNotice(null);
        return true;
      } catch {
        return false;
      }
    },
    []
  );

  const handleConfirmAction = useCallback(async () => {
    if (actionBusy) return;
    const kind = confirmKind;
    if (!kind) return;
    setActionBusy(true);
    setNotice(null);
    try {
      if (kind === 'clear') {
        await historyRepository.clearHistory();
        setConfirmKind(null);
        setNotice({ kind: 'success', text: SETTINGS_COPY.data.clearSuccess });
        return;
      }
      // Delete all data. Reconcile never throws; the root gate redirects when presence flips.
      await profileRepository.clearAll();
      await NotificationScheduler.reconcile();
      applyThemeMode(DEFAULT_THEME_MODE);
      setProfile(null);
      setConfirmKind(null);
      setProfilePresence(false);
    } catch {
      setConfirmKind(null);
      setNotice({
        kind: 'error',
        text: kind === 'clear' ? SETTINGS_COPY.data.clearError : SETTINGS_COPY.data.deleteError,
      });
    } finally {
      setActionBusy(false);
    }
  }, [actionBusy, applyThemeMode, confirmKind, setProfilePresence]);

  const lifePathIsMaster = profile ? MASTER_VALUES.includes(profile.lifePathNumber) : false;

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + tokens.spacing.md }]}
        keyboardShouldPersistTaps="handled">
        <View style={styles.topBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={SETTINGS_COPY.backLabel}
            onPress={() => router.back()}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
            <AltArrowLeftIcon size={22} color={tokens.textPrimary} />
          </Pressable>
          <ThemedText accessibilityRole="header" type="subtitle" style={styles.title}>
            {SETTINGS_COPY.title}
          </ThemedText>
        </View>

        {notice && (
          <ThemedText
            type="small"
            style={notice.kind === 'success' ? styles.noticeSuccess : styles.noticeError}
            accessibilityLiveRegion="polite">
            {notice.text}
          </ThemedText>
        )}

        {loadState === 'loading' && (
          <View style={styles.panel} accessibilityLabel={SETTINGS_COPY.loading} accessibilityRole="progressbar">
            <ActivityIndicator color={tokens.accentStrong} />
          </View>
        )}

        {loadState === 'error' && (
          <View style={styles.panel}>
            <ThemedText type="default" style={styles.panelText} accessibilityLiveRegion="polite">
              {SETTINGS_COPY.loadError}
            </ThemedText>
            <PrimaryButton
              label={SETTINGS_COPY.retry}
              onPress={() => {
                setLoadState('loading');
                void loadProfile();
              }}
            />
          </View>
        )}

        {loadState === 'ready' && profile && (
          <>
            <SectionCard title={SETTINGS_COPY.sections.profile}>
              <ActionRow
                label={SETTINGS_COPY.profile.dateOfBirth}
                value={formatDisplayDate(profile.birthDate)}
                hint={SETTINGS_COPY.profile.dateOfBirthHint}
                onPress={() => setDobModalVisible(true)}
              />
              <View style={styles.infoRow} accessible>
                <ThemedText style={styles.infoLabel}>{SETTINGS_COPY.profile.lifePath}</ThemedText>
                <ThemedText style={styles.infoValue}>
                  {`${profile.lifePathNumber}${lifePathIsMaster ? ` ${SETTINGS_COPY.profile.master}` : ''}`}
                </ThemedText>
              </View>
            </SectionCard>

            <SectionCard title={SETTINGS_COPY.sections.reminder}>
              <ReminderSection
                enabled={profile.reminderEnabled}
                hour={profile.reminderHour}
                minute={profile.reminderMinute}
                privacy={profile.notificationPrivacy}
                externalBusy={actionBusy}
                onSave={handleSaveReminder}
                onError={(message) => setNotice({ kind: 'error', text: message })}
              />
            </SectionCard>

            <SectionCard title={SETTINGS_COPY.sections.appearance}>
              <ThemeSelector
                disabled={actionBusy}
                onError={(message) => setNotice({ kind: 'error', text: message })}
              />
            </SectionCard>

            <SectionCard title={SETTINGS_COPY.sections.about}>
              <ExpandableSection
                title={SETTINGS_COPY.about.methodologyTitle}
                body={SETTINGS_COPY.about.methodologyBody}
              />
              <ExpandableSection
                title={SETTINGS_COPY.about.privacyTitle}
                body={SETTINGS_COPY.about.privacyBody}
              />
              <View style={styles.infoRow} accessible>
                <ThemedText style={styles.infoLabel}>{SETTINGS_COPY.about.versionTitle}</ThemedText>
                <ThemedText style={styles.infoValue}>{appVersion()}</ThemedText>
              </View>
            </SectionCard>

            <SectionCard title={SETTINGS_COPY.sections.data}>
              <ActionRow
                label={SETTINGS_COPY.data.clearHistory}
                destructive
                disabled={actionBusy}
                onPress={() => setConfirmKind('clear')}
              />
              <ActionRow
                label={SETTINGS_COPY.data.deleteAll}
                destructive
                disabled={actionBusy}
                onPress={() => setConfirmKind('delete')}
              />
            </SectionCard>
          </>
        )}
      </ScrollView>

      {profile && dobModalVisible && (
        <DobModal
          currentBirthDate={profile.birthDate}
          onClose={() => setDobModalVisible(false)}
          onConfirm={handleConfirmDob}
        />
      )}

      <ConfirmDialog
        visible={confirmKind === 'clear'}
        title={SETTINGS_COPY.data.clearConfirmTitle}
        message={SETTINGS_COPY.data.clearConfirmBody}
        confirmLabel={
          actionBusy ? SETTINGS_COPY.data.clearing : SETTINGS_COPY.data.clearConfirmAction
        }
        cancelLabel={SETTINGS_COPY.data.cancel}
        busy={actionBusy}
        destructive
        onCancel={() => setConfirmKind(null)}
        onConfirm={() => void handleConfirmAction()}
      />

      <ConfirmDialog
        visible={confirmKind === 'delete'}
        title={SETTINGS_COPY.data.deleteConfirmTitle}
        message={SETTINGS_COPY.data.deleteConfirmBody}
        confirmLabel={
          actionBusy ? SETTINGS_COPY.data.deleting : SETTINGS_COPY.data.deleteConfirmAction
        }
        cancelLabel={SETTINGS_COPY.data.cancel}
        busy={actionBusy}
        destructive
        onCancel={() => setConfirmKind(null)}
        onConfirm={() => void handleConfirmAction()}
      />
    </View>
  );
}
