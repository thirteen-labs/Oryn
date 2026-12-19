import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import {
  AndroidImportance,
  AndroidNotificationVisibility,
  IosAuthorizationStatus,
} from 'expo-notifications';

import { ANDROID_CHANNEL_ID, ANDROID_CHANNEL_NAME } from './constants';

export type PermissionStatus = 'granted' | 'denied' | 'undetermined';

/** Creates the Android reminder channel before any permission prompt. */
export async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
    name: ANDROID_CHANNEL_NAME,
    importance: AndroidImportance.DEFAULT,
    lockscreenVisibility: AndroidNotificationVisibility.PUBLIC,
    sound: 'default',
    enableVibrate: true,
  });
}

/** Maps an OS permission response with the spec 0007 truth table. */
export function mapPermissionStatus(
  response: Notifications.NotificationPermissionsStatus
): PermissionStatus {
  if (response.granted) return 'granted';

  const iosStatus = response.ios?.status;
  if (iosStatus !== undefined) {
    if (
      iosStatus === IosAuthorizationStatus.AUTHORIZED ||
      iosStatus === IosAuthorizationStatus.PROVISIONAL ||
      iosStatus === IosAuthorizationStatus.EPHEMERAL
    ) {
      return 'granted';
    }
    if (iosStatus === IosAuthorizationStatus.NOT_DETERMINED) {
      return 'undetermined';
    }
    if (iosStatus === IosAuthorizationStatus.DENIED) {
      return 'denied';
    }
  }

  if (response.status === 'undetermined') return 'undetermined';
  if (response.status === 'denied') return 'denied';
  return 'denied';
}

/** Internal query that keeps an OS error separate so reconcile never cancels on it. */
export async function queryPermissionStatus(): Promise<
  { ok: true; status: PermissionStatus } | { ok: false }
> {
  try {
    const response = await Notifications.getPermissionsAsync();
    return { ok: true, status: mapPermissionStatus(response) };
  } catch {
    return { ok: false };
  }
}

export async function getPermissionStatus(): Promise<PermissionStatus> {
  const result = await queryPermissionStatus();
  return result.ok ? result.status : 'undetermined';
}

export async function requestNotificationPermissions(): Promise<PermissionStatus> {
  try {
    await ensureAndroidChannel();
    const response = await Notifications.requestPermissionsAsync();
    return mapPermissionStatus(response);
  } catch {
    return 'denied';
  }
}
