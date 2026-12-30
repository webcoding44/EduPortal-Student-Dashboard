import {
  BookOpen,
  CalendarDays,
  ChartColumn,
  CircleCheck,
  FileText,
  House,
  Mail,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  label: string;
  icon: LucideIcon;
  target: string | null;
  badge?: number;
};

export const navItems: NavItem[] = [
  { label: "Dashboard", icon: House, target: null },
  { label: "My Classes", icon: BookOpen, target: "classes" },
  { label: "Assignments", icon: FileText, target: "assignments" },
  { label: "Exams", icon: CalendarDays, target: "exams" },
  { label: "Attendance", icon: CircleCheck, target: "attendance" },
  { label: "Grades", icon: ChartColumn, target: "performance" },
  { label: "Fees", icon: Wallet, target: "fees" },
  { label: "Messages", icon: Mail, target: null, badge: 2 },
];

export const schedule = [
  { time: "09:00 AM", subject: "Data Structures", color: "#ec3b78" },
  { time: "11:00 AM", subject: "Web Development", color: "#3a6df0" },
  { time: "02:00 PM", subject: "Database Systems", color: "#1fa971" },
];

export const quotes = [
  "Consistency leads to progress.",
  "Small steps every day build big success.",
  "Learn today, lead tomorrow.",
  "Discipline beats motivation.",
];

export const classes = [
  {
    subject: "Data Structures",
    teacher: "Ms. Neha Verma",
    room: "Lab 1",
    time: "09:00 AM – 10:00 AM",
    icon: "code",
    tone: "pink",
  },
  {
    subject: "Web Development",
    teacher: "Ms. Rohit Mehta",
    room: "Lab 3",
    time: "10:15 AM – 11:15 AM",
    icon: "globe",
    tone: "blue",
  },
  {
    subject: "Database Systems",
    teacher: "Dr. Priya Nair",
    room: "Lab 2",
    time: "12:00 PM – 01:00 PM",
    icon: "database",
    tone: "green",
  },
  {
    subject: "Mobile App Development",
    teacher: "Mr. Karan Shah",
    room: "Lab 4",
    time: "02:00 PM – 03:00 PM",
    icon: "phone",
    tone: "orange",
  },
] as const;

export const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];

export type Grades = { A: number; B: number; C: number; D: number };

export const semesters: { name: string; values: number[]; grades: Grades }[] = [
  { name: "Semester 1", values: [22, 38, 56, 70, 68, 85], grades: { A: 2, B: 3, C: 1, D: 0 } },
  { name: "Semester 2", values: [48, 55, 52, 66, 74, 80], grades: { A: 3, B: 2, C: 1, D: 0 } },
  { name: "Semester 3", values: [60, 64, 72, 78, 86, 92], grades: { A: 4, B: 2, C: 0, D: 0 } },
];

export const announcements = [
  {
    title: "Holiday on 28th Aug 2026",
    body: "School will remain closed on account of Sports Day.",
    date: "24 Aug",
    color: "#ec3b78",
  },
  {
    title: "Project Submission Deadline",
    body: "Final year project submission is extended to 5th Sept.",
    date: "22 Aug",
    color: "#3a6df0",
  },
  {
    title: "Tech Talk: Career in Software Development",
    body: "Join the live session on 30th Aug at 11 AM.",
    date: "22 Aug",
    color: "#f5a524",
  },
];

export const notifications = [
  { title: "Assignment graded", body: "Web Development — Project 2: 18/20", time: "5 min ago", color: "#1fa971" },
  { title: "Exam timetable released", body: "Mid-term exams start on 2 Sept", time: "1 hr ago", color: "#7a4fd6" },
  { title: "New message", body: "Ms. Neha Verma shared lecture notes", time: "3 hrs ago", color: "#3a6df0" },
];

export const searchIndex = [
  { title: "Data Structures", kind: "Class", target: "classes" },
  { title: "Web Development", kind: "Class", target: "classes" },
  { title: "Database Systems", kind: "Class", target: "classes" },
  { title: "Mobile App Development", kind: "Class", target: "classes" },
  { title: "Pending assignments", kind: "Assignments", target: "assignments" },
  { title: "Overdue assignments", kind: "Assignments", target: "assignments" },
  { title: "Mid-term exams", kind: "Exams", target: "exams" },
  { title: "Attendance report", kind: "Attendance", target: "attendance" },
  { title: "Performance overview", kind: "Grades", target: "performance" },
  { title: "Fee payment status", kind: "Fees", target: "fees" },
  { title: "Announcements", kind: "Notice", target: "announcements" },
  { title: "Quick actions", kind: "Shortcuts", target: "quick-actions" },
];
