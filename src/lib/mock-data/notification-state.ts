"use client";

import { useSyncExternalStore } from "react";
import { notifications } from "./communications";
import type { Notification } from "./types";
import { readLocalStorage, writeLocalStorage } from "@/lib/storage/local-storage";

const notificationStorageKey = "eduportal.mock-notification-state.v1";
const notificationStateEvent = "eduportal:notification-state-updated";

interface StoredNotificationState {
  readAtByNotificationId: Record<string, string>;
}

export interface NotificationStateSnapshot {
  records: Notification[];
  error: string | null;
}

const emptyNotificationState = (): StoredNotificationState => ({
  readAtByNotificationId: {},
});
const baseNotificationSnapshot: NotificationStateSnapshot = {
  records: notifications,
  error: null,
};
let notificationSnapshot = baseNotificationSnapshot;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidTimestamp(value: unknown): value is string {
  return typeof value === "string" && Number.isFinite(Date.parse(value));
}

function parseStoredNotificationState(value: unknown): StoredNotificationState {
  if (!isRecord(value) || !isRecord(value.readAtByNotificationId)) {
    throw new TypeError("Stored notification state must contain a read-state object");
  }

  const readAtByNotificationId: Record<string, string> = {};
  for (const [id, readAt] of Object.entries(value.readAtByNotificationId)) {
    const notification = notifications.find((item) => item.id === id);
    if (!notification || notification.readAt !== null || !isValidTimestamp(readAt)) {
      throw new TypeError(`Stored read state for notification ${id} is invalid`);
    }
    readAtByNotificationId[id] = readAt;
  }

  return { readAtByNotificationId };
}

function readStoredNotificationState(): StoredNotificationState {
  return (
    readLocalStorage(notificationStorageKey, parseStoredNotificationState) ??
    emptyNotificationState()
  );
}

function refreshNotificationSnapshot(): void {
  try {
    const state = readStoredNotificationState();
    notificationSnapshot = {
      records: notifications.map((notification) => {
        const readAt = state.readAtByNotificationId[notification.id];
        return notification.readAt === null && readAt
          ? { ...notification, readAt }
          : notification;
      }),
      error: null,
    };
  } catch (error) {
    notificationSnapshot = {
      records: notifications,
      error:
        error instanceof Error
          ? error.message
          : "Stored notification state could not be read.",
    };
  }
}

function notifyNotificationSnapshot(): void {
  window.dispatchEvent(new Event(notificationStateEvent));
}

function subscribeToNotifications(onStoreChange: () => void): () => void {
  const refreshAndNotify = () => {
    refreshNotificationSnapshot();
    onStoreChange();
  };
  refreshNotificationSnapshot();
  window.addEventListener(notificationStateEvent, refreshAndNotify);
  window.addEventListener("storage", refreshAndNotify);
  return () => {
    window.removeEventListener(notificationStateEvent, refreshAndNotify);
    window.removeEventListener("storage", refreshAndNotify);
  };
}

export function getNotificationSnapshot(): NotificationStateSnapshot {
  return notificationSnapshot;
}

export function getServerNotificationSnapshot(): NotificationStateSnapshot {
  return baseNotificationSnapshot;
}

export function useNotificationState(): NotificationStateSnapshot {
  return useSyncExternalStore(
    subscribeToNotifications,
    getNotificationSnapshot,
    getServerNotificationSnapshot,
  );
}

export function markNotificationRead(
  notificationId: string,
  readAt = new Date().toISOString(),
): boolean {
  const notification = notifications.find((item) => item.id === notificationId);
  if (!notification) throw new Error(`Unknown notification: ${notificationId}`);
  if (!isValidTimestamp(readAt)) throw new Error("The notification read time is invalid");

  const state = readStoredNotificationState();
  if (notification.readAt !== null || state.readAtByNotificationId[notificationId]) {
    return false;
  }

  state.readAtByNotificationId[notificationId] = readAt;
  writeLocalStorage(notificationStorageKey, state);
  refreshNotificationSnapshot();
  notifyNotificationSnapshot();
  return true;
}

export function markAllNotificationsRead(readAt = new Date().toISOString()): number {
  if (!isValidTimestamp(readAt)) throw new Error("The notification read time is invalid");

  const state = readStoredNotificationState();
  const unreadNotifications = notifications.filter(
    (notification) =>
      notification.readAt === null &&
      !state.readAtByNotificationId[notification.id],
  );
  if (!unreadNotifications.length) return 0;

  for (const notification of unreadNotifications) {
    state.readAtByNotificationId[notification.id] = readAt;
  }
  writeLocalStorage(notificationStorageKey, state);
  refreshNotificationSnapshot();
  notifyNotificationSnapshot();
  return unreadNotifications.length;
}
