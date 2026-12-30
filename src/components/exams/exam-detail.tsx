"use client";

import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  CircleSlash2,
  Clock3,
  GraduationCap,
  MapPin,
  UserRound,
} from "lucide-react";
import { Card, CardHeader, IconBox } from "@/components/dashboard/ui";
import {
  formatMockDate,
  formatMockTime,
  type ExamCatalogItem,
  type ExamStatus,
} from "@/lib/mock-data";

const statusLabels: Record<ExamStatus, string> = {
  scheduled: "Upcoming",
  completed: "Completed",
  cancelled: "Cancelled",
};

const statusStyles: Record<ExamStatus, string> = {
  scheduled: "bg-[#e0e9ff] text-[#2f5fe0]",
  completed: "bg-[#dcf5e8] text-[#17915f]",
  cancelled: "bg-[#fff0f3] text-[#bc2451]",
};

const examTypeLabels = {
  midterm: "Midterm",
  "end-term": "End-term",
  practical: "Practical",
  quiz: "Quiz",
} as const;

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (!hours) return `${minutes} minutes`;
  const hourLabel = hours === 1 ? "hour" : "hours";
  if (!remainingMinutes) return `${hours} ${hourLabel}`;
  const minuteLabel = remainingMinutes === 1 ? "minute" : "minutes";
  return `${hours} ${hourLabel} ${remainingMinutes} ${minuteLabel}`;
}

export function ExamDetail({ item }: { item: ExamCatalogItem }) {
  const { exam, subject, teacher, durationMinutes } = item;
  const StatusIcon = exam.status === "scheduled"
    ? Clock3
    : exam.status === "completed"
      ? CheckCircle2
      : CircleSlash2;

  return (
    <section className="space-y-5">
      <Link
        href="/exams"
        className="inline-flex items-center gap-2 rounded-lg px-1 py-1 text-[12px] font-bold text-[#2f5fe0] transition hover:gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <ArrowLeft className="size-4" />
        Back to Exams
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4 px-1">
        <div className="flex min-w-0 items-start gap-3">
          <IconBox icon={CalendarDays} tone={subject.tone} className="size-11" />
          <div className="min-w-0">
            <p className="text-[11px] font-bold tracking-[0.16em] text-brand uppercase">
              {subject.name} · {subject.code}
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-[30px]">
              {exam.title}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
              {examTypeLabels[exam.examType]} examination · {teacher.name}
            </p>
          </div>
        </div>
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold ${statusStyles[exam.status]}`}>
          <StatusIcon className="size-3.5" />
          {statusLabels[exam.status]}
        </span>
      </header>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(300px,0.85fr)]">
        <div className="space-y-4">
          <Card className="p-5 sm:p-6">
            <CardHeader icon={BookOpen} tone="blue" title="Examination instructions" />
            <p className="mt-4 whitespace-pre-line text-[13px] leading-6 text-ink/80">
              {exam.instructions}
            </p>
            {exam.status === "cancelled" && (
              <p role="status" className="mt-4 rounded-xl bg-[#fff0f3] px-3.5 py-3 text-[11px] font-semibold leading-5 text-[#bc2451]">
                This examination has been cancelled. It will not take place at the listed time.
              </p>
            )}
          </Card>

          <Card className="p-5 sm:p-6">
            <CardHeader icon={UserRound} tone="purple" title="Subject and teacher" />
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-[#f7f8fc] px-3.5 py-3">
                <p className="text-[9px] font-bold tracking-wide text-muted uppercase">Subject</p>
                <p className="mt-1 text-[12px] font-bold text-ink">{subject.name}</p>
                <p className="mt-0.5 text-[10px] text-muted">{subject.code} · {subject.credits} credits</p>
              </div>
              <div className="rounded-xl bg-[#f7f8fc] px-3.5 py-3">
                <p className="text-[9px] font-bold tracking-wide text-muted uppercase">Teacher</p>
                <p className="mt-1 text-[12px] font-bold text-ink">{teacher.name}</p>
                <p className="mt-0.5 text-[10px] text-muted">{teacher.email}</p>
              </div>
            </div>
          </Card>
        </div>

        <Card className="p-5 sm:p-6">
          <CardHeader icon={GraduationCap} tone="orange" title="Exam schedule" />
          <div className="mt-4 space-y-2.5">
            <div className="flex items-center gap-3 rounded-xl bg-[#f7f8fc] px-3.5 py-3">
              <CalendarDays className="size-4 shrink-0 text-muted" />
              <div>
                <p className="text-[9px] font-bold tracking-wide text-muted uppercase">Exam date</p>
                <p className="mt-0.5 text-[12px] font-bold text-ink">
                  {formatMockDate(exam.startsAt, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl bg-[#f7f8fc] px-3.5 py-3">
                <p className="text-[9px] font-bold tracking-wide text-muted uppercase">Start time</p>
                <p className="mt-1 flex items-center gap-1.5 text-[12px] font-bold text-ink">
                  <Clock3 className="size-3.5 text-muted" />
                  {formatMockTime(exam.startsAt.slice(11, 16))}
                </p>
              </div>
              <div className="rounded-xl bg-[#f7f8fc] px-3.5 py-3">
                <p className="text-[9px] font-bold tracking-wide text-muted uppercase">Duration</p>
                <p className="mt-1 text-[12px] font-bold text-ink">{formatDuration(durationMinutes)}</p>
              </div>
              <div className="rounded-xl bg-[#f7f8fc] px-3.5 py-3">
                <p className="text-[9px] font-bold tracking-wide text-muted uppercase">Classroom</p>
                <p className="mt-1 flex items-center gap-1.5 text-[12px] font-bold text-ink">
                  <MapPin className="size-3.5 text-muted" />
                  {exam.room}
                </p>
              </div>
              <div className="rounded-xl bg-[#f7f8fc] px-3.5 py-3">
                <p className="text-[9px] font-bold tracking-wide text-muted uppercase">Exam type</p>
                <p className="mt-1 text-[12px] font-bold text-ink">{examTypeLabels[exam.examType]}</p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
}
