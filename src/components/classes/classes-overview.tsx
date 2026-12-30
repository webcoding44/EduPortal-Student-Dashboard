"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  CircleCheck,
  Code2,
  Database,
  Globe,
  LayoutGrid,
  List,
  Search,
  SearchX,
  Smartphone,
  Users,
  type LucideIcon,
} from "lucide-react";
import {
  filterRecords,
  formatMockDate,
  formatMockTime,
  getClassCatalog,
  getClassStatistics,
  searchRecords,
  type ClassOverview,
  type ClassStatus,
  type SubjectIcon,
} from "@/lib/mock-data";
import { Card, IconBox } from "@/components/dashboard/ui";

const classCatalog = getClassCatalog();
const classStatistics = getClassStatistics();

const subjectIcons: Record<SubjectIcon, LucideIcon> = {
  code: Code2,
  globe: Globe,
  database: Database,
  phone: Smartphone,
};

const statusStyles: Record<ClassStatus, string> = {
  active: "bg-[#dcf5e8] text-[#17915f]",
  completed: "bg-[#ebe3fb] text-[#7a4fd6]",
};

function ClassCard({ classItem, view }: { classItem: ClassOverview; view: "grid" | "list" }) {
  const SubjectIconComponent = subjectIcons[classItem.subject.icon];
  const nextClass = classItem.nextClass
    ? `${formatMockDate(classItem.nextClass.date, { weekday: "short", day: "numeric", month: "short" })} · ${classItem.nextClass.startTime}`
    : "No upcoming sessions";

  return (
    <Card
      className={`p-5 ${
        view === "list"
          ? "lg:grid lg:grid-cols-[minmax(0,1.35fr)_minmax(230px,0.8fr)] lg:gap-6"
          : ""
      }`}
    >
      <div className="min-w-0">
        <div className="flex items-start gap-3">
          <IconBox icon={SubjectIconComponent} tone={classItem.subject.tone} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/classes/${classItem.id}`}
                className="text-[16px] leading-tight font-bold text-ink transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                {classItem.subject.name}
              </Link>
              <span
                className={`rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ${statusStyles[classItem.content.status]}`}
              >
                {classItem.content.status}
              </span>
            </div>
            <p className="mt-1 text-[12px] font-medium text-muted">
              {classItem.subject.code} · {classItem.enrollment.term}
            </p>
          </div>
        </div>

        <p className="mt-4 text-[12.5px] leading-5 text-muted">{classItem.content.description}</p>

        <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold text-ink/75">
          <span className="rounded-lg bg-[#f4f6fd] px-2.5 py-1.5">{classItem.enrollment.room}</span>
          <span className="rounded-lg bg-[#f4f6fd] px-2.5 py-1.5">{classItem.enrollment.section}</span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-[#f4f6fd] px-2.5 py-1.5">
            <Users className="size-3.5 text-muted" />
            {classItem.content.enrolledStudents} students
          </span>
        </div>

        <div className="mt-4">
          <p className="text-[10px] font-bold tracking-wide text-muted uppercase">Weekly schedule</p>
          {classItem.weeklySchedule.length ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {classItem.weeklySchedule.map((session) => (
                <span
                  key={session.id}
                  className="rounded-lg border border-line bg-white px-2.5 py-1.5 text-[10.5px] font-semibold text-ink/80"
                >
                  {session.dayOfWeek.slice(0, 3)} · {formatMockTime(session.startTime)}–{formatMockTime(session.endTime)}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-xs text-muted">No weekly sessions listed.</p>
          )}
        </div>
      </div>

      <div className={`mt-5 min-w-0 border-t border-line pt-4 ${view === "list" ? "lg:mt-0 lg:border-t-0 lg:border-l lg:pt-1 lg:pl-6" : ""}`}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#e0e9ff] text-[#3a6df0]">
              <BookOpen className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold tracking-wide text-muted uppercase">Instructor</p>
              <p className="truncate text-[12px] font-bold text-ink">{classItem.teacher.name}</p>
            </div>
          </div>
          <p className="shrink-0 text-[12px] font-extrabold tabular-nums text-ink">
            {classItem.content.progress}%
          </p>
        </div>
        <div
          role="progressbar"
          aria-label={`${classItem.subject.name} course progress`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={classItem.content.progress}
          className="mt-3 h-2 overflow-hidden rounded-full bg-[#edf0f9]"
        >
          <span
            className="block h-full rounded-full transition-[width] duration-500"
            style={{
              width: `${classItem.content.progress}%`,
              backgroundColor: classItem.subject.color,
            }}
          />
        </div>
        <p className="mt-1.5 text-[10.5px] font-medium text-muted">Course progress</p>

        <div className="mt-4 rounded-xl bg-[#f7f8fc] px-3 py-2.5">
          <p className="text-[10px] font-bold tracking-wide text-muted uppercase">Next class</p>
          <p className="mt-1 text-[12px] font-bold text-ink">{nextClass}</p>
          {classItem.nextClass && (
            <p className="mt-0.5 text-[10.5px] font-medium text-muted">
              {classItem.nextClass.dayOfWeek} · {classItem.nextClass.room}
            </p>
          )}
        </div>

        <Link
          href={`/classes/${classItem.id}`}
          className="mt-4 inline-flex items-center gap-1 rounded-lg text-[12px] font-bold text-[#2f5fe0] transition hover:gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          View class details
          <ChevronRight className="size-4" />
        </Link>
      </div>
    </Card>
  );
}

export function ClassesOverview() {
  const [query, setQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | ClassStatus>("all");
  const [view, setView] = useState<"grid" | "list">("grid");

  const subjects = Array.from(
    new Map(classCatalog.map((classItem) => [classItem.subject.id, classItem.subject])).values(),
  ).sort((left, right) => left.name.localeCompare(right.name));

  const searchedClasses = searchRecords(
    classCatalog,
    query,
    (classItem) =>
      [
        classItem.subject.name,
        classItem.subject.code,
        classItem.teacher.name,
        classItem.content.description,
        classItem.enrollment.room,
      ].join(" "),
  );
  const visibleClasses = filterRecords(
    searchedClasses,
    (classItem) =>
      (subjectFilter === "all" || classItem.subject.id === subjectFilter) &&
      (statusFilter === "all" || classItem.content.status === statusFilter),
  );

  const hasActiveFilters = Boolean(query || subjectFilter !== "all" || statusFilter !== "all");

  return (
    <section className="space-y-5">
      <header className="px-1 py-2">
        <p className="text-[11px] font-bold tracking-[0.16em] text-brand uppercase">EduPortal · Learning</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-[30px]">My Classes</h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
          Explore your courses, keep track of progress, and find everything you need for class.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Total Classes", value: classStatistics.total, icon: BookOpen, tone: "blue" as const },
          { label: "Active Classes", value: classStatistics.active, icon: CircleCheck, tone: "green" as const },
          { label: "Completed Classes", value: classStatistics.completed, icon: CheckCircle2, tone: "purple" as const },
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
            <span className="mb-1.5 block text-[11px] font-bold text-ink/80">Search classes</span>
            <span className="flex h-10 items-center gap-2.5 rounded-xl border border-line bg-[#f9faff] px-3 text-muted transition focus-within:border-brand/50 focus-within:ring-2 focus-within:ring-brand/10">
              <Search className="size-4 shrink-0" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search subject, teacher, or classroom"
                className="min-w-0 flex-1 bg-transparent text-[12px] font-medium text-ink outline-none placeholder:text-muted"
                type="search"
              />
            </span>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[11px] font-bold text-ink/80">Subject</span>
            <select
              aria-label="Filter by subject"
              value={subjectFilter}
              onChange={(event) => setSubjectFilter(event.target.value)}
              className="h-10 min-w-40 rounded-xl border border-line bg-white px-3 text-[12px] font-semibold text-ink outline-none transition focus:border-brand/50 focus:ring-2 focus:ring-brand/10"
            >
              <option value="all">All subjects</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[11px] font-bold text-ink/80">Status</span>
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as "all" | ClassStatus)}
              className="h-10 min-w-36 rounded-xl border border-line bg-white px-3 text-[12px] font-semibold text-ink outline-none transition focus:border-brand/50 focus:ring-2 focus:ring-brand/10"
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </select>
          </label>

          <div className="flex items-center justify-between gap-3">
            <p className="whitespace-nowrap text-[11px] font-semibold text-muted">
              {visibleClasses.length} {visibleClasses.length === 1 ? "class" : "classes"}
            </p>
            <div className="flex rounded-xl border border-line bg-[#f7f8fc] p-1" role="group" aria-label="Class view">
              <button
                type="button"
                aria-label="Grid view"
                aria-pressed={view === "grid"}
                onClick={() => setView("grid")}
                className={`grid size-8 place-items-center rounded-lg transition ${
                  view === "grid" ? "bg-white text-brand shadow-sm" : "text-muted hover:text-ink"
                }`}
              >
                <LayoutGrid className="size-4" />
              </button>
              <button
                type="button"
                aria-label="List view"
                aria-pressed={view === "list"}
                onClick={() => setView("list")}
                className={`grid size-8 place-items-center rounded-lg transition ${
                  view === "list" ? "bg-white text-brand shadow-sm" : "text-muted hover:text-ink"
                }`}
              >
                <List className="size-4" />
              </button>
            </div>
          </div>
        </div>
      </Card>

      {visibleClasses.length ? (
        <div className={view === "grid" ? "grid gap-4 xl:grid-cols-2" : "space-y-4"}>
          {visibleClasses.map((classItem) => (
            <ClassCard key={classItem.id} classItem={classItem} view={view} />
          ))}
        </div>
      ) : (
        <Card className="px-5 py-12 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-[#e4ecff] text-[#3a6df0]">
            <SearchX className="size-5" />
          </span>
          <h2 className="mt-3 text-base font-bold text-ink">No classes found</h2>
          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-muted">
            {classCatalog.length
              ? "Try another search or adjust your filters to find a class."
              : "Your classes will appear here when you are enrolled."}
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
