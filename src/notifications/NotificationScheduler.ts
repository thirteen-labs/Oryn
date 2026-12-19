import * as Notifications from 'expo-notifications';

import { ProfileRepository, type UserProfile } from '@/data';

import { buildReadingContent, genericContent, type NotificationCopy } from './content';
import { ANDROID_CHANNEL_ID, NOTIFICATION_ID } from './constants';
import {
  ensureAndroidChannel,
  getPermissionStatus,
  queryPermissionStatus,
  requestNotificationPermissions,
  type PermissionStatus,
} from './permissions';

const profileRepository = new ProfileRepository();

export type ReconcileStatus = 'scheduled' | 'cancelled' | 'failed';
export type ReconcileReason =
  | 'scheduled'
  | 'disabled'
  | 'permission-denied'
  | 'no-profile'
  | 'error';
export type ReconcileResult = { status: ReconcileStatus; reason: ReconcileReason };

let running: Promise<ReconcileResult> | null = null;
let trailing: Promise<ReconcileResult> | null = null;

async function cancelPending(): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(NOTIFICATION_ID);
}

async function scheduleWithRetry(
  content: NotificationCopy,
  hour: number,
  minute: number
): Promise<void> {
  const request: Notifications.NotificationRequestInput = {
    identifier: NOTIFICATION_ID,
    content: {
      title: content.title,
      body: content.body,
      sound: 'default',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: ANDROID_CHANNEL_ID,
      delivery: 'bestEffort',
    },
  };
  try {
    await Notifications.scheduleNotificationAsync(request);
  } catch {
    await Notifications.scheduleNotificationAsync(request);
  }
}

function selectContent(profile: UserProfile, now: Date): NotificationCopy {
  if (profile.notificationPrivacy !== 'reading') return genericContent();
  try {
    const built = buildReadingContent(
      profile.lifePathNumber,
      now,
      profile.reminderHour,
      profile.reminderMinute
    );
    if (built.title.trim().length > 0 && built.body.trim().length > 0) return built;
  } catch {
    // Any reading path failure falls back to the generic template.
  }
  return genericContent();
}

async function runReconcile(): Promise<ReconcileResult> {
  let profile: UserProfile | null;
  try {
    profile = await profileRepository.getProfile();
  } catch {
    return { status: 'failed', reason: 'error' };
  }

  try {
    if (!profile) {
      await cancelPending();
      return { status: 'cancelled', reason: 'no-profile' };
    }

    if (!profile.reminderEnabled) {
      await cancelPending();
      return { status: 'cancelled', reason: 'disabled' };
    }

    const permission = await queryPermissionStatus();
    if (!permission.ok) return { status: 'failed', reason: 'error' };
    if (permission.status !== 'granted') {
      await cancelPending();
      return { status: 'cancelled', reason: 'permission-denied' };
    }

    const content = selectContent(profile, new Date());
    await ensureAndroidChannel();
    await cancelPending();
    await scheduleWithRetry(content, profile.reminderHour, profile.reminderMinute);
    return { status: 'scheduled', reason: 'scheduled' };
  } catch {
    return { status: 'failed', reason: 'error' };
  }
}

function startRun(): Promise<ReconcileResult> {
  let run: Promise<ReconcileResult>;
  run = runReconcile()
    .catch((): ReconcileResult => ({ status: 'failed', reason: 'error' }))
    .finally(() => {
      if (running === run) running = null;
    });
  running = run;
  return run;
}

/**
 * Owns the single pending daily reminder. Single flight with one trailing rerun:
 * callers always receive the result of a run started at or after their call.
 */
export const NotificationScheduler = {
  reconcile(): Promise<ReconcileResult> {
    if (trailing) return trailing;
    if (!running) return startRun();
    const base = running;
    trailing = base.then(() => {
      trailing = null;
      return startRun();
    });
    return trailing;
  },

  getPermissionStatus(): Promise<PermissionStatus> {
    return getPermissionStatus();
  },

  requestNotificationPermissions(): Promise<PermissionStatus> {
    return requestNotificationPermissions();
  },
};
