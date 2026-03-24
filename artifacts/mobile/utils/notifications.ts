import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const MESSAGES = [
  {
    title: "Track your spending",
    body: "Don't forget to log today's expenses!",
  },
  {
    title: "Money check-in",
    body: "How are you doing with your budget today?",
  },
  {
    title: "Budget reminder",
    body: "A quick log keeps your finances on track!",
  },
  {
    title: "Daily finances",
    body: "Log your purchases before you forget them.",
  },
  {
    title: "Stay on budget",
    body: "Check in and record any spending from today.",
  },
];

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

export async function scheduleDailyReminder(): Promise<void> {
  if (Platform.OS === "web") return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    const msg = MESSAGES[Math.floor(Math.random() * MESSAGES.length)];
    const hour = Math.floor(Math.random() * 11) + 9;
    const minute = Math.floor(Math.random() * 60);
    await Notifications.scheduleNotificationAsync({
      content: {
        title: msg.title,
        body: msg.body,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });
  } catch (e) {
  }
}

export async function cancelDailyReminder(): Promise<void> {
  if (Platform.OS === "web") return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (e) {
  }
}
