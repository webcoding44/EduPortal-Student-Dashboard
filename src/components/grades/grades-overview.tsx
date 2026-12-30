"use client";

import { useState } from "react";
import {
  Award,
  BookOpen,
  CalendarDays,
  ChartColumn,
  ChevronDown,
  GraduationCap,
  Target,
  TrendingUp,
  UserRound,
} from "lucide-react";
import { Card, CardHeader, IconBox } from "@/components/dashboard/ui";
import {
  formatMockDate,
  getRecentExamResults,
  getSemesterGradebook,
  getSemesterGradeComparison,
  getSemesterGradeSummary,
  getSemesterPerformance,
  gradeScale,
  gradeWeights,
  performanceMonths,
  semesterPerformance,
  studentProfile,
  type GradeLetter,
  type GradebookRow,
  type SemesterId,
} from "@/lib/mock-data";

const gradeStyles: Record<GradeLetter, { badge: string; tile: string; bar: string }> = {
  A: {
    badge: "bg-[#dcf5e8] text-[#17915f]",
    tile: "bg-[#c9f0dc] text-[#17915f]",
    bar: "bg-[#1fa971]",
  },
  B: {
    badge: "bg-[#e0e9ff] text-[#2f5fe0]",
    tile: "bg-[#cfdcff] text-[#2f5fe0]",
    bar: "bg-[#3a6df0]",
  },
  C: {
    badge: "bg-[#ffecd7] text-[#c87515]",
    tile: "bg-[#ffe3bd] text-[#e08a16]",
    bar: "bg-[#f08a24]",
  },
  D: {
    badge: "bg-[#fff0f3] text-[#bc2451]",
    tile: "bg-[#fbcddd] text-[#e0306c]",
    bar: "bg-[#e0306c]",
  },
};

function formatScore(value: number): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 1,
    minimumFractionDigits: 0,
  }).format(value);
}

function formatPercent(value: number): string {
  return `${formatScore(value)}%`;
}

function getGradeRange(index: number): string {
  const band = gradeScale[index];
  if (!band) return "";
  if (index === 0) return `${band.minimumPercentage}–100%`;
  const previousBand = gradeScale[index - 1];
  if (band.minimumPercentage === 0) return `< ${previousBand.minimumPercentage}%`;
  return `${band.minimumPercentage}–${previousBand.minimumPercentage - 1}%`;
}

function ScoreProgress({
  label,
  value,
  grade,
}: {
  label: string;
  value: number;
  grade: GradeLetter;
}) {
  const boundedValue = Math.min(100, Math.max(0, value));
  return (
    <div className="min-w-[96px]">
      <div className="mb-1 flex items-center justify-between gap-2 text-[10px] font-semibold text-ink">
        <span>{label}</span>
        <span className="tabular-nums">{formatPercent(value)}</span>
      </div>
      <div
        role="progressbar"
        aria-label={`${label} score`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={boundedValue}
        className="h-1.5 overflow-hidden rounded-full bg-[#edf0f9]"
      >
        <span
          className={`block h-full rounded-full transition-[width] duration-500 ${gradeStyles[grade].bar}`}
          style={{ width: `${boundedValue}%` }}
        />
      </div>
    </div>
  );
}

function AcademicPerformanceChart({
  semesterId,
  name,
  values,
}: {
  semesterId: SemesterId;
  name: string;
  values: readonly number[];
}) {
  const width = 720;
  const top = 22;
  const base = 190;
  const left = 42;
  const right = width - 18;
  const points = values.map((value, index) => ({
    x: left + (values.length > 1 ? (index / (values.length - 1)) * (right - left) : 0),
    y: base - (value / 100) * (base - top),
    value,
  }));
  const linePoints = points.map(({ x, y }) => `${x},${y}`).join(" ");
  const areaPoints = points.length
    ? `${linePoints} ${points[points.length - 1].x},${base} ${points[0].x},${base}`
    : "";

  return (
    <svg
      viewBox={`0 0 ${width} 236`}
      preserveAspectRatio="none"
      className="mt-3 h-[220px] w-full"
      role="img"
      aria-label={`Monthly academic performance for ${name}`}
      data-semester={semesterId}
    >
      <defs>
        <linearGradient id="grades-chart-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ec3b78" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#ec3b78" stopOpacity="0.01" />
        </linearGradient>
      </defs>
      {[0, 25, 50, 75, 100].map((value) => {
        const y = base - (value / 100) * (base - top);
        return (
          <g key={value}>
            <line
              x1={left}
              x2={right}
              y1={y}
              y2={y}
              stroke="#e9edf7"
              strokeDasharray={value === 0 ? undefined : "4 5"}
            />
            <text
              x={left - 10}
              y={y + 3.5}
              textAnchor="end"
              fontSize="10"
              fill="#59627f"
            >
              {value}
            </text>
          </g>
        );
      })}
      {areaPoints && <polygon points={areaPoints} fill="url(#grades-chart-area)" />}
      {points.length > 1 && (
        <polyline
          points={linePoints}
          fill="none"
          stroke="#ec3b78"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      )}
      {points.map(({ x, y, value }, index) => (
        <g key={`${performanceMonths[index] ?? index}-${value}`}>
          <circle
            cx={x}
            cy={y}
            r="4.5"
            fill="white"
            stroke="#ec3b78"
            strokeWidth="2.5"
            aria-label={`${performanceMonths[index] ?? `Month ${index + 1}`}: ${value}%`}
          />
          <text
            x={x}
            y="218"
            textAnchor="middle"
            fontSize="10"
            fontWeight="500"
            fill="#59627f"
          >
            {performanceMonths[index] ?? ""}
          </text>
        </g>
      ))}
    </svg>
  );
}

function SemesterComparison({
  selectedSemester,
  onSelect,
}: {
  selectedSemester: SemesterId;
  onSelect: (semesterId: SemesterId) => void;
}) {
  const comparisons = getSemesterGradeComparison(studentProfile.id);

  if (!comparisons.length) {
    return (
      <p role="status" className="mt-5 rounded-xl bg-[#f7f8fc] px-4 py-5 text-center text-xs text-muted">
        Semester comparison will appear when results are available.
      </p>
    );
  }

  return (
    <div className="mt-5 space-y-4">
      {comparisons.map((semester) => {
        const isSelected = semester.id === selectedSemester;
        return (
          <button
            key={semester.id}
            type="button"
            aria-label={`Select ${semester.name}, average ${formatPercent(semester.averageScore)}`}
            aria-pressed={isSelected}
            onClick={() => onSelect(semester.id)}
            className={`block w-full rounded-xl border p-3 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
              isSelected
                ? "border-brand/35 bg-[#fff7fa]"
                : "border-line/70 bg-white hover:border-brand/25 hover:bg-[#fafbfe]"
            }`}
          >
            <div className="mb-2 flex items-center justify-between gap-3">
              <span className="text-[12px] font-bold text-ink">{semester.name}</span>
              <span className="text-[12px] font-extrabold tabular-nums text-ink">
                {formatPercent(semester.averageScore)}
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={`${semester.name} average`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={semester.averageScore}
              className="h-2 overflow-hidden rounded-full bg-[#edf0f9]"
            >
              <span
                className={`block h-full rounded-full transition-[width] duration-500 ${
                  isSelected ? "bg-brand" : "bg-[#8a9bef]"
                }`}
                style={{ width: `${Math.min(100, Math.max(0, semester.averageScore))}%` }}
              />
            </div>
            <span className="mt-1.5 block text-[10px] font-medium text-muted">
              {semester.subjectCount} subjects · select to view
            </span>
          </button>
        );
      })}
    </div>
  );
}

function GradeTableRow({ result }: { result: GradebookRow }) {
  return (
    <tr className="border-b border-line/70 last:border-0">
      <td className="py-3.5 pr-4">
        <p className="font-bold text-ink">{result.subject}</p>
        <p className="mt-0.5 text-[10px] font-medium text-muted">{result.subjectCode}</p>
      </td>
      <td className="py-3.5 pr-4 text-[11px] font-semibold text-ink/80">
        <span className="inline-flex items-center gap-1.5">
          <UserRound className="size-3.5 text-muted" />
          {result.teacher.name}
        </span>
      </td>
      <td className="py-3.5 pr-4">
        <ScoreProgress
          label="Assignment"
          value={(result.assignmentScore / result.assignmentMaxScore) * 100}
          grade={result.grade}
        />
      </td>
      <td className="py-3.5 pr-4">
        <ScoreProgress
          label="Exam"
          value={(result.examScore / result.examMaxScore) * 100}
          grade={result.grade}
        />
      </td>
      <td className="py-3.5 pr-4">
        <div className="flex items-center gap-2">
          <span className={`grid size-8 place-items-center rounded-lg text-sm font-extrabold ${gradeStyles[result.grade].tile}`}>
            {result.grade}
          </span>
          <span className="text-[11px] font-bold text-ink">{formatPercent(result.score)}</span>
        </div>
      </td>
      <td className="py-3.5 text-[11px] font-semibold text-ink/80">
        {result.performanceIndicator}
      </td>
    </tr>
  );
}

function GradeSubjectCard({ result }: { result: GradebookRow }) {
  return (
    <article className="rounded-xl border border-line/70 bg-white p-3.5">
      <div className="flex items-start gap-3">
        <span className={`grid size-9 shrink-0 place-items-center rounded-xl text-sm font-extrabold ${gradeStyles[result.grade].tile}`}>
          {result.grade}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="truncate text-[12px] font-bold text-ink">{result.subject}</h3>
              <p className="mt-0.5 text-[10px] font-medium text-muted">
                {result.subjectCode} · {result.teacher.name}
              </p>
            </div>
            <span className="shrink-0 text-[12px] font-extrabold text-ink">
              {formatPercent(result.score)}
            </span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <ScoreProgress
              label="Assignment"
              value={(result.assignmentScore / result.assignmentMaxScore) * 100}
              grade={result.grade}
            />
            <ScoreProgress
              label="Exam"
              value={(result.examScore / result.examMaxScore) * 100}
              grade={result.grade}
            />
          </div>
          <p className="mt-3 text-[10px] font-semibold text-muted">
            Performance: <span className="text-ink">{result.performanceIndicator}</span>
          </p>
        </div>
      </div>
    </article>
  );
}

export function GradesOverview() {
  const [selectedSemester, setSelectedSemester] = useState<SemesterId>(
    studentProfile.currentSemester,
  );
  const [subjectFilter, setSubjectFilter] = useState("all");
  const summary = getSemesterGradeSummary(selectedSemester, studentProfile.id);
  const allResults = getSemesterGradebook(selectedSemester, studentProfile.id);
  const results =
    subjectFilter === "all"
      ? allResults
      : allResults.filter((result) => result.subjectId === subjectFilter);
  const recentResults = getRecentExamResults(
    selectedSemester,
    studentProfile.id,
    subjectFilter === "all" ? undefined : subjectFilter,
  );
  const performanceSeries = getSemesterPerformance(selectedSemester);
  const highestSubject = summary.highestPerformingSubject;

  const changeSemester = (value: string) => {
    const semester = semesterPerformance.find((item) => item.id === value);
    if (!semester) return;
    setSelectedSemester(semester.id);
    setSubjectFilter("all");
  };

  const stats = [
    {
      label: "Overall Average Score",
      value: summary.subjectCount ? formatPercent(summary.averageScore) : "—",
      detail: summary.grade
        ? `${summary.grade} · ${summary.performanceIndicator} performance`
        : "No semester results available",
      icon: ChartColumn,
      tone: "pink" as const,
    },
    {
      label: "Total Subjects",
      value: String(summary.subjectCount),
      detail: "with published grades",
      icon: BookOpen,
      tone: "blue" as const,
    },
    {
      label: "Highest Performing Subject",
      value: highestSubject?.subject ?? "—",
      detail: highestSubject
        ? `${formatPercent(highestSubject.score)} · ${highestSubject.grade} grade`
        : "No graded subjects",
      icon: Award,
      tone: "orange" as const,
    },
    {
      label: "Academic Performance",
      value: summary.performanceIndicator,
      detail: summary.grade
        ? `Overall grade ${summary.grade} · ${summary.subjectCount} subjects`
        : "Your indicator will appear with results",
      icon: TrendingUp,
      tone: "green" as const,
    },
  ];

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4 px-1 py-2">
        <div>
          <p className="text-[11px] font-bold tracking-[0.16em] text-brand uppercase">
            EduPortal · Academics
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-[30px]">
            Grades
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
            Follow your academic progress, review subject results, and compare semester performance.
          </p>
        </div>
        <label className="block">
          <span className="mb-1.5 block text-[11px] font-bold text-ink/80">Semester</span>
          <span className="relative block">
            <select
              aria-label="Select grades semester"
              value={selectedSemester}
              onChange={(event) => changeSemester(event.target.value)}
              className="h-10 min-w-44 appearance-none rounded-xl border border-line bg-white py-0 pr-9 pl-3 text-[12px] font-semibold text-ink shadow-sm outline-none transition hover:border-brand/40 focus:border-brand/50 focus:ring-2 focus:ring-brand/10"
            >
              {semesterPerformance.map((semester) => (
                <option key={semester.id} value={semester.id}>
                  {semester.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted" />
          </span>
        </label>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="flex min-h-28 items-center gap-3.5 p-4 sm:p-5">
            <IconBox icon={stat.icon} tone={stat.tone} />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-muted">{stat.label}</p>
              <p className="mt-1 truncate text-[20px] leading-tight font-extrabold text-ink">
                {stat.value}
              </p>
              <p className="mt-1 truncate text-[10px] font-medium text-muted">{stat.detail}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.8fr)]">
        <Card className="min-w-0 p-4 sm:p-5">
          <CardHeader
            icon={ChartColumn}
            tone="green"
            title="Academic Performance Chart"
          />
          {performanceSeries ? (
            <>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] font-semibold text-muted">
                  Monthly trend · {performanceSeries.name}
                </p>
                <span className="rounded-full bg-[#fff0f5] px-2.5 py-1 text-[10px] font-bold text-brand">
                  Semester average {formatPercent(summary.averageScore)}
                </span>
              </div>
              <AcademicPerformanceChart
                semesterId={selectedSemester}
                name={performanceSeries.name}
                values={performanceSeries.values}
              />
            </>
          ) : (
            <p role="status" className="mt-5 rounded-xl bg-[#f7f8fc] px-4 py-6 text-center text-xs text-muted">
              No monthly performance data is available for this semester.
            </p>
          )}
        </Card>

        <Card className="p-4 sm:p-5">
          <CardHeader
            icon={TrendingUp}
            tone="purple"
            title="Semester Comparison"
          />
          <p className="mt-2 text-[11px] leading-5 text-muted">
            Average final score across each semester. Select a semester to update this report.
          </p>
          <SemesterComparison
            selectedSemester={selectedSemester}
            onSelect={changeSemester}
          />
        </Card>
      </div>

      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <CardHeader icon={GraduationCap} tone="pink" title="Subject-wise Grades" />
          <label className="block">
            <span className="mb-1 block text-[10px] font-bold text-ink/80">Subject filter</span>
            <span className="relative block">
              <select
                aria-label="Filter grades by subject"
                value={subjectFilter}
                onChange={(event) => setSubjectFilter(event.target.value)}
                className="h-9 min-w-40 appearance-none rounded-lg border border-line bg-white py-0 pr-8 pl-3 text-[11px] font-semibold text-ink outline-none focus:border-brand/50 focus:ring-2 focus:ring-brand/10"
              >
                <option value="all">All subjects</option>
                {allResults.map((result) => (
                  <option key={result.subjectId} value={result.subjectId}>
                    {result.subject}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-muted" />
            </span>
          </label>
        </div>
        <p className="mt-3 text-[11px] text-muted">
          Final score: coursework {Math.round(gradeWeights.assignment * 100)}% + examination{" "}
          {Math.round(gradeWeights.exam * 100)}%.
        </p>

        {results.length ? (
          <>
            <div className="mt-4 hidden overflow-x-auto md:block">
              <table aria-label="Subject grades" className="w-full min-w-[850px] border-collapse text-left text-[11px]">
                <thead>
                  <tr className="border-b border-line text-[9px] font-bold tracking-wide text-muted uppercase">
                    <th scope="col" className="pb-2.5 pr-4">Subject</th>
                    <th scope="col" className="pb-2.5 pr-4">Teacher</th>
                    <th scope="col" className="pb-2.5 pr-4">Assignment Score</th>
                    <th scope="col" className="pb-2.5 pr-4">Exam Score</th>
                    <th scope="col" className="pb-2.5 pr-4">Final Grade</th>
                    <th scope="col" className="pb-2.5">Performance Indicator</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((result) => (
                    <GradeTableRow key={result.resultId} result={result} />
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 md:hidden">
              {results.map((result) => (
                <GradeSubjectCard key={result.resultId} result={result} />
              ))}
            </div>
          </>
        ) : (
          <p role="status" className="mt-4 rounded-xl bg-[#f7f8fc] px-4 py-6 text-center text-xs text-muted">
            No grades match this subject filter for the selected semester.
          </p>
        )}

        <div className="mt-5 border-t border-line/70 pt-4">
          <p className="text-[10px] font-bold text-ink">Grading scale</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {gradeScale.map((band, index) => (
              <span
                key={band.grade}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10px] font-semibold ${gradeStyles[band.grade].badge}`}
              >
                <span className="font-extrabold">{band.grade}</span>
                <span>{getGradeRange(index)}</span>
                <span className="opacity-80">· {band.performanceIndicator}</span>
              </span>
            ))}
          </div>
        </div>
      </Card>

      <Card className="p-4 sm:p-5">
        <CardHeader
          icon={CalendarDays}
          tone="blue"
          title="Recent Examination Results"
        />
        <p className="mt-2 text-[11px] text-muted">
          Published end-term exam scores for {semesterPerformance.find((item) => item.id === selectedSemester)?.name}.
        </p>
        {recentResults.length ? (
          <>
            <div className="mt-4 hidden overflow-x-auto md:block">
              <table aria-label="Recent examination results" className="w-full min-w-[680px] border-collapse text-left text-[11px]">
                <thead>
                  <tr className="border-b border-line text-[9px] font-bold tracking-wide text-muted uppercase">
                    <th scope="col" className="pb-2.5 pr-4">Examination</th>
                    <th scope="col" className="pb-2.5 pr-4">Teacher</th>
                    <th scope="col" className="pb-2.5 pr-4">Score</th>
                    <th scope="col" className="pb-2.5 pr-4">Grade</th>
                    <th scope="col" className="pb-2.5">Result Released</th>
                  </tr>
                </thead>
                <tbody>
                  {recentResults.map((result) => (
                    <tr key={result.resultId} className="border-b border-line/70 last:border-0">
                      <td className="py-3.5 pr-4">
                        <p className="font-bold text-ink">{result.title}</p>
                        <p className="mt-0.5 text-[10px] text-muted">{result.subject}</p>
                      </td>
                      <td className="py-3.5 pr-4 font-semibold text-ink/80">{result.teacher.name}</td>
                      <td className="py-3.5 pr-4 font-bold tabular-nums text-ink">
                        {formatScore(result.score)} / {formatScore(result.maxScore)}
                        <span className="ml-1.5 text-[10px] font-semibold text-muted">
                          ({formatPercent(result.percentage)})
                        </span>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold ${gradeStyles[result.grade].badge}`}>
                          {result.grade} · {result.performanceIndicator}
                        </span>
                      </td>
                      <td className="py-3.5 font-semibold text-ink/80">
                        {formatMockDate(result.releasedAt, {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 grid gap-3 md:hidden">
              {recentResults.map((result) => (
                <article key={result.resultId} className="rounded-xl border border-line/70 bg-white p-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-[11px] font-bold text-ink">{result.title}</h3>
                      <p className="mt-1 text-[10px] text-muted">
                        {result.subject} · {result.teacher.name}
                      </p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-extrabold ${gradeStyles[result.grade].badge}`}>
                      {result.grade}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2 text-[10px]">
                    <span className="font-bold text-ink">
                      {formatScore(result.score)} / {formatScore(result.maxScore)} ({formatPercent(result.percentage)})
                    </span>
                    <span className="text-muted">
                      Released {formatMockDate(result.releasedAt, { day: "numeric", month: "short" })}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </>
        ) : (
          <p role="status" className="mt-4 rounded-xl bg-[#f7f8fc] px-4 py-6 text-center text-xs text-muted">
            No examination results are available for the selected semester and subject.
          </p>
        )}
      </Card>

      <div className="flex items-start gap-2 rounded-xl border border-[#e7ebf7] bg-white/70 px-3.5 py-3 text-[10px] leading-5 text-muted">
        <Target className="mt-0.5 size-3.5 shrink-0 text-brand" />
        <p>
          Final grades are calculated from the centralized coursework and exam scores using the
          weighting shown above. The dashboard uses the same final subject grades and semester trend.
        </p>
      </div>
    </section>
  );
}
