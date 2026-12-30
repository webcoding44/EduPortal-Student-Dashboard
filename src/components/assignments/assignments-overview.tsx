"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowDownWideNarrow,
  ArrowUpWideNarrow,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  Search,
  SearchX,
  Upload,
} from "lucide-react";
import {
  formatMockDate,
  getAssignmentStatistics,
  searchRecords,
  sortRecords,
  studentProfile,
  subjects,
  teachers,
  type Assignment,
  type AssignmentStatus,
} from "@/lib/mock-data";
import { useAssignmentRecords } from "@/lib/mock-data/assignment-state";
import { Card, IconBox } from "@/components/dashboard/ui";

type AssignmentFilter = "all" | "pending" | "submitted" | "overdue" | "graded";

const statusStyles: Record<AssignmentStatus, string> = {
  pending: "bg-[#e0e9ff] text-[#2f5fe0]",
  submitted: "bg-[#dcf5e8] text-[#17915f]",
  overdue: "bg-[#ffecd7] text-[#c87515]",
  graded: "bg-[#ebe3fb] text-[#7a4fd6]",
};

const subjectById = new Map(subjects.map((subject) => [subject.id, subject]));
const teacherById = new Map(teachers.map((teacher) => [teacher.id, teacher]));

function AssignmentCard({ assignment }: { assignment: Assignment }) {
  const subject = subjectById.get(assignment.subjectId);
  const teacher = teacherById.get(assignment.teacherId);
  if (!subject || !teacher) {
    throw new Error(`Assignment "${assignment.id}" has an unknown subject or teacher`);
  }
  const submitted = assignment.status === "submitted" || assignment.status === "graded";

  return (
    <Card className="flex h-full flex-col p-5">
      <div className="flex items-start gap-3">
        <IconBox icon={FileText} tone={subject.tone} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <Link
              href={`/assignments/${assignment.id}`}
              className="text-[14px] leading-snug font-bold text-ink transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              {assignment.title}
            </Link>
            <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ${statusStyles[assignment.status]}`}>
              {assignment.status}
            </span>
          </div>
          <p className="mt-1 text-[11px] font-medium text-muted">
            {subject.name} · {subject.code}
          </p>
        </div>
      </div>

      <p className="mt-4 flex-1 text-[12px] leading-5 text-muted">{assignment.description}</p>

      <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-[#f7f8fc] p-3">
        <div>
          <p className="text-[9px] font-bold tracking-wide text-muted uppercase">Teacher</p>
          <p className="mt-1 truncate text-[11px] font-semibold text-ink">{teacher.name}</p>
        </div>
        <div>
          <p className="text-[9px] font-bold tracking-wide text-muted uppercase">Due date</p>
          <p className={`mt-1 text-[11px] font-semibold ${assignment.status === "overdue" ? "text-[#c87515]" : "text-ink"}`}>
            {formatMockDate(assignment.dueAt, { day: "numeric", month: "short", year: "numeric" })}
          </p>
        </div>
        <div>
          <p className="text-[9px] font-bold tracking-wide text-muted uppercase">Assigned</p>
          <p className="mt-1 text-[11px] font-semibold text-ink">
            {formatMockDate(assignment.assignedAt, { day: "numeric", month: "short", year: "numeric" })}
          </p>
        </div>
        <div>
          <p className="text-[9px] font-bold tracking-wide text-muted uppercase">Submission</p>
          <p className="mt-1 text-[11px] font-semibold text-ink">
            {assignment.submittedAt
              ? formatMockDate(assignment.submittedAt, { day: "numeric", month: "short", year: "numeric" })
              : "Not submitted"}
          </p>
        </div>
      </div>

      {assignment.submissionFileName && (
        <p className="mt-2 truncate text-[10px] font-medium text-muted">
          File: {assignment.submissionFileName}
        </p>
      )}

      <Link
        href={`/assignments/${assignment.id}`}
        className="mt-4 inline-flex w-fit items-center gap-2 rounded-lg px-1 py-1 text-[11.5px] font-bold text-[#2f5fe0] transition hover:gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        {submitted ? "View submission" : "View assignment"}
        {submitted ? <CheckCircle2 className="size-3.5" /> : <Upload className="size-3.5" />}
      </Link>
    </Card>
  );
}

export function AssignmentsOverview({
  initialStatus = "all",
}: {
  initialStatus?: AssignmentFilter;
}) {
  const assignmentRecords = useAssignmentRecords();
  const [query, setQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<AssignmentFilter>(initialStatus);
  const [sortDirection, setSortDirection] = useState<"ascending" | "descending">("ascending");
  const stats = getAssignmentStatistics(studentProfile.id, assignmentRecords);

  const studentAssignments = assignmentRecords.filter(
    (assignment) => assignment.studentId === studentProfile.id,
  );
  const searchedAssignments = searchRecords(
    studentAssignments,
    query,
    (assignment) => {
      const subject = subjectById.get(assignment.subjectId);
      const teacher = teacherById.get(assignment.teacherId);
      return [
        assignment.title,
        assignment.description,
        subject?.name ?? "",
        teacher?.name ?? "",
        assignment.status,
      ].join(" ");
    },
  );
  const filteredAssignments = searchedAssignments.filter((assignment) => {
    const matchesSubject = subjectFilter === "all" || assignment.subjectId === subjectFilter;
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "submitted"
        ? assignment.status === "submitted" || assignment.status === "graded"
        : assignment.status === statusFilter);
    return matchesSubject && matchesStatus;
  });
  const visibleAssignments = sortRecords(filteredAssignments, (left, right) => {
    const dueOrder = left.dueAt.localeCompare(right.dueAt);
    return sortDirection === "ascending" ? dueOrder : -dueOrder;
  });
  const hasActiveFilters = Boolean(
    query || subjectFilter !== "all" || statusFilter !== "all",
  );

  return (
    <section className="space-y-5">
      <header className="px-1 py-2">
        <p className="text-[11px] font-bold tracking-[0.16em] text-brand uppercase">EduPortal · Coursework</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-[30px]">Assignments</h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
          Keep track of deadlines, review your coursework, and submit your work.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total Assignments", value: studentAssignments.length, icon: FileText, tone: "blue" as const },
          { label: "Pending", value: stats.pending, icon: Clock3, tone: "pink" as const },
          { label: "Submitted", value: stats.submitted, icon: CheckCircle2, tone: "green" as const },
          { label: "Overdue", value: stats.overdue, icon: CalendarDays, tone: "orange" as const },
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

      <Card className="p-4 sm:p-5">
        <div className="grid gap-3 lg:grid-cols-[minmax(220px,1fr)_auto_auto_auto] lg:items-end">
          <label className="block">
            <span className="mb-1.5 block text-[11px] font-bold text-ink/80">Search assignments</span>
            <span className="flex h-10 items-center gap-2.5 rounded-xl border border-line bg-[#f9faff] px-3 text-muted transition focus-within:border-brand/50 focus-within:ring-2 focus-within:ring-brand/10">
              <Search className="size-4 shrink-0" />
              <input
                aria-label="Search assignments"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search title, subject, or teacher"
                className="min-w-0 flex-1 bg-transparent text-[12px] font-medium text-ink outline-none placeholder:text-muted"
                type="search"
              />
            </span>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[11px] font-bold text-ink/80">Subject</span>
            <select
              aria-label="Filter assignments by subject"
              value={subjectFilter}
              onChange={(event) => setSubjectFilter(event.target.value)}
              className="h-10 min-w-40 rounded-xl border border-line bg-white px-3 text-[12px] font-semibold text-ink outline-none focus:border-brand/50 focus:ring-2 focus:ring-brand/10"
            >
              <option value="all">All subjects</option>
              {subjects
                .filter((subject) => studentAssignments.some((assignment) => assignment.subjectId === subject.id))
                .map((subject) => (
                  <option key={subject.id} value={subject.id}>{subject.name}</option>
                ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[11px] font-bold text-ink/80">Status</span>
            <select
              aria-label="Filter assignments by status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as AssignmentFilter)}
              className="h-10 min-w-36 rounded-xl border border-line bg-white px-3 text-[12px] font-semibold text-ink outline-none focus:border-brand/50 focus:ring-2 focus:ring-brand/10"
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="submitted">Submitted</option>
              <option value="graded">Graded</option>
              <option value="overdue">Overdue</option>
            </select>
          </label>

          <div className="flex items-center justify-between gap-3">
            <p className="whitespace-nowrap text-[11px] font-semibold text-muted">
              {visibleAssignments.length} {visibleAssignments.length === 1 ? "assignment" : "assignments"}
            </p>
            <button
              type="button"
              aria-label={`Sort due date ${sortDirection === "ascending" ? "descending" : "ascending"}`}
              onClick={() =>
                setSortDirection((current) => current === "ascending" ? "descending" : "ascending")
              }
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-3 text-[11px] font-semibold text-ink transition hover:border-brand/40 hover:bg-[#f9faff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              {sortDirection === "ascending"
                ? <ArrowDownWideNarrow className="size-4" />
                : <ArrowUpWideNarrow className="size-4" />}
              Due date
            </button>
          </div>
        </div>
      </Card>

      {visibleAssignments.length ? (
        <div className="grid gap-4 xl:grid-cols-2">
          {visibleAssignments.map((assignment) => (
            <AssignmentCard key={assignment.id} assignment={assignment} />
          ))}
        </div>
      ) : (
        <Card className="px-5 py-12 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-[#e4ecff] text-[#3a6df0]">
            <SearchX className="size-5" />
          </span>
          <h2 className="mt-3 text-base font-bold text-ink">No assignments found</h2>
          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-muted">
            {studentAssignments.length
              ? "Try another search or adjust your filters to find an assignment."
              : "Your assignments will appear here when they are available."}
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
