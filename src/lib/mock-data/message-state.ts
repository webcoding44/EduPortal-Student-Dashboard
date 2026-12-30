"use client";

import { useSyncExternalStore } from "react";
import { studentProfile } from "./core";
import { conversations, messages } from "./messages";
import type { Message } from "./types";
import { readLocalStorage, writeLocalStorage } from "@/lib/storage/local-storage";

const messageStorageKey = "eduportal.mock-messages.v1";
const messageStateEvent = "eduportal:message-state-updated";

interface StoredMessageState {
  sentMessages: Message[];
  readAtByMessageId: Record<string, string>;
}

const emptyMessageState = (): StoredMessageState => ({
  sentMessages: [],
  readAtByMessageId: {},
});

const baseMessageSnapshot = messages;
let messageSnapshot = baseMessageSnapshot;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidTimestamp(value: unknown): value is string {
  return typeof value === "string" && Number.isFinite(Date.parse(value));
}

function parseStoredMessageState(value: unknown): StoredMessageState {
  if (!isRecord(value)) throw new TypeError("Stored message state must be an object");
  if (!Array.isArray(value.sentMessages) || !isRecord(value.readAtByMessageId)) {
    throw new TypeError("Stored message state is incomplete");
  }

  const conversationIds = new Set(
    conversations
      .filter((conversation) => conversation.studentId === studentProfile.id)
      .map((conversation) => conversation.id),
  );
  const knownMessageIds = new Set(messages.map((message) => message.id));
  const sentIds = new Set<string>();
  const sentMessages = value.sentMessages.map((record, index): Message => {
    if (!isRecord(record)) throw new TypeError(`Stored message ${index + 1} is invalid`);
    const { id, conversationId, senderId, body, sentAt, readAt } = record;
    if (
      typeof id !== "string" ||
      !id.trim() ||
      knownMessageIds.has(id) ||
      sentIds.has(id) ||
      typeof conversationId !== "string" ||
      !conversationIds.has(conversationId) ||
      senderId !== studentProfile.id ||
      typeof body !== "string" ||
      !body.trim() ||
      body.length > 2000 ||
      !isValidTimestamp(sentAt) ||
      readAt !== null
    ) {
      throw new TypeError(`Stored message ${index + 1} is invalid`);
    }
    sentIds.add(id);
    return { id, conversationId, senderId, body, sentAt, readAt };
  });

  const readAtByMessageId: Record<string, string> = {};
  for (const [id, readAt] of Object.entries(value.readAtByMessageId)) {
    const message = messages.find((item) => item.id === id);
    if (
      !message ||
      message.senderId === studentProfile.id ||
      message.readAt !== null ||
      !isValidTimestamp(readAt)
    ) {
      throw new TypeError(`Stored read state for message ${id} is invalid`);
    }
    readAtByMessageId[id] = readAt;
  }

  return { sentMessages, readAtByMessageId };
}

function readStoredMessageState(): StoredMessageState {
  return readLocalStorage(messageStorageKey, parseStoredMessageState) ?? emptyMessageState();
}

function mergeMessages(state: StoredMessageState): Message[] {
  const initialMessages = messages.map((message) => {
    const readAt = state.readAtByMessageId[message.id];
    return message.readAt === null && readAt ? { ...message, readAt } : message;
  });

  return [...initialMessages, ...state.sentMessages].sort(
    (left, right) => Date.parse(left.sentAt) - Date.parse(right.sentAt),
  );
}

function refreshMessageSnapshot(): void {
  messageSnapshot = mergeMessages(readStoredMessageState());
}

function notifyMessageSnapshot(): void {
  window.dispatchEvent(new Event(messageStateEvent));
}

function subscribeToMessages(onStoreChange: () => void): () => void {
  const refreshAndNotify = () => {
    refreshMessageSnapshot();
    onStoreChange();
  };
  refreshMessageSnapshot();
  window.addEventListener(messageStateEvent, refreshAndNotify);
  window.addEventListener("storage", refreshAndNotify);
  return () => {
    window.removeEventListener(messageStateEvent, refreshAndNotify);
    window.removeEventListener("storage", refreshAndNotify);
  };
}

export function getMessageSnapshot(): Message[] {
  return messageSnapshot;
}

export function getServerMessageSnapshot(): Message[] {
  return baseMessageSnapshot;
}

export function useMessageRecords(): Message[] {
  return useSyncExternalStore(
    subscribeToMessages,
    getMessageSnapshot,
    getServerMessageSnapshot,
  );
}

export function markConversationRead(
  conversationId: string,
  readAt = new Date().toISOString(),
): void {
  const conversation = conversations.find(
    (item) => item.id === conversationId && item.studentId === studentProfile.id,
  );
  if (!conversation) throw new Error("This conversation is not available to the current student");
  if (!isValidTimestamp(readAt)) throw new Error("The message read time is invalid");

  const state = readStoredMessageState();
  const unreadReceived = messages.filter(
    (message) =>
      message.conversationId === conversationId &&
      message.senderId === conversation.teacherId &&
      message.readAt === null &&
      !state.readAtByMessageId[message.id],
  );
  if (!unreadReceived.length) return;

  for (const message of unreadReceived) {
    state.readAtByMessageId[message.id] = readAt;
  }
  writeLocalStorage(messageStorageKey, state);
  refreshMessageSnapshot();
  notifyMessageSnapshot();
}

export function sendMockMessage(
  conversationId: string,
  body: string,
  sentAt = new Date().toISOString(),
): Message {
  const conversation = conversations.find(
    (item) => item.id === conversationId && item.studentId === studentProfile.id,
  );
  if (!conversation) throw new Error("This conversation is not available to the current student");

  const normalizedBody = body.trim();
  if (!normalizedBody) throw new Error("Write a message before sending");
  if (normalizedBody.length > 2000) throw new Error("Messages must be 2,000 characters or fewer");
  if (!isValidTimestamp(sentAt)) throw new Error("The message time is invalid");

  const state = readStoredMessageState();
  const usedIds = new Set([
    ...messages.map((message) => message.id),
    ...state.sentMessages.map((message) => message.id),
  ]);
  const baseId = `message-${conversationId}-sent-${Date.parse(sentAt).toString(36)}`;
  let id = baseId;
  let suffix = 1;
  while (usedIds.has(id)) {
    suffix += 1;
    id = `${baseId}-${suffix}`;
  }

  const sentMessage: Message = {
    id,
    conversationId,
    senderId: studentProfile.id,
    body: normalizedBody,
    sentAt,
    readAt: null,
  };
  state.sentMessages.push(sentMessage);
  writeLocalStorage(messageStorageKey, state);
  refreshMessageSnapshot();
  notifyMessageSnapshot();
  return sentMessage;
}
