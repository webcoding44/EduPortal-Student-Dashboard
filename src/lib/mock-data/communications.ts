import type { Announcement, Notification } from "./types";

export const announcements: Announcement[] = [
  {
    id: "announcement-winter-break",
    title: "Winter break schedule",
    body: "The campus will close early on 31 December. Classes resume on 4 January.",
    publishedAt: "2026-12-29T08:00:00Z",
    authorTeacherId: "teacher-neha-verma",
    color: "#ec3b78",
  },
  {
    id: "announcement-project-deadline",
    title: "Project Submission Deadline",
    body: "The Web Development portfolio is due by 7 January at 5:00 PM.",
    publishedAt: "2026-12-28T10:30:00Z",
    authorTeacherId: "teacher-rohit-mehta",
    color: "#3a6df0",
  },
  {
    id: "announcement-career-talk",
    title: "Tech Talk: Careers in Software Development",
    body: "Join the student session on 5 January at 11:00 AM in the auditorium.",
    publishedAt: "2026-12-26T07:45:00Z",
    authorTeacherId: "teacher-karan-shah",
    color: "#f5a524",
  },
];

export const notifications: Notification[] = [
  {
    id: "notification-assignment-graded",
    title: "Assignment graded",
    body: "Web Development — Accessibility Audit: 18/20",
    createdAt: "2026-12-30T03:25:00Z",
    readAt: null,
    color: "#1fa971",
    href: "/assignments/assignment-web-accessibility-audit",
    relatedEntityId: "assignment-web-accessibility-audit",
  },
  {
    id: "notification-exam-schedule",
    title: "Exam timetable released",
    body: "Semester 3 examinations begin on 8 January.",
    createdAt: "2026-12-30T02:30:00Z",
    readAt: null,
    color: "#7a4fd6",
    href: "/exams/exam-data-structures",
    relatedEntityId: "exam-data-structures",
  },
  {
    id: "notification-new-message",
    title: "New message",
    body: "Ms. Neha Verma shared Data Structures lecture notes.",
    createdAt: "2026-12-30T00:30:00Z",
    readAt: null,
    color: "#3a6df0",
    href: "/messages",
    relatedEntityId: "conversation-neha-verma",
  },
];
