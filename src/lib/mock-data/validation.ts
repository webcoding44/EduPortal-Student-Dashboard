import {
  assignments,
  attendanceHolidays,
  attendanceRecords,
  exams,
  gradeScale,
  gradeResults,
  gradeWeights,
  semesterPerformance,
} from "./academic";
import { announcements, notifications } from "./communications";
import { classContent } from "./class-content";
import {
  classEnrollments,
  classSchedules,
  learningActivities,
  studentProfile,
  subjects,
  teachers,
} from "./core";
import { feeInvoices, feeTransactions } from "./finance";
import { conversations, messages } from "./messages";

function requireReference(
  condition: boolean,
  message: string,
): void {
  if (!condition) throw new Error(`Invalid EduPortal mock data: ${message}`);
}

export function assertMockDataIntegrity(): void {
  const subjectIds = new Set(subjects.map((subject) => subject.id));
  const teacherIds = new Set(teachers.map((teacher) => teacher.id));
  const classIds = new Set(classEnrollments.map((enrollment) => enrollment.id));
  const invoiceIds = new Set(feeInvoices.map((invoice) => invoice.id));
  const conversationById = new Map(conversations.map((conversation) => [conversation.id, conversation]));

  for (const enrollment of classEnrollments) {
    requireReference(enrollment.studentId === studentProfile.id, `${enrollment.id} has an unknown student`);
    requireReference(subjectIds.has(enrollment.subjectId), `${enrollment.id} has an unknown subject`);
    requireReference(teacherIds.has(enrollment.teacherId), `${enrollment.id} has an unknown teacher`);
  }

  for (const schedule of classSchedules) {
    requireReference(classIds.has(schedule.classId), `${schedule.id} has an unknown class`);
  }

  for (const content of classContent) {
    requireReference(classIds.has(content.classId), `${content.classId} has no class enrollment`);
    requireReference(
      content.progress >= 0 && content.progress <= 100,
      `${content.classId} has invalid course progress`,
    );
    requireReference(
      content.enrolledStudents > 0,
      `${content.classId} has an invalid enrolled-student count`,
    );
    requireReference(
      content.status !== "completed" || content.progress === 100,
      `${content.classId} is completed without full progress`,
    );
    for (const announcement of content.announcements) {
      requireReference(
        announcement.classId === content.classId,
        `${announcement.id} is attached to the wrong class`,
      );
      requireReference(
        teacherIds.has(announcement.teacherId),
        `${announcement.id} has an unknown teacher`,
      );
    }
  }
  requireReference(
    classContent.length === classEnrollments.length,
    "every class enrollment must have class content",
  );

  for (const assignment of assignments) {
    const matchingClass = classEnrollments.some(
      (enrollment) =>
        enrollment.studentId === assignment.studentId &&
        enrollment.subjectId === assignment.subjectId &&
        enrollment.teacherId === assignment.teacherId,
    );
    requireReference(matchingClass, `${assignment.id} has an unmatched subject or teacher`);
  }

  for (const exam of exams) {
    requireReference(subjectIds.has(exam.subjectId), `${exam.id} has an unknown subject`);
    requireReference(teacherIds.has(exam.teacherId), `${exam.id} has an unknown teacher`);
    requireReference(
      Date.parse(exam.endsAt) > Date.parse(exam.startsAt),
      `${exam.id} has an invalid duration`,
    );
    requireReference(Boolean(exam.instructions.trim()), `${exam.id} has no instructions`);
  }

  for (const record of attendanceRecords) {
    requireReference(record.studentId === studentProfile.id, `${record.id} has an unknown student`);
    const enrollment = classEnrollments.find((item) => item.id === record.classId);
    requireReference(Boolean(enrollment), `${record.id} has an unknown class`);
    requireReference(enrollment?.studentId === record.studentId, `${record.id} has a mismatched student`);
    const weekday = new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      timeZone: "UTC",
    }).format(new Date(`${record.date}T12:00:00Z`));
    requireReference(
      classSchedules.some(
        (schedule) => schedule.classId === record.classId && schedule.dayOfWeek === weekday,
      ),
      `${record.id} has no scheduled class on its date`,
    );
  }

  const attendanceDates = new Set(attendanceRecords.map((record) => record.date));
  const holidayDates = new Set<string>();
  for (const holiday of attendanceHolidays) {
    requireReference(
      Number.isFinite(Date.parse(`${holiday.date}T12:00:00Z`)),
      `${holiday.id} has an invalid date`,
    );
    requireReference(!holidayDates.has(holiday.date), `${holiday.date} has duplicate holidays`);
    requireReference(!attendanceDates.has(holiday.date), `${holiday.date} is both a holiday and a school day`);
    requireReference(Boolean(holiday.title.trim()), `${holiday.id} has no title`);
    holidayDates.add(holiday.date);
  }

  for (const activity of learningActivities) {
    requireReference(activity.studentId === studentProfile.id, `${activity.id} has an unknown student`);
    requireReference(activity.minutes > 0, `${activity.id} must have positive activity time`);
    requireReference(activity.lessonsCompleted >= 0, `${activity.id} has an invalid lesson count`);
  }

  for (const result of gradeResults) {
    requireReference(result.studentId === studentProfile.id, `${result.id} has an unknown student`);
    requireReference(subjectIds.has(result.subjectId), `${result.id} has an unknown subject`);
    requireReference(
      result.assignmentMaxScore > 0 &&
        result.assignmentScore >= 0 &&
        result.assignmentScore <= result.assignmentMaxScore,
      `${result.id} has an invalid assignment score`,
    );
    requireReference(
      result.examMaxScore > 0 &&
        result.examScore >= 0 &&
        result.examScore <= result.examMaxScore,
      `${result.id} has an invalid exam score`,
    );
    requireReference(
      Number.isFinite(Date.parse(`${result.gradedAt}T12:00:00Z`)),
      `${result.id} has an invalid result date`,
    );
  }

  requireReference(
    gradeWeights.assignment > 0 &&
      gradeWeights.exam > 0 &&
      gradeWeights.assignment + gradeWeights.exam === 1,
    "grade weights must be positive and add up to 100%",
  );
  requireReference(
    gradeScale.length > 0 &&
      gradeScale.every(
        (band) =>
          band.minimumPercentage >= 0 &&
          band.minimumPercentage <= 100 &&
          Boolean(band.performanceIndicator.trim()),
      ),
    "the grading scale has an invalid band",
  );

  for (const semester of semesterPerformance) {
    const semesterResults = gradeResults.filter(
      (result) => result.semesterId === semester.id,
    );
    if (!semesterResults.length || !semester.values.length) continue;
    const average =
      semesterResults.reduce((total, result) => {
        const assignmentPercentage =
          (result.assignmentScore / result.assignmentMaxScore) * 100;
        const examPercentage = (result.examScore / result.examMaxScore) * 100;
        return (
          total +
          assignmentPercentage * gradeWeights.assignment +
          examPercentage * gradeWeights.exam
        );
      }, 0) / semesterResults.length;
    requireReference(
      semester.values[semester.values.length - 1] === Math.round(average),
      `${semester.id} performance trend does not match its final grade average`,
    );
  }

  for (const invoice of feeInvoices) {
    requireReference(invoice.studentId === studentProfile.id, `${invoice.id} has an unknown student`);
    requireReference(invoice.amount > 0, `${invoice.id} has an invalid amount`);
    requireReference(Boolean(invoice.description.trim()), `${invoice.id} has no description`);
    requireReference(
      Number.isFinite(Date.parse(`${invoice.dueAt}T12:00:00Z`)),
      `${invoice.id} has an invalid due date`,
    );
  }

  const paidByInvoice = new Map<string, number>();
  for (const transaction of feeTransactions) {
    requireReference(invoiceIds.has(transaction.invoiceId), `${transaction.id} has an unknown invoice`);
    requireReference(transaction.amount > 0, `${transaction.id} has an invalid amount`);
    requireReference(Boolean(transaction.reference.trim()), `${transaction.id} has no reference`);
    requireReference(
      Number.isFinite(Date.parse(transaction.paidAt)),
      `${transaction.id} has an invalid payment date`,
    );
    if (transaction.status === "paid") {
      paidByInvoice.set(
        transaction.invoiceId,
        (paidByInvoice.get(transaction.invoiceId) ?? 0) + transaction.amount,
      );
    }
  }
  for (const invoice of feeInvoices) {
    requireReference(
      (paidByInvoice.get(invoice.id) ?? 0) <= invoice.amount,
      `${invoice.id} has payments exceeding its invoiced amount`,
    );
  }

  for (const conversation of conversations) {
    requireReference(conversation.studentId === studentProfile.id, `${conversation.id} has an unknown student`);
    requireReference(teacherIds.has(conversation.teacherId), `${conversation.id} has an unknown teacher`);
    requireReference(subjectIds.has(conversation.subjectId), `${conversation.id} has an unknown subject`);
  }

  for (const message of messages) {
    const conversation = conversationById.get(message.conversationId);
    requireReference(Boolean(conversation), `${message.id} has an unknown conversation`);
    requireReference(
      message.senderId === studentProfile.id || message.senderId === conversation?.teacherId,
      `${message.id} has a sender outside its conversation`,
    );
  }

  for (const announcement of announcements) {
    requireReference(
      teacherIds.has(announcement.authorTeacherId),
      `${announcement.id} has an unknown author`,
    );
  }

  const relatedIds = new Set([
    ...assignments.map((assignment) => assignment.id),
    ...exams.map((exam) => exam.id),
    ...conversations.map((conversation) => conversation.id),
  ]);
  for (const notification of notifications) {
    requireReference(
      relatedIds.has(notification.relatedEntityId),
      `${notification.id} has an unknown related record`,
    );
  }
}
