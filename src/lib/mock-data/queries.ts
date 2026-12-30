import {
  assignments,
  attendanceRecords,
  exams,
  gradeScale,
  gradeResults,
  gradeWeights,
  semesterPerformance,
} from "./academic";
import { classContent } from "./class-content";
import {
  classEnrollments,
  classSchedules,
  learningActivities,
  MOCK_NOW,
  MOCK_TODAY,
  studentProfile,
  subjects,
  teachers,
} from "./core";
import { feeCurrency, feeInvoices, feeTransactions } from "./finance";
import { conversations, messages } from "./messages";
import type {
  AssignmentStatus,
  Assignment,
  ClassEnrollment,
  ClassContent,
  ClassSchedule,
  ClassStatus,
  ClassLearningMaterial,
  ClassAnnouncement,
  DayOfWeek,
  AttendanceRecord,
  Exam,
  FeeInvoice,
  FeeTransaction,
  FeeTransactionStatus,
  GradeResult,
  GradeLetter,
  LearningActivityRecord,
  Message,
  SemesterId,
  Subject,
  SubjectIcon,
  SubjectTone,
  Teacher,
} from "./types";

export function searchRecords<T>(
  records: readonly T[],
  query: string,
  getSearchText: (record: T) => string,
): T[] {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  if (!normalizedQuery) return [...records];
  return records.filter((record) =>
    getSearchText(record).toLocaleLowerCase().includes(normalizedQuery),
  );
}

export function filterRecords<T>(
  records: readonly T[],
  predicate: (record: T) => boolean,
): T[] {
  return records.filter(predicate);
}

export function sortRecords<T>(
  records: readonly T[],
  compare: (left: T, right: T) => number,
): T[] {
  return [...records].sort(compare);
}

function getRequired<T extends { id: string }>(
  records: readonly T[],
  id: string,
  entityName: string,
): T {
  const record = records.find((item) => item.id === id);
  if (!record) throw new Error(`Unknown ${entityName} id: ${id}`);
  return record;
}

function getDayOfWeek(date: string): DayOfWeek | null {
  const day = new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(
    parseMockDate(date),
  );
  const weekdays: DayOfWeek[] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
  return weekdays.find((weekday) => weekday === day) ?? null;
}

function parseMockDate(value: string): Date {
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}

export function formatMockTime(value: string): string {
  const [hour, minute] = value.split(":").map(Number);
  if (
    !Number.isInteger(hour) ||
    !Number.isInteger(minute) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    throw new Error(`Invalid mock time: ${value}`);
  }
  const suffix = hour < 12 ? "AM" : "PM";
  const displayHour = hour % 12 || 12;
  return `${String(displayHour).padStart(2, "0")}:${String(minute).padStart(2, "0")} ${suffix}`;
}

function timeToMinutes(value: string): number {
  const [hour, minute] = value.split(":").map(Number);
  if (
    !Number.isInteger(hour) ||
    !Number.isInteger(minute) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    throw new Error(`Invalid mock time: ${value}`);
  }
  return hour * 60 + minute;
}

function getCampusClock(value: string): { date: string; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(value));
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value;
  const year = part("year");
  const month = part("month");
  const day = part("day");
  const hour = part("hour");
  const minute = part("minute");
  if (!year || !month || !day || !hour || !minute) {
    throw new Error(`Unable to read mock campus time: ${value}`);
  }
  return {
    date: `${year}-${month}-${day}`,
    minutes: Number(hour) * 60 + Number(minute),
  };
}

export interface ClassScheduleRow {
  id: string;
  classId: string;
  subject: string;
  teacher: string;
  room: string;
  time: string;
  startTime: string;
  startMinutes: number;
  endMinutes: number;
  color: string;
  icon: SubjectIcon;
  tone: SubjectTone;
}

export type ScheduleStatus = "upcoming" | "in-progress" | "completed";

export interface TodayScheduleRow extends ClassScheduleRow {
  status: ScheduleStatus;
}

export interface WeeklyLearningDay {
  date: string;
  weekday: string;
  minutes: number;
  lessonsCompleted: number;
  isToday: boolean;
  isFuture: boolean;
}

export interface SubjectPerformanceSummary {
  subjectId: string;
  subject: string;
  score: number;
  maxScore: number;
  percentage: number;
  grade: GradeLetter;
}

export interface FeeBreakdownItem {
  invoice: FeeInvoice;
  paidAmount: number;
  outstandingBalance: number;
  status: "paid" | "overdue" | "upcoming";
}

export interface FeeTransactionHistoryItem {
  transaction: FeeTransaction;
  invoice: FeeInvoice;
  status: FeeTransactionStatus;
}

export interface GradebookRow extends SubjectPerformanceSummary {
  resultId: string;
  teacher: Teacher;
  subjectCode: string;
  assignmentScore: number;
  assignmentMaxScore: number;
  examScore: number;
  examMaxScore: number;
  performanceIndicator: string;
  gradedAt: string;
}

export interface RecentExamResult {
  resultId: string;
  subjectId: string;
  subject: string;
  teacher: Teacher;
  title: string;
  score: number;
  maxScore: number;
  percentage: number;
  grade: GradeLetter;
  performanceIndicator: string;
  releasedAt: string;
}

export interface NextClassInfo {
  date: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  room: string;
}

export interface ClassOverview {
  id: string;
  enrollment: ClassEnrollment;
  subject: Subject;
  teacher: Teacher;
  content: ClassContent;
  weeklySchedule: ClassSchedule[];
  nextClass: NextClassInfo | null;
  assignments: typeof assignments;
  exams: typeof exams;
  announcements: ClassAnnouncement[];
  materials: ClassLearningMaterial[];
}

export interface ClassStatistics {
  total: number;
  active: number;
  completed: number;
}

export interface AttendanceHistoryItem {
  attendance: AttendanceRecord;
  subject: Subject;
  teacher: Teacher;
  schedule: ClassSchedule;
  room: string;
}

export interface SubjectAttendanceStatistics {
  subject: Subject;
  attendanceRate: number;
  presentDays: number;
  absentDays: number;
  lateDays: number;
  totalDays: number;
}

export interface ExamCatalogItem {
  exam: Exam;
  subject: Subject;
  teacher: Teacher;
  durationMinutes: number;
}

function getClassEnrollment(classId: string): ClassEnrollment {
  return getRequired(classEnrollments, classId, "class enrollment");
}

function getSubjectAndTeacher(classEnrollment: ClassEnrollment): {
  subject: Subject;
  teacher: Teacher;
} {
  return {
    subject: getRequired(subjects, classEnrollment.subjectId, "subject"),
    teacher: getRequired(teachers, classEnrollment.teacherId, "teacher"),
  };
}

export function getClassScheduleRows(date = MOCK_TODAY): ClassScheduleRow[] {
  const dayOfWeek = getDayOfWeek(date);
  if (!dayOfWeek) return [];

  const schedules = sortRecords(
    filterRecords(classSchedules, (schedule) => schedule.dayOfWeek === dayOfWeek),
    (left, right) => left.startTime.localeCompare(right.startTime),
  );

  return schedules
    .map((schedule) => {
      const enrollment = getClassEnrollment(schedule.classId);
      if (enrollment.studentId !== studentProfile.id) return null;
      const { subject, teacher } = getSubjectAndTeacher(enrollment);
      return {
        id: schedule.id,
        classId: enrollment.id,
        subject: subject.name,
        teacher: teacher.name,
        room: enrollment.room,
        time: `${formatMockTime(schedule.startTime)} – ${formatMockTime(schedule.endTime)}`,
        startTime: formatMockTime(schedule.startTime),
        startMinutes: timeToMinutes(schedule.startTime),
        endMinutes: timeToMinutes(schedule.endTime),
        color: subject.color,
        icon: subject.icon,
        tone: subject.tone,
      };
    })
    .filter((row): row is ClassScheduleRow => row !== null);
}

export function getTodayScheduleRows(now = MOCK_NOW): TodayScheduleRow[] {
  const campusClock = getCampusClock(now);
  return getClassScheduleRows(campusClock.date).map((row) => ({
    ...row,
    status:
      campusClock.minutes < row.startMinutes
        ? "upcoming"
        : campusClock.minutes < row.endMinutes
          ? "in-progress"
          : "completed",
  }));
}

function formatDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

const weekdays: DayOfWeek[] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

function getNextClass(
  enrollment: ClassEnrollment,
  content: ClassContent,
  schedules: ClassSchedule[],
  now: string,
): NextClassInfo | null {
  if (content.status === "completed" || !schedules.length) return null;

  const campusClock = getCampusClock(now);
  const currentDate = parseMockDate(campusClock.date);
  const todayIndex = (currentDate.getDay() + 6) % 7;
  const upcoming = schedules
    .map((schedule) => {
      const scheduleIndex = weekdays.indexOf(schedule.dayOfWeek);
      let daysAway = (scheduleIndex - todayIndex + 7) % 7;
      if (daysAway === 0 && timeToMinutes(schedule.endTime) <= campusClock.minutes) {
        daysAway = 7;
      }
      const date = new Date(currentDate);
      date.setDate(date.getDate() + daysAway);
      return { schedule, daysAway, date };
    })
    .sort(
      (left, right) =>
        left.daysAway - right.daysAway ||
        left.schedule.startTime.localeCompare(right.schedule.startTime),
    )[0];

  if (!upcoming) return null;
  return {
    date: formatDateKey(upcoming.date),
    dayOfWeek: upcoming.schedule.dayOfWeek,
    startTime: formatMockTime(upcoming.schedule.startTime),
    endTime: formatMockTime(upcoming.schedule.endTime),
    room: enrollment.room,
  };
}

export function getClassCatalog(
  studentId = studentProfile.id,
  now = MOCK_NOW,
): ClassOverview[] {
  const contentByClassId = new Map(classContent.map((content) => [content.classId, content]));
  const enrolledClasses = classEnrollments.filter(
    (enrollment) => enrollment.studentId === studentId,
  );
  return sortRecords(
    enrolledClasses.map((enrollment) => {
      const content = contentByClassId.get(enrollment.id);
      if (!content) throw new Error(`Missing class content for ${enrollment.id}`);
      const { subject, teacher } = getSubjectAndTeacher(enrollment);
      const weeklySchedule = sortRecords(
        classSchedules.filter((schedule) => schedule.classId === enrollment.id),
        (left, right) =>
          weekdays.indexOf(left.dayOfWeek) - weekdays.indexOf(right.dayOfWeek) ||
          left.startTime.localeCompare(right.startTime),
      );
      return {
        id: enrollment.id,
        enrollment,
        subject,
        teacher,
        content,
        weeklySchedule,
        nextClass: getNextClass(enrollment, content, weeklySchedule, now),
        assignments: assignments.filter(
          (assignment) =>
            assignment.studentId === studentId && assignment.subjectId === subject.id,
        ),
        exams: exams.filter((exam) => exam.subjectId === subject.id),
        announcements: content.announcements,
        materials: content.materials,
      };
    }),
    (left, right) =>
      left.content.status.localeCompare(right.content.status) ||
      left.subject.name.localeCompare(right.subject.name),
  );
}

export function getClassOverview(classId: string, studentId = studentProfile.id) {
  return getClassCatalog(studentId).find((classItem) => classItem.id === classId) ?? null;
}

export function getClassStatistics(studentId = studentProfile.id): ClassStatistics {
  const classCatalog = getClassCatalog(studentId);
  return {
    total: classCatalog.length,
    active: classCatalog.filter((classItem) => classItem.content.status === "active").length,
    completed: classCatalog.filter((classItem) => classItem.content.status === "completed").length,
  };
}

export function getWeeklyLearningActivity(
  studentId = studentProfile.id,
  today = MOCK_TODAY,
): WeeklyLearningDay[] {
  const currentDate = parseMockDate(today);
  const monday = new Date(currentDate);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const activityByDate = new Map(
    learningActivities
      .filter((activity) => activity.studentId === studentId)
      .map((activity) => [activity.date, activity]),
  );

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    const dateKey = formatDateKey(date);
    const activity: LearningActivityRecord | undefined = activityByDate.get(dateKey);
    return {
      date: dateKey,
      weekday: formatMockDate(dateKey, { weekday: "short" }),
      minutes: activity?.minutes ?? 0,
      lessonsCompleted: activity?.lessonsCompleted ?? 0,
      isToday: dateKey === today,
      isFuture: dateKey > today,
    };
  });
}

export function formatMockDate(
  value: string,
  options: Intl.DateTimeFormatOptions,
  locale = "en-US",
): string {
  return new Intl.DateTimeFormat(locale, options).format(parseMockDate(value));
}

export function formatRelativeTime(value: string, now = new Date(MOCK_NOW)): string {
  const timestamp = new Date(value).getTime();
  if (!Number.isFinite(timestamp)) throw new Error(`Invalid mock date-time: ${value}`);

  const minutes = Math.floor(Math.max(0, now.getTime() - timestamp) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: feeCurrency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getAssignmentStatistics(
  studentId = studentProfile.id,
  records: readonly Assignment[] = assignments,
) {
  const studentAssignments = filterRecords(
    records,
    (assignment) => assignment.studentId === studentId,
  );
  const count = (status: AssignmentStatus) =>
    studentAssignments.filter((assignment) => assignment.status === status).length;

  return {
    pending: count("pending"),
    submitted: count("submitted") + count("graded"),
    overdue: count("overdue"),
  };
}

export function getUpcomingExams(studentId = studentProfile.id) {
  return getExamCatalog(studentId)
    .filter(
      ({ exam }) =>
        exam.status === "scheduled" &&
        exam.startsAt.slice(0, 10) >= MOCK_TODAY,
    )
    .map(({ exam }) => exam);
}

export function getExamCatalog(studentId = studentProfile.id): ExamCatalogItem[] {
  const enrolledSubjectIds = new Set(
    classEnrollments
      .filter((enrollment) => enrollment.studentId === studentId)
      .map((enrollment) => enrollment.subjectId),
  );
  const studentExams = sortRecords(
    exams.filter((exam) => enrolledSubjectIds.has(exam.subjectId)),
    (left, right) => left.startsAt.localeCompare(right.startsAt),
  );
  return studentExams.map((exam) => {
    const startsAt = Date.parse(exam.startsAt);
    const endsAt = Date.parse(exam.endsAt);
    const durationMinutes = (endsAt - startsAt) / 60_000;
    if (
      !Number.isFinite(startsAt) ||
      !Number.isFinite(endsAt) ||
      !Number.isInteger(durationMinutes) ||
      durationMinutes <= 0
    ) {
      throw new Error(`Exam "${exam.id}" has an invalid schedule`);
    }
    return {
      exam,
      subject: getRequired(subjects, exam.subjectId, "subject"),
      teacher: getRequired(teachers, exam.teacherId, "teacher"),
      durationMinutes,
    };
  });
}

export function getExamDetails(
  examId: string,
  studentId = studentProfile.id,
): ExamCatalogItem | null {
  return getExamCatalog(studentId).find(({ exam }) => exam.id === examId) ?? null;
}

export function getExamStatistics(studentId = studentProfile.id) {
  const studentExams = getExamCatalog(studentId);
  return {
    upcoming: getUpcomingExams(studentId).length,
    scheduled: studentExams.filter(({ exam }) => exam.status === "scheduled").length,
    completed: studentExams.filter(({ exam }) => exam.status === "completed").length,
    cancelled: studentExams.filter(({ exam }) => exam.status === "cancelled").length,
  };
}

export function getAttendanceHistory(studentId = studentProfile.id): AttendanceHistoryItem[] {
  return sortRecords(
    attendanceRecords
      .filter((record) => record.studentId === studentId)
      .map((attendance) => {
        const enrollment = getRequired(classEnrollments, attendance.classId, "class enrollment");
        const dayOfWeek = getDayOfWeek(attendance.date);
        const schedule = classSchedules.find(
          (item) => item.classId === attendance.classId && item.dayOfWeek === dayOfWeek,
        );
        if (!schedule) {
          throw new Error(`Attendance record "${attendance.id}" has no class schedule for its date`);
        }
        return {
          attendance,
          subject: getRequired(subjects, enrollment.subjectId, "subject"),
          teacher: getRequired(teachers, enrollment.teacherId, "teacher"),
          schedule,
          room: enrollment.room,
        };
      }),
    (left, right) =>
      right.attendance.date.localeCompare(left.attendance.date) ||
      left.schedule.startTime.localeCompare(right.schedule.startTime),
  );
}

export function getAttendanceStatistics(
  studentId = studentProfile.id,
  records: readonly AttendanceRecord[] = attendanceRecords,
) {
  const studentRecords = records.filter((record) => record.studentId === studentId);
  const attended = studentRecords.filter(
    (record) => record.status === "present" || record.status === "late",
  ).length;
  return {
    attendanceRate: studentRecords.length ? Math.round((attended / studentRecords.length) * 100) : 0,
    presentDays: studentRecords.filter((record) => record.status === "present").length,
    absentDays: studentRecords.filter((record) => record.status === "absent").length,
    lateDays: studentRecords.filter((record) => record.status === "late").length,
    totalDays: studentRecords.length,
  };
}

export function getSubjectAttendanceStatistics(
  studentId = studentProfile.id,
  month?: string,
): SubjectAttendanceStatistics[] {
  const history = getAttendanceHistory(studentId).filter(
    ({ attendance }) => !month || attendance.date.startsWith(month),
  );
  const itemsBySubject = new Map<string, AttendanceHistoryItem[]>();
  for (const item of history) {
    itemsBySubject.set(item.subject.id, [...(itemsBySubject.get(item.subject.id) ?? []), item]);
  }

  return sortRecords(
    [...itemsBySubject.entries()].map(([subjectId, items]) => ({
      subject: getRequired(subjects, subjectId, "subject"),
      ...getAttendanceStatistics(
        studentId,
        items.map((item) => item.attendance),
      ),
    })),
    (left, right) => left.subject.name.localeCompare(right.subject.name),
  );
}

export function getGradeLetter(score: number, maxScore: number): GradeLetter {
  if (maxScore <= 0) throw new Error("Grade maxScore must be greater than zero");
  const percentage = (score / maxScore) * 100;
  return (
    gradeScale.find((band) => percentage >= band.minimumPercentage)?.grade ??
    gradeScale[gradeScale.length - 1].grade
  );
}

export function getGradePerformanceIndicator(percentage: number): string {
  return (
    gradeScale.find((band) => percentage >= band.minimumPercentage)?.performanceIndicator ??
    gradeScale[gradeScale.length - 1].performanceIndicator
  );
}

export function getFinalGradeScore(result: GradeResult): number {
  const assignmentPercentage = (result.assignmentScore / result.assignmentMaxScore) * 100;
  const examPercentage = (result.examScore / result.examMaxScore) * 100;
  return (
    assignmentPercentage * gradeWeights.assignment +
    examPercentage * gradeWeights.exam
  );
}

export function getSemesterGradebook(
  semesterId: SemesterId,
  studentId = studentProfile.id,
): GradebookRow[] {
  const results = gradeResults.filter(
    (result) => result.studentId === studentId && result.semesterId === semesterId,
  );

  return sortRecords(
    results.map((result) => {
      const subject = getRequired(subjects, result.subjectId, "subject");
      const enrollment = classEnrollments.find(
        (item) => item.studentId === studentId && item.subjectId === subject.id,
      );
      if (!enrollment) {
        throw new Error(`No class enrollment found for grade result "${result.id}"`);
      }
      const teacher = getRequired(teachers, enrollment.teacherId, "teacher");
      const score = getFinalGradeScore(result);
      return {
        resultId: result.id,
        subjectId: subject.id,
        subject: subject.name,
        subjectCode: subject.code,
        teacher,
        assignmentScore: result.assignmentScore,
        assignmentMaxScore: result.assignmentMaxScore,
        examScore: result.examScore,
        examMaxScore: result.examMaxScore,
        score,
        maxScore: 100,
        percentage: Math.round(score),
        grade: getGradeLetter(score, 100),
        performanceIndicator: getGradePerformanceIndicator(score),
        gradedAt: result.gradedAt,
      };
    }),
    (left, right) =>
      subjects.findIndex((subject) => subject.id === left.subjectId) -
      subjects.findIndex((subject) => subject.id === right.subjectId),
  );
}

export function getSemesterGradeSummary(semesterId: SemesterId, studentId = studentProfile.id) {
  const rows = getSemesterGradebook(semesterId, studentId);
  const averageScore = rows.length
    ? Math.round(
        (rows.reduce((total, result) => total + result.score, 0) / rows.length) * 10,
      ) / 10
    : 0;
  const highestPerformingSubject =
    sortRecords(
      rows,
      (left, right) =>
        right.score - left.score || left.subject.localeCompare(right.subject),
    )[0] ?? null;

  return {
    semesterId,
    averageScore,
    subjectCount: rows.length,
    highestPerformingSubject,
    grade: rows.length ? getGradeLetter(averageScore, 100) : null,
    performanceIndicator: rows.length
      ? getGradePerformanceIndicator(averageScore)
      : "No results yet",
  };
}

export function getSemesterGradeComparison(studentId = studentProfile.id) {
  return semesterPerformance.flatMap(({ id, name }) => {
    const summary = getSemesterGradeSummary(id, studentId);
    return summary.subjectCount
      ? [{ id, name, averageScore: summary.averageScore, subjectCount: summary.subjectCount }]
      : [];
  });
}

export function getRecentExamResults(
  semesterId: SemesterId,
  studentId = studentProfile.id,
  subjectId?: string,
): RecentExamResult[] {
  const semesterName =
    semesterPerformance.find((semester) => semester.id === semesterId)?.name ?? "Semester";
  return sortRecords(
    getSemesterGradebook(semesterId, studentId)
      .filter((result) => !subjectId || result.subjectId === subjectId)
      .map((result) => ({
        resultId: result.resultId,
        subjectId: result.subjectId,
        subject: result.subject,
        teacher: result.teacher,
        title: `${result.subject} · ${semesterName} end-term examination`,
        score: result.examScore,
        maxScore: result.examMaxScore,
        percentage: Math.round((result.examScore / result.examMaxScore) * 100),
        grade: getGradeLetter(result.examScore, result.examMaxScore),
        performanceIndicator: getGradePerformanceIndicator(
          (result.examScore / result.examMaxScore) * 100,
        ),
        releasedAt: result.gradedAt,
      })),
    (left, right) =>
      right.releasedAt.localeCompare(left.releasedAt) ||
      left.subject.localeCompare(right.subject),
  );
}

export function getGradeDistribution(
  semesterId: SemesterId,
  studentId = studentProfile.id,
): Record<GradeLetter, number> {
  const distribution: Record<GradeLetter, number> = { A: 0, B: 0, C: 0, D: 0 };
  for (const result of getSemesterGradebook(semesterId, studentId)) {
    distribution[result.grade] += 1;
  }
  return distribution;
}

export function getSubjectPerformance(
  semesterId: SemesterId,
  studentId = studentProfile.id,
): SubjectPerformanceSummary[] {
  return getSemesterGradebook(semesterId, studentId).map(
    ({ subjectId, subject, score, maxScore, percentage, grade }) => ({
      subjectId,
      subject,
      score,
      maxScore,
      percentage,
      grade,
    }),
  );
}

export function getFeeBreakdown(
  studentId = studentProfile.id,
  transactions: readonly FeeTransaction[] = feeTransactions,
): FeeBreakdownItem[] {
  const invoices = feeInvoices.filter((invoice) => invoice.studentId === studentId);
  return sortRecords(
    invoices.map((invoice) => {
      const paidAmount = transactions
        .filter((transaction) => transaction.invoiceId === invoice.id)
        .filter((transaction) => transaction.status === "paid")
        .reduce((sum, transaction) => sum + transaction.amount, 0);
      const outstandingBalance = Math.max(0, invoice.amount - paidAmount);
      return {
        invoice,
        paidAmount,
        outstandingBalance,
        status:
          outstandingBalance === 0
            ? "paid"
            : invoice.dueAt < MOCK_TODAY
              ? "overdue"
              : "upcoming",
      };
    }),
    (left, right) => left.invoice.dueAt.localeCompare(right.invoice.dueAt),
  );
}

export function getFeeTransactionHistory(
  transactions: readonly FeeTransaction[] = feeTransactions,
  studentId = studentProfile.id,
): FeeTransactionHistoryItem[] {
  const studentInvoiceIds = new Set(
    feeInvoices
      .filter((invoice) => invoice.studentId === studentId)
      .map((invoice) => invoice.id),
  );
  return sortRecords(
    transactions
      .filter((transaction) => studentInvoiceIds.has(transaction.invoiceId))
      .map((transaction) => ({
        transaction,
        invoice: getRequired(feeInvoices, transaction.invoiceId, "fee invoice"),
        status: transaction.status,
      })),
    (left, right) => right.transaction.paidAt.localeCompare(left.transaction.paidAt),
  );
}

export function getFeeSummary(
  studentId = studentProfile.id,
  transactions: readonly FeeTransaction[] = feeTransactions,
) {
  const breakdown = getFeeBreakdown(studentId, transactions);
  const openBalances = breakdown.filter((item) => item.outstandingBalance > 0);
  const nextDue =
    sortRecords(openBalances, (left, right) =>
      left.invoice.dueAt.localeCompare(right.invoice.dueAt),
    )[0] ?? null;
  const invoices = breakdown.map((item) => item.invoice);
  const totalInvoiced = invoices.reduce((sum, invoice) => sum + invoice.amount, 0);
  const totalTuitionFees = invoices
    .filter((invoice) => invoice.category === "tuition")
    .reduce((sum, invoice) => sum + invoice.amount, 0);

  return {
    paidUpToDate: openBalances.every(({ invoice }) => invoice.dueAt >= MOCK_TODAY),
    nextDueDate: nextDue?.invoice.dueAt ?? null,
    nextDueAmount: nextDue?.outstandingBalance ?? 0,
    totalInvoiced,
    totalTuitionFees,
    totalPaid: breakdown.reduce((sum, item) => sum + item.paidAmount, 0),
    totalOutstanding: openBalances.reduce((sum, item) => sum + item.outstandingBalance, 0),
  };
}

export function getUnreadMessageCount(
  studentId = studentProfile.id,
  messageRecords: readonly Message[] = messages,
): number {
  const conversationIds = new Set(
    conversations
      .filter((conversation) => conversation.studentId === studentId)
      .map((conversation) => conversation.id),
  );
  return messageRecords.filter(
    (message) =>
      conversationIds.has(message.conversationId) &&
      message.senderId !== studentId &&
      message.readAt === null,
  ).length;
}

export function getDashboardStatistics(
  studentId = studentProfile.id,
  assignmentRecords: readonly Assignment[] = assignments,
  feeRecords: readonly FeeTransaction[] = feeTransactions,
) {
  return {
    attendance: getAttendanceStatistics(studentId),
    assignments: getAssignmentStatistics(studentId, assignmentRecords),
    upcomingExamCount: getUpcomingExams(studentId).length,
    fees: getFeeSummary(studentId, feeRecords),
    currentGradeDistribution: getGradeDistribution(studentProfile.currentSemester, studentId),
    unreadMessages: getUnreadMessageCount(studentId),
  };
}

export function getSemesterPerformance(semesterId: SemesterId) {
  return semesterPerformance.find((semester) => semester.id === semesterId);
}
