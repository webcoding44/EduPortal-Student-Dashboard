export type StudentRole = "Student";
export type SubjectTone = "pink" | "green" | "blue" | "purple" | "orange";
export type SubjectIcon = "code" | "globe" | "database" | "phone";
export type DayOfWeek = "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday";
export type SemesterId = "semester-1" | "semester-2" | "semester-3";
export type AssignmentStatus = "pending" | "submitted" | "overdue" | "graded";
export type ExamStatus = "scheduled" | "completed" | "cancelled";
export type ExamType = "midterm" | "end-term" | "practical" | "quiz";
export type AttendanceStatus = "present" | "late" | "absent" | "excused";
export type GradeLetter = "A" | "B" | "C" | "D";
export type FeeCategory = "tuition" | "laboratory";
export type FeeTransactionStatus = "paid" | "pending" | "failed";
export type ClassStatus = "active" | "completed";
export type LearningMaterialKind = "Slides" | "Reading" | "Worksheet" | "Video";

export interface StudentProfile {
  id: string;
  name: string;
  initials: string;
  role: StudentRole;
  studentNumber: string;
  email: string;
  program: string;
  academicYear: string;
  currentSemester: SemesterId;
  learningStreakDays: number;
}

export interface Teacher {
  id: string;
  name: string;
  email: string;
  department: string;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  credits: number;
  tone: SubjectTone;
  icon: SubjectIcon;
  color: string;
}

export interface ClassEnrollment {
  id: string;
  studentId: string;
  subjectId: string;
  teacherId: string;
  section: string;
  term: string;
  room: string;
}

export interface ClassSchedule {
  id: string;
  classId: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
}

export interface ClassLearningMaterial {
  id: string;
  title: string;
  kind: LearningMaterialKind;
  description: string;
  updatedAt: string;
}

export interface ClassAnnouncement {
  id: string;
  classId: string;
  teacherId: string;
  title: string;
  body: string;
  publishedAt: string;
}

export interface ClassContent {
  classId: string;
  description: string;
  status: ClassStatus;
  progress: number;
  enrolledStudents: number;
  materials: ClassLearningMaterial[];
  announcements: ClassAnnouncement[];
}

export interface Assignment {
  id: string;
  title: string;
  studentId: string;
  subjectId: string;
  teacherId: string;
  description: string;
  instructions: string;
  assignedAt: string;
  dueAt: string;
  maxScore: number;
  status: AssignmentStatus;
  submittedAt?: string;
  submissionNotes?: string;
  submissionFileName?: string;
  score?: number;
}

export interface Exam {
  id: string;
  title: string;
  subjectId: string;
  teacherId: string;
  startsAt: string;
  endsAt: string;
  room: string;
  examType: ExamType;
  instructions: string;
  status: ExamStatus;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string;
  classId: string;
  status: AttendanceStatus;
}

export interface AttendanceHoliday {
  id: string;
  date: string;
  title: string;
}

export interface LearningActivityRecord {
  id: string;
  studentId: string;
  date: string;
  minutes: number;
  lessonsCompleted: number;
}

export interface GradeResult {
  id: string;
  studentId: string;
  subjectId: string;
  semesterId: SemesterId;
  assignmentScore: number;
  assignmentMaxScore: number;
  examScore: number;
  examMaxScore: number;
  gradedAt: string;
}

export interface GradeScaleBand {
  grade: GradeLetter;
  minimumPercentage: number;
  performanceIndicator: string;
}

export interface SemesterPerformance {
  id: SemesterId;
  name: string;
  values: number[];
}

export interface FeeInvoice {
  id: string;
  studentId: string;
  description: string;
  category: FeeCategory;
  amount: number;
  dueAt: string;
}

export interface FeeTransaction {
  id: string;
  invoiceId: string;
  amount: number;
  paidAt: string;
  method: "bank-transfer" | "card" | "upi";
  reference: string;
  status: FeeTransactionStatus;
}

export interface Conversation {
  id: string;
  studentId: string;
  teacherId: string;
  subjectId: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  sentAt: string;
  readAt: string | null;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  publishedAt: string;
  authorTeacherId: string;
  color: string;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  readAt: string | null;
  color: string;
  href: string;
  relatedEntityId: string;
}

export interface SearchEntry {
  title: string;
  kind: string;
  href: string;
  description?: string;
  searchText?: string;
}
