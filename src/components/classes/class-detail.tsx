"use client";

import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  ClipboardList,
  GraduationCap,
  Megaphone,
  UserRound,
} from "lucide-react";
import {
  formatMockDate,
  formatMockTime,
  type ClassOverview,
} from "@/lib/mock-data";
import { Card, CardHeader, IconBox } from "@/components/dashboard/ui";

const statusStyles = {
  active: "bg-[#dcf5e8] text-[#17915f]",
  completed: "bg-[#ebe3fb] text-[#7a4fd6]",
} as const;

const materialColors = {
  Slides: "bg-[#e0e9ff] text-[#3a6df0]",
  Reading: "bg-[#dcf5e8] text-[#17915f]",
  Worksheet: "bg-[#ffecd7] text-[#c87515]",
  Video: "bg-[#ebe3fb] text-[#7a4fd6]",
} as const;

export function ClassDetail({ classItem }: { classItem: ClassOverview }) {
  return (
    <section className="space-y-5">
      <Link
        href="/classes"
        className="inline-flex items-center gap-2 rounded-lg px-1 py-1 text-[12px] font-bold text-[#2f5fe0] transition hover:gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <ArrowLeft className="size-4" />
        Back to My Classes
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4 px-1">
        <div className="flex min-w-0 items-start gap-3">
          <IconBox
            icon={BookOpen}
            tone={classItem.subject.tone}
            className="size-11"
          />
          <div className="min-w-0">
            <p className="text-[11px] font-bold tracking-[0.16em] text-brand uppercase">
              {classItem.subject.code} · {classItem.enrollment.term}
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-[30px]">
              {classItem.subject.name}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
              {classItem.content.description}
            </p>
          </div>
        </div>
        <span
          className={`rounded-full px-3 py-1.5 text-[11px] font-bold capitalize ${statusStyles[classItem.content.status]}`}
        >
          {classItem.content.status}
        </span>
      </header>

      <Card className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold tracking-wide text-muted uppercase">Class overview</p>
            <p className="mt-1 text-[13px] font-semibold text-ink">
              {classItem.enrollment.section} · {classItem.enrollment.room}
            </p>
          </div>
          <span className="rounded-lg bg-[#f4f6fd] px-3 py-1.5 text-[11px] font-bold text-ink/75">
            {classItem.content.enrolledStudents} enrolled students
          </span>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <div>
            <div className="flex items-center justify-between gap-3">
              <p className="text-[12px] font-bold text-ink">Course progress</p>
              <p className="text-[13px] font-extrabold tabular-nums text-ink">
                {classItem.content.progress}%
              </p>
            </div>
            <div
              role="progressbar"
              aria-label={`${classItem.subject.name} course progress`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={classItem.content.progress}
              className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#edf0f9]"
            >
              <span
                className="block h-full rounded-full"
                style={{
                  width: `${classItem.content.progress}%`,
                  backgroundColor: classItem.subject.color,
                }}
              />
            </div>
          </div>
          {classItem.nextClass ? (
            <div className="rounded-xl bg-[#f7f8fc] px-4 py-2.5">
              <p className="text-[10px] font-bold tracking-wide text-muted uppercase">Next class</p>
              <p className="mt-1 text-[12px] font-bold text-ink">
                {formatMockDate(classItem.nextClass.date, {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                })}{" "}
                · {classItem.nextClass.startTime}
              </p>
            </div>
          ) : (
            <p className="rounded-xl bg-[#f7f8fc] px-4 py-2.5 text-[11px] font-semibold text-muted">
              Course completed
            </p>
          )}
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <CardHeader icon={UserRound} tone="blue" title="Teacher information" />
          <div className="mt-4 rounded-xl bg-[#f7f8fc] p-4">
            <p className="text-[14px] font-bold text-ink">{classItem.teacher.name}</p>
            <p className="mt-1 text-[12px] text-muted">{classItem.teacher.department}</p>
            <p className="mt-3 text-[12px] font-semibold text-[#2f5fe0]">
              {classItem.teacher.email}
            </p>
          </div>
        </Card>

        <Card className="p-5">
          <CardHeader icon={CalendarDays} tone="pink" title="Weekly schedule" />
          {classItem.weeklySchedule.length ? (
            <div className="mt-4 space-y-2">
              {classItem.weeklySchedule.map((session) => (
                <div
                  key={session.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#f7f8fc] px-3.5 py-3"
                >
                  <p className="text-[12px] font-bold text-ink">{session.dayOfWeek}</p>
                  <p className="text-[11px] font-semibold tabular-nums text-muted">
                    {formatMockTime(session.startTime)} – {formatMockTime(session.endTime)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p role="status" className="mt-4 rounded-xl bg-[#f7f8fc] px-4 py-6 text-center text-xs text-muted">
              No weekly sessions are listed for this class.
            </p>
          )}
        </Card>
      </div>

      <Card className="p-5">
        <CardHeader icon={BookOpen} tone="purple" title="Learning materials" />
        {classItem.materials.length ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {classItem.materials.map((material) => (
              <article key={material.id} className="rounded-xl border border-line bg-white p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className={`rounded-md px-2 py-1 text-[9px] font-bold ${materialColors[material.kind]}`}>
                    {material.kind}
                  </span>
                  <time className="text-[10px] font-medium text-muted">
                    {formatMockDate(material.updatedAt, { day: "numeric", month: "short" })}
                  </time>
                </div>
                <h3 className="mt-2.5 text-[12px] font-bold text-ink">{material.title}</h3>
                <p className="mt-1 text-[11px] leading-5 text-muted">{material.description}</p>
              </article>
            ))}
          </div>
        ) : (
          <p role="status" className="mt-4 rounded-xl bg-[#f7f8fc] px-4 py-6 text-center text-xs text-muted">
            No learning materials have been added to this class yet.
          </p>
        )}
      </Card>

      <div className="grid items-start gap-4 xl:grid-cols-3">
        <Card className="p-5">
          <CardHeader
            icon={ClipboardList}
            tone="orange"
            title="Related assignments"
            action="View All"
            href="/assignments"
          />
          {classItem.assignments.length ? (
            <div className="mt-3 space-y-2">
              {classItem.assignments.map((assignment) => (
                <div key={assignment.id} className="rounded-xl bg-[#f7f8fc] px-3 py-3">
                  <p className="text-[11.5px] font-bold text-ink">{assignment.title}</p>
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[10px] font-medium text-muted">
                      Due {formatMockDate(assignment.dueAt, { day: "numeric", month: "short" })}
                    </p>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[9px] font-bold capitalize text-ink/70">
                      {assignment.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p role="status" className="mt-3 rounded-xl bg-[#f7f8fc] px-3 py-6 text-center text-xs text-muted">
              No assignments are linked to this class.
            </p>
          )}
        </Card>

        <Card className="p-5">
          <CardHeader
            icon={GraduationCap}
            tone="purple"
            title="Related exams"
            action="View All"
            href="/exams"
          />
          {classItem.exams.length ? (
            <div className="mt-3 space-y-2">
              {classItem.exams.map((exam) => (
                <div key={exam.id} className="rounded-xl bg-[#f7f8fc] px-3 py-3">
                  <p className="text-[11.5px] font-bold text-ink">{exam.title}</p>
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[10px] font-medium text-muted">
                      {formatMockDate(exam.startsAt, { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[9px] font-bold capitalize text-ink/70">
                      {exam.status}
                    </span>
                  </div>
                  <p className="mt-1 text-[10px] font-medium text-muted">{exam.room}</p>
                </div>
              ))}
            </div>
          ) : (
            <p role="status" className="mt-3 rounded-xl bg-[#f7f8fc] px-3 py-6 text-center text-xs text-muted">
              No exams are linked to this class.
            </p>
          )}
        </Card>

        <Card className="p-5">
          <CardHeader icon={Megaphone} tone="pink" title="Class announcements" />
          {classItem.announcements.length ? (
            <div className="mt-3 space-y-2">
              {classItem.announcements.map((announcement) => (
                <article key={announcement.id} className="rounded-xl bg-[#f7f8fc] px-3 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-[11.5px] font-bold text-ink">{announcement.title}</h3>
                    <time className="shrink-0 text-[9px] font-medium text-muted">
                      {formatMockDate(announcement.publishedAt, { day: "numeric", month: "short" })}
                    </time>
                  </div>
                  <p className="mt-1.5 text-[10.5px] leading-5 text-muted">{announcement.body}</p>
                </article>
              ))}
            </div>
          ) : (
            <p role="status" className="mt-3 rounded-xl bg-[#f7f8fc] px-3 py-6 text-center text-xs text-muted">
              No announcements have been posted for this class.
            </p>
          )}
        </Card>
      </div>

    </section>
  );
}
