"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleSlash2,
  Clock3,
  GraduationCap,
  MapPin,
  Search,
  SearchX,
} from "lucide-react";
import { Card, IconBox } from "@/components/dashboard/ui";
import {
  formatMockDate,
  formatMockTime,
  getExamCatalog,
  getExamStatistics,
  MOCK_TODAY,
  searchRecords,
  sortRecords,
  type ExamCatalogItem,
  type ExamStatus,
} from "@/lib/mock-data";

type ExamStatusFilter = "all" | ExamStatus;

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

const statusDotStyles: Record<ExamStatus, string> = {
  scheduled: "bg-[#3a6df0]",
  completed: "bg-[#1fa971]",
  cancelled: "bg-[#e0306c]",
};

const examTypeLabels = {
  midterm: "Midterm",
  "end-term": "End-term",
  practical: "Practical",
  quiz: "Quiz",
} as const;

const examCatalog = getExamCatalog();
const initialMonth = getExamCatalog().find(({ exam }) => exam.status === "scheduled")
  ?.exam.startsAt.slice(0, 7) ?? MOCK_TODAY.slice(0, 7);

function getCalendarDays(monthKey: string) {
  const [year, month] = monthKey.split("-").map(Number);
  const firstDay = new Date(year, month - 1, 1, 12);
  const daysInMonth = new Date(year, month, 0, 12).getDate();
  const leadingDays = (firstDay.getDay() + 6) % 7;
  const totalDays = Math.ceil((leadingDays + daysInMonth) / 7) * 7;

  return Array.from({ length: totalDays }, (_, index) => {
    const date = new Date(year, month - 1, index - leadingDays + 1, 12);
    const dateKey = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");
    return {
      dateKey,
      day: date.getDate(),
      isCurrentMonth: date.getMonth() === month - 1,
    };
  });
}

function shiftMonth(monthKey: string, offset: number): string {
  const [year, month] = monthKey.split("-").map(Number);
  const date = new Date(year, month - 1 + offset, 1, 12);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function formatMonth(monthKey: string): string {
  const [year, month] = monthKey.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(
    new Date(year, month - 1, 1, 12),
  );
}

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (!hours) return `${minutes} min`;
  return remainingMinutes ? `${hours} hr ${remainingMinutes} min` : `${hours} hr`;
}

function ExamCard({ item }: { item: ExamCatalogItem }) {
  const { exam, subject, teacher, durationMinutes } = item;

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <IconBox icon={CalendarDays} tone={subject.tone} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <Link
              href={`/exams/${exam.id}`}
              className="text-[14px] leading-snug font-bold text-ink transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              {exam.title}
            </Link>
            <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${statusStyles[exam.status]}`}>
              {statusLabels[exam.status]}
            </span>
          </div>
          <p className="mt-1 text-[11px] font-medium text-muted">
            {subject.name} · {subject.code}
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-[#f7f8fc] p-3 sm:grid-cols-3">
        <div>
          <p className="text-[9px] font-bold tracking-wide text-muted uppercase">Exam date</p>
          <p className="mt-1 text-[11px] font-semibold text-ink">
            {formatMockDate(exam.startsAt, { day: "numeric", month: "short", year: "numeric" })}
          </p>
        </div>
        <div>
          <p className="text-[9px] font-bold tracking-wide text-muted uppercase">Start time</p>
          <p className="mt-1 text-[11px] font-semibold text-ink">
            {formatMockTime(exam.startsAt.slice(11, 16))}
          </p>
        </div>
        <div>
          <p className="text-[9px] font-bold tracking-wide text-muted uppercase">Duration</p>
          <p className="mt-1 text-[11px] font-semibold text-ink">{formatDuration(durationMinutes)}</p>
        </div>
        <div>
          <p className="text-[9px] font-bold tracking-wide text-muted uppercase">Classroom</p>
          <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-ink">
            <MapPin className="size-3 shrink-0 text-muted" />
            {exam.room}
          </p>
        </div>
        <div>
          <p className="text-[9px] font-bold tracking-wide text-muted uppercase">Exam type</p>
          <p className="mt-1 text-[11px] font-semibold text-ink">{examTypeLabels[exam.examType]}</p>
        </div>
        <div>
          <p className="text-[9px] font-bold tracking-wide text-muted uppercase">Teacher</p>
          <p className="mt-1 truncate text-[11px] font-semibold text-ink">{teacher.name}</p>
        </div>
      </div>

      <Link
        href={`/exams/${exam.id}`}
        className="mt-3 inline-flex items-center gap-2 rounded-lg px-1 py-1 text-[11.5px] font-bold text-[#2f5fe0] transition hover:gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        View exam details
        <ChevronRight className="size-3.5" />
      </Link>
    </Card>
  );
}

export function ExamsOverview() {
  const [query, setQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<ExamStatusFilter>("all");
  const [visibleMonth, setVisibleMonth] = useState(initialMonth);
  const statistics = getExamStatistics();
  const searchedExams = searchRecords(examCatalog, query, ({ exam, subject, teacher }) =>
    [
      exam.title,
      exam.room,
      exam.examType,
      exam.status,
      subject.name,
      subject.code,
      teacher.name,
    ].join(" "),
  );
  const visibleExams = sortRecords(
    searchedExams.filter(({ exam }) => {
      const matchesSubject = subjectFilter === "all" || exam.subjectId === subjectFilter;
      const matchesStatus = statusFilter === "all" || exam.status === statusFilter;
      return matchesSubject && matchesStatus;
    }),
    (left, right) => left.exam.startsAt.localeCompare(right.exam.startsAt),
  );
  const examGroups: Array<{ title: string; status: ExamStatus; description: string }> = [
    { title: "Upcoming Exams", status: "scheduled", description: "Your next scheduled assessments." },
    { title: "Completed Exams", status: "completed", description: "Past assessments from your courses." },
    { title: "Cancelled Exams", status: "cancelled", description: "Assessments that are no longer taking place." },
  ];
  const days = getCalendarDays(visibleMonth);
  const examsByDate = new Map<string, ExamCatalogItem[]>();
  for (const item of visibleExams) {
    const dateKey = item.exam.startsAt.slice(0, 10);
    examsByDate.set(dateKey, [...(examsByDate.get(dateKey) ?? []), item]);
  }
  const hasActiveFilters = Boolean(query || subjectFilter !== "all" || statusFilter !== "all");

  return (
    <section className="space-y-5">
      <header className="px-1 py-2">
        <p className="text-[11px] font-bold tracking-[0.16em] text-brand uppercase">EduPortal · Assessments</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-[30px]">Exams</h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
          Review upcoming assessments, completed exams, and important exam-day information.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Upcoming Exams", value: statistics.upcoming, icon: Clock3, tone: "blue" as const },
          { label: "Completed Exams", value: statistics.completed, icon: CheckCircle2, tone: "green" as const },
          { label: "Total Scheduled Exams", value: statistics.scheduled, icon: GraduationCap, tone: "purple" as const },
        ].map((stat) => (
          <Card key={stat.label} className="flex items-center gap-3.5 p-4 sm:p-5">
            <IconBox icon={stat.icon} tone={stat.tone} />
            <div>
              <p className="text-[12px] font-semibold text-muted">{stat.label}</p>
              <p className="mt-0.5 text-[25px] leading-none font-extrabold tabular-nums text-ink">
                {stat.value}
              </p>
            </div>
          </Card>
        ))}
      </div>

      <Card className="overflow-hidden p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              <IconBox icon={CalendarRange} tone="pink" className="size-9" />
              <h2 className="text-[15px] font-bold text-ink">Examination Schedule</h2>
            </div>
            <p className="mt-2 text-[11px] text-muted">Select an exam to view its complete details.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => setVisibleMonth((month) => shiftMonth(month, -1))}
              className="grid size-9 place-items-center rounded-xl border border-line bg-white text-ink transition hover:border-brand/40 hover:bg-[#f9faff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <ChevronLeft className="size-4" />
            </button>
            <p aria-live="polite" className="min-w-32 text-center text-[12px] font-bold text-ink">
              {formatMonth(visibleMonth)}
            </p>
            <button
              type="button"
              aria-label="Next month"
              onClick={() => setVisibleMonth((month) => shiftMonth(month, 1))}
              className="grid size-9 place-items-center rounded-xl border border-line bg-white text-ink transition hover:border-brand/40 hover:bg-[#f9faff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <div className="min-w-[640px]">
            <div className="grid grid-cols-7 border-b border-line pb-2 text-center text-[10px] font-bold text-muted">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((weekday) => (
                <div key={weekday}>{weekday}</div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {days.map(({ dateKey, day, isCurrentMonth }) => {
                const dayExams = examsByDate.get(dateKey) ?? [];
                return (
                  <div
                    key={dateKey}
                    aria-label={`${formatMockDate(dateKey, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}${dayExams.length ? `, ${dayExams.length} exam${dayExams.length === 1 ? "" : "s"}` : ""}`}
                    className={`min-h-24 border-b border-r border-line/70 p-1.5 sm:min-h-28 sm:p-2 ${isCurrentMonth ? "bg-white" : "bg-[#fafbfe]"} ${dateKey === MOCK_TODAY ? "bg-[#fff7fa]" : ""}`}
                  >
                    <span className={`grid size-6 place-items-center rounded-full text-[10px] font-semibold ${dateKey === MOCK_TODAY ? "bg-brand text-white" : isCurrentMonth ? "text-ink" : "text-muted/60"}`}>
                      {day}
                    </span>
                    <div className="mt-1 space-y-1">
                      {dayExams.slice(0, 2).map(({ exam, subject }) => (
                        <Link
                          key={exam.id}
                          href={`/exams/${exam.id}`}
                          title={exam.title}
                          className={`block truncate rounded-md px-1.5 py-1 text-[9px] font-bold transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand ${statusStyles[exam.status]}`}
                        >
                          <span className={`mr-1 inline-block size-1.5 rounded-full align-middle ${statusDotStyles[exam.status]}`} />
                          {subject.name}
                        </Link>
                      ))}
                      {dayExams.length > 2 && (
                        <p className="px-1 text-[9px] font-semibold text-muted">
                          +{dayExams.length - 2} more
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[10px] font-semibold text-muted">
          {(["scheduled", "completed", "cancelled"] as const).map((status) => (
            <span key={status} className="inline-flex items-center gap-1.5">
              <span className={`size-2 rounded-full ${statusDotStyles[status]}`} />
              {statusLabels[status]}
            </span>
          ))}
        </div>
      </Card>

      <Card className="p-4 sm:p-5">
        <div className="grid gap-3 lg:grid-cols-[minmax(220px,1fr)_auto_auto] lg:items-end">
          <label className="block">
            <span className="mb-1.5 block text-[11px] font-bold text-ink/80">Search exams</span>
            <span className="flex h-10 items-center gap-2.5 rounded-xl border border-line bg-[#f9faff] px-3 text-muted transition focus-within:border-brand/50 focus-within:ring-2 focus-within:ring-brand/10">
              <Search className="size-4 shrink-0" />
              <input
                aria-label="Search exams"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search title, subject, room, or teacher"
                className="min-w-0 flex-1 bg-transparent text-[12px] font-medium text-ink outline-none placeholder:text-muted"
                type="search"
              />
            </span>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[11px] font-bold text-ink/80">Subject</span>
            <select
              aria-label="Filter exams by subject"
              value={subjectFilter}
              onChange={(event) => setSubjectFilter(event.target.value)}
              className="h-10 min-w-44 rounded-xl border border-line bg-white px-3 text-[12px] font-semibold text-ink outline-none focus:border-brand/50 focus:ring-2 focus:ring-brand/10"
            >
              <option value="all">All subjects</option>
              {[...new Map(examCatalog.map(({ subject }) => [subject.id, subject])).values()].map((subject) => (
                <option key={subject.id} value={subject.id}>{subject.name}</option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[11px] font-bold text-ink/80">Status</span>
            <select
              aria-label="Filter exams by status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as ExamStatusFilter)}
              className="h-10 min-w-40 rounded-xl border border-line bg-white px-3 text-[12px] font-semibold text-ink outline-none focus:border-brand/50 focus:ring-2 focus:ring-brand/10"
            >
              <option value="all">All statuses</option>
              <option value="scheduled">Upcoming</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </label>
        </div>
        <p aria-live="polite" className="mt-3 text-[11px] font-semibold text-muted">
          {visibleExams.length} {visibleExams.length === 1 ? "exam" : "exams"}
        </p>
      </Card>

      {visibleExams.length ? (
        <div className="space-y-5">
          {examGroups.map((group) => {
            const groupExams = visibleExams.filter(({ exam }) => exam.status === group.status);
            if (!groupExams.length) return null;
            const GroupIcon = group.status === "scheduled"
              ? Clock3
              : group.status === "completed"
                ? CheckCircle2
                : CircleSlash2;
            return (
              <section key={group.status} aria-labelledby={`exam-section-${group.status}`}>
                <div className="mb-3 flex items-center gap-2.5">
                  <span className={`grid size-8 place-items-center rounded-xl ${statusStyles[group.status]}`}>
                    <GroupIcon className="size-4" />
                  </span>
                  <div>
                    <h2 id={`exam-section-${group.status}`} className="text-[14px] font-bold text-ink">
                      {group.title}
                    </h2>
                    <p className="text-[10px] text-muted">{group.description}</p>
                  </div>
                  <span className="ml-auto rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-muted shadow-sm">
                    {groupExams.length}
                  </span>
                </div>
                <div className="grid gap-3 xl:grid-cols-2">
                  {groupExams.map((item) => <ExamCard key={item.exam.id} item={item} />)}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <Card className="px-5 py-12 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-[#e4ecff] text-[#3a6df0]">
            <SearchX className="size-5" />
          </span>
          <h2 className="mt-3 text-base font-bold text-ink">No exams found</h2>
          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-muted">
            {examCatalog.length
              ? "Try another search or adjust your filters to find an exam."
              : "Your exam schedule will appear here when it is available."}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSubjectFilter("all");
                setStatusFilter("all");
              }}
              className="mt-4 rounded-lg px-3 py-2 text-xs font-bold text-[#2f5fe0] transition hover:bg-[#e8eefe]"
            >
              Clear filters
            </button>
          )}
        </Card>
      )}
    </section>
  );
}
