import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

export const TRIAL_REMINDER_DELAY_SECONDS = 48 * 60 * 60; // 48 hours (Day 2)

if (Platform.OS !== 'web') {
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
    // Ignore handler setup errors in unsupported environments.
  }
}

export async function cancelTrialReminderNotifications(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    // Ignore cancellation errors.
  }
}

export interface TrialReminderContent {
  title: string;
  body: string;
}

/**
 * Schedules a single local reminder 48 hours after starting the 3-day annual trial.
 * Never throws so completed purchases are never blocked by notification permissions.
 */
export async function scheduleAnnualTrialReminder(
  content: TrialReminderContent
): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();

    const permission = await Notifications.requestPermissionsAsync();
    const granted = permission.granted || permission.status === 'granted';
    if (!granted) return false;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: content.title,
        body: content.body,
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: TRIAL_REMINDER_DELAY_SECONDS,
        repeats: false,
      },
    });
    return true;
  } catch {
    return false;
  }
}
