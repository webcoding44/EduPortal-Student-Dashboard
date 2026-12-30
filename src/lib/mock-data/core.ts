import type {
  ClassEnrollment,
  ClassSchedule,
  DayOfWeek,
  LearningActivityRecord,
  StudentProfile,
  Subject,
  Teacher,
} from "./types";

export const MOCK_TODAY = "2026-12-30";
export const MOCK_NOW = "2026-12-30T03:30:00Z";

export const studentProfile: StudentProfile = {
  id: "student-aarav-sharma",
  name: "Aarav Sharma",
  initials: "AS",
  role: "Student",
  studentNumber: "EP-2026-0418",
  email: "aarav.sharma@student.eduportal.example",
  program: "B.Sc. Computer Science",
  academicYear: "2026–27",
  currentSemester: "semester-3",
  learningStreakDays: 12,
};

export const learningActivities: LearningActivityRecord[] = [
  { id: "activity-2026-12-24", studentId: studentProfile.id, date: "2026-12-24", minutes: 25, lessonsCompleted: 1 },
  { id: "activity-2026-12-25", studentId: studentProfile.id, date: "2026-12-25", minutes: 40, lessonsCompleted: 2 },
  { id: "activity-2026-12-26", studentId: studentProfile.id, date: "2026-12-26", minutes: 20, lessonsCompleted: 1 },
  { id: "activity-2026-12-27", studentId: studentProfile.id, date: "2026-12-27", minutes: 15, lessonsCompleted: 1 },
  { id: "activity-2026-12-28", studentId: studentProfile.id, date: "2026-12-28", minutes: 45, lessonsCompleted: 2 },
  { id: "activity-2026-12-29", studentId: studentProfile.id, date: "2026-12-29", minutes: 35, lessonsCompleted: 1 },
  { id: "activity-2026-12-30", studentId: studentProfile.id, date: "2026-12-30", minutes: 60, lessonsCompleted: 3 },
];

export const teachers: Teacher[] = [
  {
    id: "teacher-neha-verma",
    name: "Ms. Neha Verma",
    email: "neha.verma@eduportal.example",
    department: "Computer Science",
  },
  {
    id: "teacher-rohit-mehta",
    name: "Mr. Rohit Mehta",
    email: "rohit.mehta@eduportal.example",
    department: "Web Technologies",
  },
  {
    id: "teacher-priya-nair",
    name: "Dr. Priya Nair",
    email: "priya.nair@eduportal.example",
    department: "Information Systems",
  },
  {
    id: "teacher-karan-shah",
    name: "Mr. Karan Shah",
    email: "karan.shah@eduportal.example",
    department: "Mobile Computing",
  },
];

export const subjects: Subject[] = [
  {
    id: "subject-data-structures",
    code: "CS301",
    name: "Data Structures",
    credits: 4,
    tone: "pink",
    icon: "code",
    color: "#ec3b78",
  },
  {
    id: "subject-web-development",
    code: "CS305",
    name: "Web Development",
    credits: 4,
    tone: "blue",
    icon: "globe",
    color: "#3a6df0",
  },
  {
    id: "subject-database-systems",
    code: "CS307",
    name: "Database Systems",
    credits: 3,
    tone: "green",
    icon: "database",
    color: "#1fa971",
  },
  {
    id: "subject-mobile-app-development",
    code: "CS309",
    name: "Mobile App Development",
    credits: 3,
    tone: "orange",
    icon: "phone",
    color: "#f08a24",
  },
  {
    id: "subject-programming-fundamentals",
    code: "CS101",
    name: "Programming Fundamentals",
    credits: 4,
    tone: "purple",
    icon: "code",
    color: "#7a4fd6",
  },
];

export const classEnrollments: ClassEnrollment[] = [
  {
    id: "class-data-structures-sem3",
    studentId: studentProfile.id,
    subjectId: "subject-data-structures",
    teacherId: "teacher-neha-verma",
    section: "BSc CS · Section A",
    term: "Semester 3",
    room: "Lab 1",
  },
  {
    id: "class-web-development-sem3",
    studentId: studentProfile.id,
    subjectId: "subject-web-development",
    teacherId: "teacher-rohit-mehta",
    section: "BSc CS · Section A",
    term: "Semester 3",
    room: "Lab 3",
  },
  {
    id: "class-database-systems-sem3",
    studentId: studentProfile.id,
    subjectId: "subject-database-systems",
    teacherId: "teacher-priya-nair",
    section: "BSc CS · Section A",
    term: "Semester 3",
    room: "Lab 2",
  },
  {
    id: "class-mobile-app-development-sem3",
    studentId: studentProfile.id,
    subjectId: "subject-mobile-app-development",
    teacherId: "teacher-karan-shah",
    section: "BSc CS · Section A",
    term: "Semester 3",
    room: "Lab 4",
  },
  {
    id: "class-programming-fundamentals-sem1",
    studentId: studentProfile.id,
    subjectId: "subject-programming-fundamentals",
    teacherId: "teacher-neha-verma",
    section: "BSc CS · Section A",
    term: "Semester 1",
    room: "Lab 1",
  },
];

const weeklyClassTimes: Record<DayOfWeek, Array<[string, string, string]>> = {
  Monday: [
    ["class-programming-fundamentals-sem1", "08:00", "09:00"],
    ["class-data-structures-sem3", "09:00", "10:00"],
    ["class-web-development-sem3", "11:00", "12:00"],
  ],
  Tuesday: [
    ["class-database-systems-sem3", "09:00", "10:00"],
    ["class-mobile-app-development-sem3", "11:00", "12:00"],
  ],
  Wednesday: [
    ["class-data-structures-sem3", "09:00", "10:00"],
    ["class-web-development-sem3", "10:15", "11:15"],
    ["class-database-systems-sem3", "12:00", "13:00"],
    ["class-mobile-app-development-sem3", "14:00", "15:00"],
  ],
  Thursday: [
    ["class-web-development-sem3", "10:15", "11:15"],
    ["class-mobile-app-development-sem3", "14:00", "15:00"],
  ],
  Friday: [
    ["class-data-structures-sem3", "09:00", "10:00"],
    ["class-database-systems-sem3", "12:00", "13:00"],
  ],
};

export const classSchedules: ClassSchedule[] = (
  Object.entries(weeklyClassTimes) as Array<[DayOfWeek, Array<[string, string, string]>]>
).flatMap(([dayOfWeek, entries]) =>
  entries.map(([classId, startTime, endTime], index) => ({
    id: `schedule-${dayOfWeek.toLowerCase()}-${index + 1}`,
    classId,
    dayOfWeek,
    startTime,
    endTime,
  })),
);

export const motivationalQuotes = [
  "Consistency leads to progress.",
  "Small steps every day build big success.",
  "Learn today, lead tomorrow.",
  "Discipline beats motivation.",
];
