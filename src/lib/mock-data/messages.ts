import { studentProfile } from "./core";
import type { Conversation, Message } from "./types";

export const conversations: Conversation[] = [
  {
    id: "conversation-neha-verma",
    studentId: studentProfile.id,
    teacherId: "teacher-neha-verma",
    subjectId: "subject-data-structures",
  },
  {
    id: "conversation-rohit-mehta",
    studentId: studentProfile.id,
    teacherId: "teacher-rohit-mehta",
    subjectId: "subject-web-development",
  },
];

export const messages: Message[] = [
  {
    id: "message-neha-notes",
    conversationId: "conversation-neha-verma",
    senderId: "teacher-neha-verma",
    body: "I shared the graph traversal notes from today's lesson.",
    sentAt: "2026-12-30T03:15:00Z",
    readAt: null,
  },
  {
    id: "message-aarav-thanks",
    conversationId: "conversation-neha-verma",
    senderId: studentProfile.id,
    body: "Thank you, ma'am. I'll review them before the exam.",
    sentAt: "2026-12-30T03:18:00Z",
    readAt: null,
  },
  {
    id: "message-neha-practice",
    conversationId: "conversation-neha-verma",
    senderId: "teacher-neha-verma",
    body: "Please also complete the shortest-path practice questions.",
    sentAt: "2026-12-30T03:25:00Z",
    readAt: null,
  },
  {
    id: "message-rohit-review",
    conversationId: "conversation-rohit-mehta",
    senderId: "teacher-rohit-mehta",
    body: "Your accessibility audit feedback is available in Assignments.",
    sentAt: "2026-12-29T08:20:00Z",
    readAt: "2026-12-29T09:10:00Z",
  },
];
