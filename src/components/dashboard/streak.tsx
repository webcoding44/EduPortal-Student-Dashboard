"use client";

import { BookOpen, Flame } from "lucide-react";
import {
  formatMockDate,
  getWeeklyLearningActivity,
  studentProfile,
} from "@/lib/mock-data";
import { Card } from "./ui";

const weeklyActivity = getWeeklyLearningActivity();

export function LearningStreak() {
  const activeDays = weeklyActivity.filter((day) => day.minutes > 0).length;
  const totalMinutes = weeklyActivity.reduce((sum, day) => sum + day.minutes, 0);
  const totalLessons = weeklyActivity.reduce((sum, day) => sum + day.lessonsCompleted, 0);
  const maxMinutes = Math.max(1, ...weeklyActivity.map((day) => day.minutes));

  return (
    <Card id="learning-streak" lift={3} className="overflow-hidden p-0">
      <div className="grid lg:grid-cols-[minmax(230px,0.78fr)_minmax(0,1.7fr)]">
        <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#202947] via-[#302e57] to-[#73385e] px-5 py-5 text-white sm:px-6 sm:py-6">
          <div className="pointer-events-none absolute -top-14 -right-10 -z-10 size-44 rounded-full bg-[#f36a9b]/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-10 -z-10 size-40 rounded-full bg-[#f3a955]/20 blur-3xl" />
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl border border-white/15 bg-white/10 shadow-inner shadow-white/10">
              <Flame className="size-5 text-[#ffc06f]" strokeWidth={2.2} />
            </span>
            <div>
              <h3 className="text-[15px] font-bold">Learning Streak</h3>
              <p className="mt-0.5 text-[11px] text-white/65">Small steps, lasting progress.</p>
            </div>
          </div>

          <div className="mt-6 flex items-end justify-between gap-3">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-[52px] leading-none font-extrabold tracking-tight tabular-nums">
                  {studentProfile.learningStreakDays}
                </span>
                <span className="text-[13px] font-semibold text-white/75">days</span>
              </div>
              <p className="mt-1.5 text-[11px] font-medium text-white/65">in a row and counting</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-right backdrop-blur-sm">
              <p className="text-[23px] leading-none font-extrabold tabular-nums">
                {activeDays}
                <span className="text-sm text-white/65">/7</span>
              </p>
              <p className="mt-1 text-[9px] font-bold tracking-wide text-white/65 uppercase">active days</p>
            </div>
          </div>

          <div className="mt-5">
            <div className="h-1.5 overflow-hidden rounded-full bg-white/15">
              <span
                className="block h-full rounded-full bg-gradient-to-r from-[#ffc06f] to-[#ff8ab0]"
                style={{ width: `${(activeDays / weeklyActivity.length) * 100}%` }}
              />
            </div>
            <p className="mt-2 text-[10px] font-medium text-white/65">
              {activeDays} of {weeklyActivity.length} days with study activity
            </p>
          </div>
        </section>

        <section className="min-w-0 px-4 py-5 sm:px-6 sm:py-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="text-[14px] font-bold text-ink">Your week at a glance</h4>
              <p className="mt-0.5 text-[11px] text-muted">A little learning adds up.</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff1e3] px-2.5 py-1.5 text-[10px] font-bold text-[#a85b12]">
                <Flame className="size-3.5" />
                {totalMinutes} min
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef2ff] px-2.5 py-1.5 text-[10px] font-bold text-[#4d5d9b]">
                <BookOpen className="size-3.5" />
                {totalLessons} {totalLessons === 1 ? "lesson" : "lessons"}
              </span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1.5 sm:gap-2">
            {weeklyActivity.map((day) => {
              const height = day.minutes ? Math.max(14, (day.minutes / maxMinutes) * 100) : 0;
              const activityDescription = day.isFuture
                ? "Upcoming"
                : `${day.minutes} minutes, ${day.lessonsCompleted} lessons completed`;
              const dayDescription = `${day.weekday} ${day.date}: ${activityDescription}`;
              return (
                <div
                  key={day.date}
                  aria-label={dayDescription}
                  title={dayDescription}
                  className={`flex min-w-0 flex-col items-center rounded-xl border px-1 py-2.5 text-center transition-colors sm:px-2 ${
                    day.isToday
                      ? "border-brand/25 bg-[#fff4f8] shadow-sm shadow-brand/5"
                      : day.isFuture
                        ? "border-dashed border-line bg-[#f8f9fc]"
                        : "border-line bg-white"
                  }`}
                >
                  <span className={`text-[10px] font-bold ${day.isToday ? "text-brand" : "text-muted"}`}>
                    {day.weekday}
                  </span>
                  <span className="mt-0.5 text-[9px] font-medium text-muted">
                    {formatMockDate(day.date, { day: "numeric" })}
                  </span>
                  <div className="mt-2.5 flex h-12 w-5 items-end overflow-hidden rounded-full bg-[#edf0f9]">
                    <span
                      className={`block w-full rounded-full ${
                        day.isToday
                          ? "bg-gradient-to-t from-[#d92e68] to-[#ff9fbd]"
                          : "bg-gradient-to-t from-[#ed6b91] to-[#f4b6ca]"
                      }`}
                      style={{ height: `${height}%` }}
                    />
                  </div>
                  <span className="mt-1.5 text-[10px] font-bold tabular-nums text-ink">
                    {day.minutes ? `${day.minutes}m` : "—"}
                  </span>
                  <span className="mt-0.5 hidden text-[8px] font-medium text-muted sm:block">
                    {day.isToday
                      ? "Today"
                      : day.isFuture
                        ? "Upcoming"
                        : day.lessonsCompleted
                          ? `${day.lessonsCompleted} lessons`
                          : "Rest"}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
      {!totalMinutes && (
        <p role="status" className="px-5 pb-4 text-center text-xs text-muted">
          No learning activity has been recorded this week yet.
        </p>
      )}
    </Card>
  );
}
