"use client";

import { useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Clock3,
  MapPin,
  SearchX,
  Sun,
  UserRound,
} from "lucide-react";
import { Card, IconBox } from "@/components/dashboard/ui";
import {
  attendanceHolidays,
  formatMockDate,
  formatMockTime,
  getAttendanceHistory,
  getAttendanceStatistics,
  getSubjectAttendanceStatistics,
  MOCK_TODAY,
  studentProfile,
  subjects,
  type AttendanceHistoryItem,
  type AttendanceStatus,
} from "@/lib/mock-data";

type CalendarStatus = AttendanceStatus | "holiday";

const statusStyles: Record<CalendarStatus, { label: string; badge: string; dot: string }> = {
  present: { label: "Present", badge: "bg-[#dcf5e8] text-[#17915f]", dot: "bg-[#1fa971]" },
  absent: { label: "Absent", badge: "bg-[#fff0f3] text-[#bc2451]", dot: "bg-[#e0306c]" },
  late: { label: "Late", badge: "bg-[#ffecd7] text-[#c87515]", dot: "bg-[#f08a24]" },
  excused: { label: "Excused", badge: "bg-[#ebe3fb] text-[#7a4fd6]", dot: "bg-[#7a4fd6]" },
  holiday: { label: "Holiday", badge: "bg-[#e0e9ff] text-[#2f5fe0]", dot: "bg-[#3a6df0]" },
};

const attendanceHistory = getAttendanceHistory();
const initialMonth = MOCK_TODAY.slice(0, 7);
const initialSelectedDate =
  attendanceHistory.find(({ attendance }) => attendance.date === MOCK_TODAY)?.attendance.date ??
  attendanceHistory.find(({ attendance }) => attendance.date.startsWith(initialMonth))?.attendance.date ??
  MOCK_TODAY;

function formatMonth(monthKey: string): string {
  const [year, month] = monthKey.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(
    new Date(year, month - 1, 1, 12),
  );
}

function shiftMonth(monthKey: string, offset: number): string {
  const [year, month] = monthKey.split("-").map(Number);
  const date = new Date(year, month - 1 + offset, 1, 12);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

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

function getStatusLabel(status: AttendanceStatus): string {
  return statusStyles[status].label;
}

function AttendanceRecordDetails({ item }: { item: AttendanceHistoryItem }) {
  const { attendance, subject, teacher, schedule, room } = item;
  const status = statusStyles[attendance.status];

  return (
    <div className="rounded-xl border border-line/70 bg-white p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[12px] font-bold text-ink">{subject.name}</p>
          <p className="mt-0.5 text-[10px] font-medium text-muted">{subject.code}</p>
        </div>
        <span className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-bold ${status.badge}`}>
          {status.label}
        </span>
      </div>
      <div className="mt-3 space-y-2 text-[10px] text-ink/80">
        <p className="flex items-center gap-2">
          <UserRound className="size-3.5 shrink-0 text-muted" />
          <span className="truncate">{teacher.name}</span>
        </p>
        <p className="flex items-center gap-2">
          <Clock3 className="size-3.5 shrink-0 text-muted" />
          {formatMockTime(schedule.startTime)} – {formatMockTime(schedule.endTime)}
        </p>
        <p className="flex items-center gap-2">
          <MapPin className="size-3.5 shrink-0 text-muted" />
          {room}
        </p>
      </div>
    </div>
  );
}

export function AttendanceOverview() {
  const [visibleMonth, setVisibleMonth] = useState(initialMonth);
  const [selectedDate, setSelectedDate] = useState(initialSelectedDate);
  const [subjectFilter, setSubjectFilter] = useState("all");
  const overallStatistics = getAttendanceStatistics(
    studentProfile.id,
    attendanceHistory.map(({ attendance }) => attendance),
  );
  const monthRecords = attendanceHistory.filter(({ attendance, subject }) =>
    attendance.date.startsWith(visibleMonth) &&
    (subjectFilter === "all" || subject.id === subjectFilter),
  );
  const monthStatistics = getAttendanceStatistics(
    studentProfile.id,
    monthRecords.map(({ attendance }) => attendance),
  );
  const subjectStatistics = getSubjectAttendanceStatistics(studentProfile.id, visibleMonth);
  const monthOptions = [
    ...new Set([
      ...attendanceHistory.map(({ attendance }) => attendance.date.slice(0, 7)),
      ...attendanceHolidays.map((holiday) => holiday.date.slice(0, 7)),
      visibleMonth,
    ]),
  ].sort((left, right) => right.localeCompare(left));
  const days = getCalendarDays(visibleMonth);
  const recordsByDate = new Map<string, AttendanceHistoryItem[]>();
  for (const item of monthRecords) {
    recordsByDate.set(item.attendance.date, [
      ...(recordsByDate.get(item.attendance.date) ?? []),
      item,
    ]);
  }
  const holidayByDate = new Map(attendanceHolidays.map((holiday) => [holiday.date, holiday]));
  const selectedRecords = monthRecords.filter(
    ({ attendance }) => attendance.date === selectedDate,
  );
  const selectedHoliday = holidayByDate.get(selectedDate);
  const selectedDateLabel = formatMockDate(selectedDate, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  function changeMonth(month: string) {
    setVisibleMonth(month);
    const monthDates = [
      ...attendanceHistory
        .filter(({ attendance }) => attendance.date.startsWith(month))
        .map(({ attendance }) => attendance.date),
      ...attendanceHolidays
        .filter((holiday) => holiday.date.startsWith(month))
        .map((holiday) => holiday.date),
    ].sort();
    setSelectedDate(monthDates[0] ?? `${month}-01`);
  }

  function navigateMonth(offset: number) {
    changeMonth(shiftMonth(visibleMonth, offset));
  }

  return (
    <section className="space-y-5">
      <header className="px-1 py-2">
        <p className="text-[11px] font-bold tracking-[0.16em] text-brand uppercase">EduPortal · Participation</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-[30px]">Attendance</h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
          Review your attendance record, class history, and monthly participation.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {[
          { label: "Overall Attendance", value: `${overallStatistics.attendanceRate}%`, detail: "Present and late days", icon: CheckCircle2, tone: "green" as const },
          { label: "Present Days", value: overallStatistics.presentDays, detail: "On-time attendance", icon: CheckCircle2, tone: "blue" as const },
          { label: "Absent Days", value: overallStatistics.absentDays, detail: "Missed classes", icon: CircleAlert, tone: "pink" as const },
          { label: "Late Arrivals", value: overallStatistics.lateDays, detail: "Arrived after start", icon: Clock3, tone: "orange" as const },
          { label: "Total School Days", value: overallStatistics.totalDays, detail: "Recorded class days", icon: CalendarDays, tone: "purple" as const },
        ].map((stat) => (
          <Card key={stat.label} className="flex items-center gap-3 p-4">
            <IconBox icon={stat.icon} tone={stat.tone} className="size-9" />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold text-muted">{stat.label}</p>
              <p className="mt-0.5 text-[23px] leading-none font-extrabold tabular-nums text-ink">
                {stat.value}
              </p>
              <p className="mt-1 text-[9px] text-muted">{stat.detail}</p>
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <IconBox icon={CalendarDays} tone="blue" className="size-9" />
            <div>
              <h2 className="text-[14px] font-bold text-ink">Monthly attendance statistics</h2>
              <p className="text-[10px] text-muted">
                {subjectFilter === "all"
                  ? "Summary for the selected month"
                  : `Summary for ${subjects.find((subject) => subject.id === subjectFilter)?.name ?? "the selected subject"}`}
              </p>
            </div>
          </div>
          <label className="flex items-center gap-2 text-[10px] font-bold text-ink/80">
            Month
            <select
              aria-label="Filter attendance by month"
              value={visibleMonth}
              onChange={(event) => changeMonth(event.target.value)}
              className="h-9 min-w-40 rounded-xl border border-line bg-white px-3 text-[11px] font-semibold text-ink outline-none focus:border-brand/50 focus:ring-2 focus:ring-brand/10"
            >
              {monthOptions.map((month) => (
                <option key={month} value={month}>{formatMonth(month)}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
          {[
            { label: "Attendance rate", value: `${monthStatistics.attendanceRate}%`, color: "text-[#1fa971]" },
            { label: "Present", value: monthStatistics.presentDays, color: "text-[#1fa971]" },
            { label: "Absent", value: monthStatistics.absentDays, color: "text-[#e0306c]" },
            { label: "Late", value: monthStatistics.lateDays, color: "text-[#c87515]" },
            { label: "School days", value: monthStatistics.totalDays, color: "text-[#2f5fe0]" },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl bg-[#f7f8fc] px-3.5 py-3">
              <p className="text-[10px] font-semibold text-muted">{stat.label}</p>
              <p className={`mt-1 text-[20px] leading-none font-extrabold tabular-nums ${stat.color}`}>
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.7fr)]">
        <Card className="min-w-0 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <IconBox icon={CalendarDays} tone="pink" className="size-9" />
              <div>
                <h2 className="text-[14px] font-bold text-ink">Attendance calendar</h2>
                <p className="text-[10px] text-muted">Choose a date to review its class record.</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => navigateMonth(-1)}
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
                onClick={() => navigateMonth(1)}
                className="grid size-9 place-items-center rounded-xl border border-line bg-white text-ink transition hover:border-brand/40 hover:bg-[#f9faff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <div className="min-w-[600px]">
              <div className="grid grid-cols-7 border-b border-line pb-2 text-center text-[9px] font-bold text-muted">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                  <div key={day}>{day}</div>
                ))}
              </div>
              <div className="grid grid-cols-7">
                {days.map(({ dateKey, day, isCurrentMonth }) => {
                  const dateRecords = recordsByDate.get(dateKey) ?? [];
                  const holiday = holidayByDate.get(dateKey);
                  const status = dateRecords[0]?.attendance.status ?? (holiday ? "holiday" : null);
                  const isSelected = selectedDate === dateKey;
                  const accessibleDate = formatMockDate(dateKey, {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  });

                  return (
                    <button
                      key={dateKey}
                      type="button"
                      disabled={!isCurrentMonth}
                      aria-pressed={isSelected}
                      aria-label={`${accessibleDate}${status ? `, ${statusStyles[status].label}` : ""}${dateRecords[0] ? `, ${dateRecords[0].subject.name}` : holiday ? `, ${holiday.title}` : ""}`}
                      onClick={() => setSelectedDate(dateKey)}
                      className={`min-h-[68px] border-b border-r border-line/70 p-1.5 text-left transition-colors sm:min-h-[78px] sm:p-2 ${!isCurrentMonth ? "cursor-default bg-[#fafbfe] text-muted/40" : isSelected ? "bg-[#fff7fa] ring-1 ring-inset ring-brand/50" : "bg-white hover:bg-[#f9faff]"}`}
                    >
                      <span className={`grid size-6 place-items-center rounded-full text-[10px] font-semibold ${dateKey === MOCK_TODAY ? "bg-brand text-white" : isSelected ? "bg-[#fde7ef] text-brand" : "text-ink"}`}>
                        {day}
                      </span>
                      {status ? (
                        <span className="mt-1 flex min-w-0 items-center gap-1">
                          <span className={`size-1.5 shrink-0 rounded-full ${statusStyles[status].dot}`} />
                          <span className="truncate text-[8px] font-bold text-muted">
                            {statusStyles[status].label}
                          </span>
                        </span>
                      ) : isCurrentMonth ? (
                        <span className="mt-1 block text-[8px] text-muted/60">—</span>
                      ) : null}
                      {dateRecords[0] && (
                        <span className="mt-0.5 hidden truncate text-[8px] font-medium text-ink/70 sm:block">
                          {dateRecords[0].subject.name}
                        </span>
                      )}
                      {holiday && (
                        <span className="mt-0.5 hidden truncate text-[8px] font-medium text-[#2f5fe0] sm:block">
                          {holiday.title}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[9px] font-semibold text-muted">
            {(["present", "absent", "late", "holiday"] as const).map((status) => (
              <span key={status} className="inline-flex items-center gap-1.5">
                <span className={`size-2 rounded-full ${statusStyles[status].dot}`} />
                {statusStyles[status].label}
              </span>
            ))}
          </div>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-start gap-2.5">
            <IconBox
              icon={selectedHoliday ? Sun : CalendarDays}
              tone={selectedHoliday ? "blue" : "purple"}
              className="size-9"
            />
            <div className="min-w-0">
              <h2 className="text-[13px] font-bold text-ink">Selected date</h2>
              <p className="mt-0.5 text-[10px] leading-4 text-muted">{selectedDateLabel}</p>
            </div>
          </div>

          {selectedHoliday ? (
            <div className="mt-4 rounded-xl bg-[#f1f5ff] p-3.5">
              <span className={`inline-flex rounded-full px-2 py-1 text-[9px] font-bold ${statusStyles.holiday.badge}`}>
                Holiday
              </span>
              <p className="mt-2 text-[12px] font-bold text-ink">{selectedHoliday.title}</p>
              <p className="mt-1 text-[10px] leading-5 text-muted">No school attendance is recorded for this day.</p>
            </div>
          ) : selectedRecords.length ? (
            <div className="mt-4 space-y-2">
              {selectedRecords.map((item) => (
                <AttendanceRecordDetails key={item.attendance.id} item={item} />
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-xl bg-[#f7f8fc] px-3 py-6 text-center">
              <SearchX className="mx-auto size-5 text-muted" />
              <p className="mt-2 text-[11px] font-bold text-ink">No class record</p>
              <p className="mt-1 text-[10px] leading-5 text-muted">
                There is no attendance entry for this date{subjectFilter !== "all" ? " and subject" : ""}.
              </p>
            </div>
          )}
        </Card>
      </div>

      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[14px] font-bold text-ink">Attendance history</h2>
            <p className="text-[10px] text-muted">
              {formatMonth(visibleMonth)} · {monthRecords.length} {monthRecords.length === 1 ? "class record" : "class records"}
            </p>
          </div>
          <label className="flex items-center gap-2 text-[10px] font-bold text-ink/80">
            Subject
            <select
              aria-label="Filter attendance by subject"
              value={subjectFilter}
              onChange={(event) => setSubjectFilter(event.target.value)}
              className="h-9 min-w-44 rounded-xl border border-line bg-white px-3 text-[11px] font-semibold text-ink outline-none focus:border-brand/50 focus:ring-2 focus:ring-brand/10"
            >
              <option value="all">All subjects</option>
              {subjects
                .filter((subject) => attendanceHistory.some((item) => item.subject.id === subject.id))
                .map((subject) => (
                  <option key={subject.id} value={subject.id}>{subject.name}</option>
                ))}
            </select>
          </label>
        </div>

        {monthRecords.length ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[700px] border-separate border-spacing-0 text-left">
              <thead>
                <tr className="bg-[#f7f8fc] text-[9px] font-bold tracking-wide text-muted uppercase">
                  <th className="rounded-l-lg px-3 py-3">Date</th>
                  <th className="px-3 py-3">Subject</th>
                  <th className="px-3 py-3">Teacher</th>
                  <th className="px-3 py-3">Scheduled time</th>
                  <th className="rounded-r-lg px-3 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {monthRecords.map(({ attendance, subject, teacher, schedule }) => (
                  <tr
                    key={attendance.id}
                    className={`border-b border-line/70 text-[10px] text-ink/80 transition-colors hover:bg-[#fafbfe] ${attendance.date === selectedDate ? "bg-[#fff7fa]" : ""}`}
                  >
                    <td className="border-b border-line/70 px-3 py-3 font-semibold">
                      {formatMockDate(attendance.date, { day: "numeric", month: "short", year: "numeric" })}
                    </td>
                    <td className="border-b border-line/70 px-3 py-3">
                      <span className="font-bold text-ink">{subject.name}</span>
                      <span className="ml-1 text-[9px] text-muted">{subject.code}</span>
                    </td>
                    <td className="border-b border-line/70 px-3 py-3">{teacher.name}</td>
                    <td className="border-b border-line/70 px-3 py-3 whitespace-nowrap">
                      {formatMockTime(schedule.startTime)} – {formatMockTime(schedule.endTime)}
                    </td>
                    <td className="border-b border-line/70 px-3 py-3">
                      <span className={`inline-flex rounded-full px-2 py-1 text-[9px] font-bold ${statusStyles[attendance.status].badge}`}>
                        {getStatusLabel(attendance.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div role="status" className="mt-4 rounded-xl bg-[#f7f8fc] px-5 py-10 text-center">
            <SearchX className="mx-auto size-5 text-muted" />
            <p className="mt-2 text-[11px] font-bold text-ink">No attendance records found</p>
            <p className="mt-1 text-[10px] leading-5 text-muted">
              Try another month or subject to see recorded class attendance.
            </p>
          </div>
        )}
      </Card>

      <section aria-labelledby="subject-attendance-heading">
        <div className="mb-3 flex items-end justify-between gap-3 px-1">
          <div>
            <h2 id="subject-attendance-heading" className="text-[14px] font-bold text-ink">
              Subject attendance summary
            </h2>
            <p className="text-[10px] text-muted">{formatMonth(visibleMonth)} participation by subject</p>
          </div>
        </div>
        {subjectStatistics.length ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {subjectStatistics.map(({ subject, attendanceRate, presentDays, absentDays, lateDays, totalDays }) => (
              <Card key={subject.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-bold text-ink">{subject.name}</p>
                    <p className="mt-0.5 text-[9px] font-medium text-muted">{subject.code}</p>
                  </div>
                  <span className="text-[20px] leading-none font-extrabold tabular-nums text-ink">
                    {attendanceRate}%
                  </span>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#e8edf5]">
                  <div
                    className="h-full rounded-full transition-[width] duration-300"
                    style={{ width: `${attendanceRate}%`, backgroundColor: subject.color }}
                  />
                </div>
                <p className="mt-2 text-[9px] font-medium text-muted">
                  {presentDays} present · {lateDays} late · {absentDays} absent · {totalDays} total
                </p>
              </Card>
            ))}
          </div>
        ) : (
          <Card role="status" className="px-5 py-8 text-center text-[11px] text-muted">
            No subject attendance is recorded for {formatMonth(visibleMonth)}.
          </Card>
        )}
      </section>
    </section>
  );
}
