# expo-notifications landscape — SDK 58 (research cache, 2026-12-18)

Sources (all official):
- D = https://docs.expo.dev/versions/v58.0.0/sdk/notifications/ (v58 reference, mod. date Nov 02 2026)
- C = https://github.com/expo/expo/blob/sdk-58/packages/expo-notifications/CHANGELOG.md (raw: raw.githubusercontent.com/expo/expo/sdk-58/packages/expo-notifications/CHANGELOG.md)
- R = https://github.com/expo/expo/tree/main/packages/expo-notifications (README)

## 1. Scheduling a recurring daily local notification
- `Notifications.scheduleNotificationAsync(request: NotificationRequestInput)` where request = `{ identifier?: string, content: NotificationContentInput, trigger: NotificationTriggerInput }`. Returns `Promise<string>` (the identifier to cancel with later). (D)
- Passing your own `identifier` is supported → single fixed identifier pattern works. (D, NotificationRequestInput type)
- Daily trigger: `trigger = { type: Notifications.SchedulableTriggerInputTypes.DAILY /* "daily" */, hour: number, minute: number, channelId?: string, delivery?: 'bestEffort'|'alarmClock' }`. "will cause the notification to be delivered once per day when the hour and minute date components match". Supported Android + iOS. (D, DailyTriggerInput)
- Calendar alternative: `SchedulableTriggerInputTypes.CALENDAR` ("calendar") → maps to iOS `UNCalendarNotificationTrigger`, **iOS only**, has optional `timezone` field, `repeats` flag. Not usable for cross-platform daily. (D, CalendarTriggerInput)
- Cancel: `cancelScheduledNotificationAsync(identifier)` and `cancelAllScheduledNotificationsAsync()`. (D)
- List: `getAllScheduledNotificationsAsync(): Promise<NotificationRequest[]>`. (D)
- Verify next fire: `getNextTriggerDateAsync(trigger)` → Unix ms or null. (D)
- Updating content of an already-scheduled notification: docs document NO in-place update API and do NOT state whether rescheduling with the same identifier replaces or duplicates. Not confirmed either way → cancel + reschedule is the safe documented pattern. (D — absence of documentation)

## 2. Expo Go support (SDK 58)
- Official note on the v58 page: "Push notifications (remote notifications) functionality provided by expo-notifications is unavailable in Expo Go on Android from SDK 53. A development build is required to use push notifications. **Local notifications (in-app notifications) remain available in Expo Go.**" (D)
- Changelog 55.0.0: "[android] throw instead of logging a warning when attempting to use push notifications with Expo Go". (C)
- Changelog 58.0.0 and 58.1.7 fix crashes "importing expo-notifications … in Expo Go" → module is present/usable in Expo Go SDK 58. (C)
- For anything beyond local scheduling (e.g., push tokens): dev build via `npx expo run:ios` / `npx expo run:android` or EAS Build. (D, installation section)

## 3. Android persistence
- "On Android, this module requires permission to subscribe to the device boot. It's used to set up scheduled notifications when the device (re)starts. The RECEIVE_BOOT_COMPLETED permission is added automatically through the library's AndroidManifest.xml." → scheduled local notifications restored after reboot. (D)
- Historical: "Added support for restoring scheduled notifications alarms on Android after an app is updated" (changelog 0.8.0). (C)
- Exact timing: default `delivery: 'bestEffort'` = `setExactAndAllowWhileIdle()`; "Some OEM Android builds defer these alarms by minutes to save battery. Without the exact alarm permission, the system may deliver the notification later than requested." New in SDK 58: `delivery: 'alarmClock'` = `setAlarmClock()` (not deferred, shows alarm icon, needs SCHEDULE_EXACT_ALARM/USE_EXACT_ALARM on Android 12+). (D, NotificationDelivery; C 58.0.0)
- Android 12+: `<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM"/>` may be needed for exact-time triggers; Android 14+ denies it by default for new installs; check/request via `getExactAlarmPermissionsAsync()` / `requestExactAlarmPermissionsAsync()` (added 58.1.1). (D; C 58.1.1)
- Process-kill persistence: not explicitly stated in docs (scheduling is native-side; no JS needed to fire). Marked unconfirmed-by-docs, though implied by native alarm scheduling + boot restore.

## 4. Permissions, channels, config, handler
- `getPermissionsAsync()` → NotificationPermissionsStatus; `requestPermissionsAsync(permissions?: NotificationPermissionsRequest)` with optional iOS scope `{ ios: { allowAlert, allowBadge, allowSound } }`. No handler/deferred-callback parameter. iOS: rely on `ios.status` (`IosAuthorizationStatus`), root `status` is coarse. (D)
- Android 13+ (API 33): OS permission prompt "will not appear until at least one notification channel is created. The setNotificationChannelAsync must be called before getDevicePushTokenAsync or getExpoPushTokenAsync". Example channel: `setNotificationChannelAsync('id', { name, importance: Notifications.AndroidImportance.MAX, vibrationPattern, lightColor })`. (D)
- No default channel is created by the library; config plugin `defaultChannel` (Android) sets default channel for FCMv1 push only. Create your own channel for local notifications. (D)
- Config plugin (app.json `plugins: [["expo-notifications", {...}]]`): `icon` (Android 96x96 white png), `largeIcon` (Android, NEW in 58.0.0), `color` (default #ffffff), `defaultChannel` (Android), `sounds[]`, `enableRemoteNotifications` (iOS, default true; set false for local-only apps → no APNs entitlement; added 58.1.0), `enableBackgroundRemoteNotifications` (iOS, default false → UIBackgroundModes remote-notification). (D; C 58.0.0/58.1.0)
- Foreground handler: `Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }) })`. `shouldShowAlert` deprecated (0.31.0, SDK 52) in favor of shouldShowBanner/shouldShowList. Handler must respond within 3s. (D; C 0.31.0)
- SDK 58 BREAKING (58.0.0): foreground notifications are now SHOWN by default unless app sets a handler asking otherwise; a handler that doesn't answer in 3s no longer drops the notification. `setNotificationHandler(null)` reverts to not showing. (C 58.0.0)

## 5. Timezone / DST / migration notes
- DAILY trigger has NO timezone field; SDK 58 docs never state which timezone hour/minute are evaluated in, nor DST or device-timezone-change behavior → UNCONFIRMED from official docs. Only CALENDAR trigger (iOS) exposes `timezone`. Practical check available: `getNextTriggerDateAsync`. (D — absence)
- SDK 58 (58.0.0) expo-notifications breaking: foreground-default behavior (above); Android FCM dataString can no longer override derived data. 58.1.11: `[iOS] Breaking change: Notification.date is now in milliseconds since Unix epoch` (was seconds). (C)
- SDK 58 new features: `delivery` option on Date/Daily/Weekly/Monthly/Yearly triggers; exact-alarm permission APIs; `largeIcon`; `enableRemoteNotifications`; threadIdentifier grouping (iOS+Android); `image` content field (58.1.12). (C)
- SDK 57 (57.0.0–57.0.8): "does not introduce any user-facing changes" for expo-notifications. (C)
- Recommended version on v58 docs: `expo-notifications ~58.1.12`. (D)

## Practical pattern for this project (local daily, fixed id, no push)
1. `await Notifications.cancelScheduledNotificationAsync(FIXED_ID)` (ignore errors) before rescheduling.
2. `await Notifications.scheduleNotificationAsync({ identifier: FIXED_ID, content: {...}, trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: 'your-channel' } })`.
3. Guard with `getPermissionsAsync()` → `requestPermissionsAsync()`; on Android call `setNotificationChannelAsync` first.
4. Set `setNotificationHandler` for foreground display; for local-only apps set config-plugin `enableRemoteNotifications: false` (skips APNs entitlement).
5. Works in Expo Go for local notifications; dev build needed only if push tokens are ever required.
