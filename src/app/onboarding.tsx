import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler } from 'react-native';
import { router } from 'expo-router';

import { BrandStep } from '@/components/onboarding/brand-step';
import {
  DEFAULT_ONBOARDING_THEME,
  NOTIFICATION_PRIVACY,
  ONBOARDING_COPY,
  REMINDER_HOUR,
  REMINDER_MINUTE,
} from '@/components/onboarding/content';
import { DobStep } from '@/components/onboarding/dob-step';
import { EnergiesStep } from '@/components/onboarding/energies-step';
import { LifePathStep } from '@/components/onboarding/lifepath-step';
import { ReminderStep } from '@/components/onboarding/reminder-step';
import { ThemeStep } from '@/components/onboarding/theme-step';
import {
  LocalDate,
  calculateDailyReading,
  calculateLifePathNumber,
  type LocalDateParts,
  type NumerologyNumber,
} from '@/core/numerology/index';
import { ProfileRepository } from '@/data';
import { useProfilePresence } from '@/features/profile/profile-presence';
import { NotificationScheduler } from '@/notifications/NotificationScheduler';
import { useApplyThemeMode, type ThemeMode } from '@/theme';

type Step = 1 | 2 | 3 | 4 | 5 | 6;

const profileRepository = new ProfileRepository();

function isFutureDate(parts: LocalDateParts): boolean {
  const today = LocalDate.toLocalParts(new Date());
  if (parts.year !== today.year) return parts.year > today.year;
  if (parts.month !== today.month) return parts.month > today.month;
  return parts.day > today.day;
}

export default function OnboardingScreen() {
  const applyThemeMode = useApplyThemeMode();
  const { setProfilePresence } = useProfilePresence();

  const [step, setStep] = useState<Step>(1);
  const [pickerDate, setPickerDate] = useState(() => new Date(1990, 0, 1));
  const [dobTouched, setDobTouched] = useState(false);
  const [dobParts, setDobParts] = useState<LocalDateParts | null>(null);
  const [dobError, setDobError] = useState<string | null>(null);
  const [lifePath, setLifePath] = useState<NumerologyNumber | null>(null);
  const [reminderEnabled, setReminderEnabled] = useState<boolean | null>(null);
  const [reminderNote, setReminderNote] = useState<string | null>(null);
  const [reminderBusy, setReminderBusy] = useState(false);
  const [themeCandidate, setThemeCandidate] = useState<ThemeMode>(DEFAULT_ONBOARDING_THEME);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const savingRef = useRef(false);

  const goBack = useCallback(() => {
    if (savingRef.current) return;
    setSaveError(false);
    setStep((current) => (current > 1 ? ((current - 1) as Step) : current));
  }, []);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (savingRef.current) return true;
      if (step > 1) {
        goBack();
        return true;
      }
      return false;
    });
    return () => subscription.remove();
  }, [step, goBack]);

  const handleDobChange = (date: Date) => {
    setPickerDate(date);
    setDobTouched(true);
    try {
      const parts = LocalDate.toLocalParts(date);
      const validated = LocalDate.parseKey(LocalDate.formatKey(parts));
      if (isFutureDate(validated)) {
        setDobParts(null);
        setDobError(ONBOARDING_COPY.dob.futureMessage);
        return;
      }
      setDobParts(validated);
      setDobError(null);
    } catch {
      setDobParts(null);
      setDobError(ONBOARDING_COPY.dob.invalidMessage);
    }
  };

  const handleDobContinue = () => {
    if (!dobParts) return;
    try {
      setLifePath(calculateLifePathNumber(dobParts));
      setStep(4);
    } catch {
      setDobParts(null);
      setDobError(ONBOARDING_COPY.dob.invalidMessage);
    }
  };

  const handleRemindMe = async () => {
    if (reminderBusy) return;
    setReminderBusy(true);
    try {
      const status = await NotificationScheduler.requestNotificationPermissions();
      if (status === 'granted') {
        setReminderEnabled(true);
        setReminderNote(null);
      } else {
        setReminderEnabled(false);
        setReminderNote(ONBOARDING_COPY.reminder.calmNote);
      }
      setStep(6);
    } catch {
      setReminderEnabled(false);
      setReminderNote(ONBOARDING_COPY.reminder.calmNote);
      setStep(6);
    } finally {
      setReminderBusy(false);
    }
  };

  const handleNotNow = () => {
    if (reminderBusy) return;
    setReminderEnabled(false);
    setReminderNote(ONBOARDING_COPY.reminder.calmNote);
    setStep(6);
  };

  const handleFinish = async () => {
    if (savingRef.current) return;
    if (!dobParts || lifePath === null || reminderEnabled === null) return;

    savingRef.current = true;
    setSaving(true);
    setSaveError(false);
    try {
      const todayParts = LocalDate.toLocalParts(new Date());
      const reading = calculateDailyReading(todayParts, lifePath);
      await profileRepository.completeOnboarding({
        profile: {
          birthDate: LocalDate.formatKey(dobParts),
          lifePathNumber: lifePath,
          reminderEnabled,
          reminderHour: REMINDER_HOUR,
          reminderMinute: REMINDER_MINUTE,
          notificationPrivacy: NOTIFICATION_PRIVACY,
        },
        theme: themeCandidate,
        reading,
      });
      setProfilePresence(true);
      applyThemeMode(themeCandidate);
      await NotificationScheduler.reconcile();
      router.replace('/');
    } catch {
      setSaveError(true);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  switch (step) {
    case 1:
      return <BrandStep onBegin={() => setStep(2)} />;
    case 2:
      return <EnergiesStep onBack={goBack} onContinue={() => setStep(3)} />;
    case 3:
      return (
        <DobStep
          value={pickerDate}
          touched={dobTouched}
          error={dobError}
          canContinue={dobParts !== null}
          onBack={goBack}
          onChange={handleDobChange}
          onContinue={handleDobContinue}
        />
      );
    case 4:
      if (lifePath === null) {
        return (
          <DobStep
            value={pickerDate}
            touched={dobTouched}
            error={dobError}
            canContinue={dobParts !== null}
            onBack={goBack}
            onChange={handleDobChange}
            onContinue={handleDobContinue}
          />
        );
      }
      return (
        <LifePathStep
          lifePath={lifePath}
          onBack={goBack}
          onContinue={() => setStep(5)}
        />
      );
    case 5:
      return (
        <ReminderStep
          busy={reminderBusy}
          reminderEnabled={reminderEnabled}
          note={reminderNote}
          onBack={goBack}
          onRemindMe={handleRemindMe}
          onNotNow={handleNotNow}
        />
      );
    case 6:
      return (
        <ThemeStep
          candidate={themeCandidate}
          onChange={setThemeCandidate}
          onBack={goBack}
          onFinish={handleFinish}
          saving={saving}
          error={saveError}
          note={reminderNote}
        />
      );
  }
}
