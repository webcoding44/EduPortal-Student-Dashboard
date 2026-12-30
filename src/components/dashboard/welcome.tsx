"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { CalendarDays, Quote } from "lucide-react";
import {
  formatMockDate,
  getTodayScheduleRows,
  MOCK_TODAY,
  motivationalQuotes,
  studentProfile,
} from "@/lib/mock-data";
import { Card } from "./ui";

gsap.registerPlugin(useGSAP);

const schedule = getTodayScheduleRows().filter((item) => item.status !== "completed");

export function Welcome() {
  const root = useRef<HTMLDivElement>(null);
  const quoteRef = useRef<HTMLParagraphElement>(null);
  const [qi, setQi] = useState(0);
  const [paused, setPaused] = useState(false);
  const firstQuote = useRef(true);

  useGSAP(
    () => {
      const tl = gsap.timeline({ delay: 0.7 });
      tl.from(".greet", { y: 14, opacity: 0, duration: 0.6, ease: "power3.out" })
        .from(
          ".char",
          {
            yPercent: 120,
            rotate: 8,
            opacity: 0,
            stagger: 0.045,
            duration: 0.9,
            ease: "power4.out",
          },
          "<0.05",
        )
        .from(".tagline", { y: 12, opacity: 0, duration: 0.6, ease: "power3.out" }, "-=0.5")
        .from(".sched-row", { x: 24, opacity: 0, stagger: 0.12, duration: 0.6, ease: "power3.out" }, "-=0.9")
        .from(".sched-line", { scaleY: 0, transformOrigin: "top", duration: 0.7, ease: "power2.out" }, "<")
        .from(".quote-mark", { scale: 0, rotate: -40, duration: 0.7, ease: "back.out(2.5)" }, "-=0.8");

      gsap.to(".quote-mark", {
        y: -4,
        rotate: 4,
        duration: 2.2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    },
    { scope: root },
  );

  // Quote rotation
  useEffect(() => {
    if (paused) return;
    const id = setInterval(
      () => setQi((i) => (i + 1) % motivationalQuotes.length),
      6000,
    );
    return () => clearInterval(id);
  }, [paused]);

  useGSAP(
    () => {
      if (firstQuote.current) {
        firstQuote.current = false;
        return;
      }
      gsap.fromTo(
        quoteRef.current,
        { y: 18, opacity: 0, filter: "blur(6px)" },
        { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.7, ease: "power3.out" },
      );
    },
    { scope: root, dependencies: [qi] },
  );

  const name = studentProfile.name;
  const currentDate = formatMockDate(
    MOCK_TODAY,
    { weekday: "long", day: "numeric", month: "long", year: "numeric" },
    "en-GB",
  );

  return (
    <Card className="p-5 sm:p-7" lift={2} id="welcome">
      <div
        ref={root}
        className="grid items-center gap-6 lg:grid-cols-[1.25fr_1fr_1fr] lg:gap-0"
      >
        {/* Greeting */}
        <div className="lg:pr-6">
          <p className="greet text-[15px] font-medium text-ink/80">Good Morning,</p>
          <h1
            aria-label={name}
            className="mt-0.5 flex flex-wrap overflow-hidden pb-1.5 text-[38px] leading-[1.1] font-extrabold tracking-tight text-ink sm:text-[46px]"
          >
            {name.split("").map((c, i) => (
              <span key={i} aria-hidden className="char inline-block">
                {c === " " ? "\u00A0" : c}
              </span>
            ))}
          </h1>
          <p className="tagline mt-1 text-[14px] font-medium text-ink/75">
            Here&apos;s your learning journey for today. Keep going!
          </p>
        </div>

        {/* Schedule */}
        <div className="border-line lg:border-l lg:px-7">
          <div className="flex items-center gap-3">
            <span className="grid size-8 place-items-center rounded-lg border border-line bg-white text-ink">
              <CalendarDays className="size-4" />
            </span>
            <p className="text-[13.5px] font-bold">{currentDate}</p>
          </div>
          <p className="mt-3 text-[13px] font-bold">Today&apos;s Schedule</p>
          <div className="relative mt-2.5 space-y-2">
            <span className="sched-line absolute top-3 bottom-3 left-[4.5px] w-px bg-gradient-to-b from-[#ec3b78]/40 via-[#3a6df0]/40 to-[#1fa971]/40" />
            {schedule.map((s, i) => (
              <div
                key={s.id}
                aria-label={`${s.subject}, ${s.startTime}, ${s.status === "in-progress" ? "in progress" : "up next"}`}
                className="sched-row group/s flex items-center gap-2.5 rounded-lg py-0.5 text-[12.5px] transition-transform duration-300 hover:translate-x-1"
              >
                <span className="relative grid size-2.5 place-items-center">
                  {i === 0 && (
                    <span
                      className="ping-soft absolute inset-0 rounded-full"
                      style={{ background: s.color }}
                    />
                  )}
                  <span
                    className="relative size-2.5 rounded-full ring-2 ring-white transition-transform group-hover/s:scale-150"
                    style={{ background: s.color }}
                  />
                </span>
                <span className="w-[68px] shrink-0 font-bold tabular-nums">{s.startTime}</span>
                <span className="min-w-0 flex-1 truncate font-medium text-ink/80 transition-colors group-hover/s:text-ink">
                  {s.subject}
                </span>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold ${
                    s.status === "in-progress"
                      ? "bg-[#dcf5e8] text-[#17915f]"
                      : "bg-[#e4ecff] text-[#2f5fe0]"
                  }`}
                >
                  {s.status === "in-progress" ? "Live" : "Next"}
                </span>
              </div>
            ))}
            {!schedule.length && (
              <p role="status" className="rounded-lg bg-[#f4f6fd] px-3 py-3 text-[12px] text-muted">
                No more classes scheduled today.
              </p>
            )}
          </div>
        </div>

        {/* Quote */}
        <div className="lg:pl-7">
          <button
            onClick={() => setQi((i) => (i + 1) % motivationalQuotes.length)}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            title="Click for another quote"
            className="group/q relative block min-h-[116px] w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#fde9f0] to-[#fbd6e4] px-6 py-5 text-left transition-transform duration-500 hover:scale-[1.02]"
          >
            <Quote
              className="quote-mark absolute top-3 left-4 size-6 text-brand/70"
              fill="currentColor"
              strokeWidth={0}
            />
            <div className="pointer-events-none absolute -right-8 -bottom-10 size-32 rounded-full bg-white/40 blur-2xl transition-transform duration-700 group-hover/q:scale-150" />
            <p
              ref={quoteRef}
              className="relative mt-5 max-w-[260px] text-[19px] leading-snug font-semibold text-ink"
            >
              {motivationalQuotes[qi]}
            </p>
            <span className="absolute right-4 bottom-3 flex gap-1">
              {motivationalQuotes.map((_, i) => (
                <span
                  key={i}
                  className={`h-1 rounded-full bg-brand transition-all duration-500 ${
                    i === qi ? "w-4 opacity-90" : "w-1.5 opacity-30"
                  }`}
                />
              ))}
            </span>
          </button>
        </div>
      </div>
    </Card>
  );
}
