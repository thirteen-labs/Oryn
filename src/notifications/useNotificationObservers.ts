import { useEffect } from 'react';
import { AppState } from 'react-native';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';

import { DASHBOARD_ROUTE } from './constants';
import { NotificationScheduler } from './NotificationScheduler';

// Daily repeats share one request id, so the notification date is part of the key.
let lastHandledResponseKey: string | null = null;
let presentationInstalled = false;

function installPresentationHandler() {
  if (presentationInstalled) return;
  presentationInstalled = true;
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
  } catch {
    // A missing handler must never block app start.
  }
}

function handleResponse(response: Notifications.NotificationResponse | null) {
  if (!response) return;
  const { identifier } = response.notification.request;
  const key = `${identifier}:${response.notification.date}`;
  if (lastHandledResponseKey === key) return;
  lastHandledResponseKey = key;
  try {
    Notifications.clearLastNotificationResponse();
  } catch {
    // Clearing the stored response is best effort.
  }
  try {
    router.replace(DASHBOARD_ROUTE);
  } catch {
    // Navigation is best effort if the router is not ready.
  }
}

/** Launch, foreground, and tap handling for daily reminders (spec 0007 AC-4, AC-8). */
export function useNotificationObservers() {
  useEffect(() => {
    installPresentationHandler();
    void NotificationScheduler.reconcile();

    const appStateSubscription = AppState.addEventListener('change', (next) => {
      if (next === 'active') void NotificationScheduler.reconcile();
    });

    try {
      handleResponse(Notifications.getLastNotificationResponse());
    } catch {
      // No stored response is a normal launch.
    }

    let responseSubscription: ReturnType<
      typeof Notifications.addNotificationResponseReceivedListener
    > | null = null;
    try {
      responseSubscription = Notifications.addNotificationResponseReceivedListener(
        (response) => {
          handleResponse(response);
        }
      );
    } catch {
      // Live tap handling is best effort.
    }

    return () => {
      appStateSubscription.remove();
      responseSubscription?.remove();
    };
  }, []);
}
