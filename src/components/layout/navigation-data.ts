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
import {
  announcements,
  assignments,
  exams,
  getClassCatalog,
  subjects,
  teachers,
  type SearchEntry,
} from "@/lib/mock-data";

const subjectsById = new Map(subjects.map((subject) => [subject.id, subject]));
const teachersById = new Map(teachers.map((teacher) => [teacher.id, teacher]));

function getSubjectName(subjectId: string): string {
  const subject = subjectsById.get(subjectId);
  if (!subject) throw new Error(`Unknown subject in global search: ${subjectId}`);
  return subject.name;
}

function getTeacherName(teacherId: string): string {
  const teacher = teachersById.get(teacherId);
  if (!teacher) throw new Error(`Unknown teacher in global search: ${teacherId}`);
  return teacher.name;
}

export interface NavItem {
  label: string;
  icon: LucideIcon;
  href: string;
  badge?: number;
}

export const navItems: NavItem[] = [
  { label: "Dashboard", icon: House, href: "/" },
  { label: "My Classes", icon: BookOpen, href: "/classes" },
  { label: "Assignments", icon: FileText, href: "/assignments" },
  { label: "Exams", icon: CalendarDays, href: "/exams" },
  { label: "Attendance", icon: CircleCheck, href: "/attendance" },
  { label: "Grades", icon: ChartColumn, href: "/grades" },
  { label: "Fees", icon: Wallet, href: "/fees" },
  { label: "Messages", icon: Mail, href: "/messages" },
];

export const searchIndex: SearchEntry[] = [
  ...getClassCatalog().map((classItem) => ({
    title: classItem.subject.name,
    kind: "Class",
    description: `${classItem.subject.code} · ${classItem.enrollment.term}`,
    searchText: `${classItem.subject.name} ${classItem.subject.code} ${classItem.enrollment.term} ${classItem.teacher.name} ${classItem.content.description}`,
    href: `/classes/${classItem.id}`,
  })),
  ...assignments.map((assignment) => ({
    title: assignment.title,
    kind: "Assignment",
    description: `${getSubjectName(assignment.subjectId)} · ${getTeacherName(assignment.teacherId)}`,
    searchText: `${assignment.title} ${assignment.description} ${assignment.instructions} ${getSubjectName(assignment.subjectId)} ${getTeacherName(assignment.teacherId)}`,
    href: `/assignments/${assignment.id}`,
  })),
  ...exams.map((exam) => ({
    title: exam.title,
    kind: "Exam",
    description: `${getSubjectName(exam.subjectId)} · ${getTeacherName(exam.teacherId)}`,
    searchText: `${exam.title} ${exam.instructions} ${getSubjectName(exam.subjectId)} ${getTeacherName(exam.teacherId)} ${exam.examType}`,
    href: `/exams/${exam.id}`,
  })),
  ...announcements.map((announcement) => ({
    title: announcement.title,
    kind: "Announcement",
    description: getTeacherName(announcement.authorTeacherId),
    searchText: `${announcement.title} ${announcement.body} ${getTeacherName(announcement.authorTeacherId)}`,
    href: "/#announcements",
  })),
  { title: "Attendance report", kind: "Attendance", href: "/attendance" },
  { title: "Performance overview", kind: "Grades", href: "/grades" },
  { title: "Fee payment status", kind: "Fees", href: "/fees" },
  { title: "Quick actions", kind: "Shortcuts", href: "/#quick-actions" },
];
