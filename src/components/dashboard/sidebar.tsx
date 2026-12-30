"use client";

import { useCallback, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Flame, GraduationCap } from "lucide-react";
import {
  getUnreadMessageCount,
  getWeeklyLearningActivity,
  studentProfile,
} from "@/lib/mock-data";
import { useMessageRecords } from "@/lib/mock-data/message-state";
import { navItems } from "@/components/layout/navigation-data";

gsap.registerPlugin(useGSAP);

export function Sidebar({
  activeHref,
  open,
  onClose,
}: {
  activeHref: string;
  open: boolean;
  onClose: () => void;
}) {
  const root = useRef<HTMLElement>(null);
  const weeklyActivity = getWeeklyLearningActivity();
  const messageRecords = useMessageRecords();
  const unreadMessages = getUnreadMessageCount(studentProfile.id, messageRecords);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const pillRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const ghostShown = useRef(false);
  const placed = useRef(false);

  const place = useCallback(
    (animate: boolean) => {
      const i = navItems.findIndex((n) => n.href === activeHref);
      const el = itemRefs.current[i];
      if (!el || !pillRef.current) return;
      gsap.to(pillRef.current, {
        y: el.offsetTop,
        height: el.offsetHeight,
        duration: animate ? 0.7 : 0,
        ease: "back.out(1.5)",
        overwrite: "auto",
      });
    },
    [activeHref],
  );

  useGSAP(
    () => {
      place(placed.current);
      placed.current = true;
      const onResize = () => place(false);
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    },
    { scope: root, dependencies: [activeHref] },
  );

  // Flame + streak ambient animation
  useGSAP(
    () => {
      gsap.to(".flame", {
        scale: 1.18,
        rotate: 6,
        transformOrigin: "50% 90%",
        duration: 0.55,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
      gsap.from(".streak-dot", {
        scale: 0,
        stagger: 0.07,
        duration: 0.5,
        delay: 1.6,
        ease: "back.out(3)",
      });
    },
    { scope: root },
  );

  const hoverIn = (i: number) => {
    const el = itemRefs.current[i];
    const ghost = ghostRef.current;
    if (!el || !ghost) return;
    if (!ghostShown.current) {
      gsap.set(ghost, { y: el.offsetTop, height: el.offsetHeight });
      gsap.to(ghost, { opacity: 1, duration: 0.25 });
      ghostShown.current = true;
    } else {
      gsap.to(ghost, {
        y: el.offsetTop,
        height: el.offsetHeight,
        duration: 0.4,
        ease: "power3.out",
        overwrite: "auto",
      });
    }
    const icon = el.querySelector("svg");
    if (icon) {
      gsap.fromTo(
        icon,
        { rotate: -16, scale: 0.8 },
        { rotate: 0, scale: 1, duration: 0.7, ease: "elastic.out(1, 0.4)", overwrite: true },
      );
    }
  };

  const hoverOut = () => {
    ghostShown.current = false;
    gsap.to(ghostRef.current, { opacity: 0, duration: 0.25 });
  };

  return (
    <>
      <button
        type="button"
        aria-label="Close navigation"
        onClick={onClose}
        aria-hidden={!open}
        tabIndex={open ? 0 : -1}
        className={`fixed inset-0 z-40 bg-ink/50 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        ref={root}
        id="primary-navigation"
        aria-label="Primary navigation"
        className={`fixed inset-y-0 left-0 z-50 flex w-[216px] flex-col bg-gradient-to-b from-[#1d2646] via-[#1a2340] to-[#141b34] shadow-2xl shadow-ink/30 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* ambient glow */}
        <div className="pointer-events-none absolute -top-24 -left-16 size-56 rounded-full bg-brand/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-10 -right-20 size-56 rounded-full bg-indigo-500/10 blur-3xl" />

        {/* Logo */}
        <Link
          href="/"
          onClick={onClose}
          className="sb-logo relative flex items-center gap-3 px-5 pt-6 pb-7"
        >
          <span className="grid size-10 place-items-center rounded-xl bg-white text-sidebar shadow-lg shadow-black/20 transition-transform duration-500 hover:rotate-[-10deg] hover:scale-110">
            <GraduationCap className="size-6" strokeWidth={2.2} />
          </span>
          <span className="text-[19px] font-extrabold tracking-tight text-white">EduPortal</span>
        </Link>

        {/* Nav */}
        <nav
          onMouseLeave={hoverOut}
          className="relative mx-3 flex flex-col gap-1.5"
          aria-label="Primary"
        >
          <div
            ref={ghostRef}
            className="pointer-events-none absolute top-0 left-0 z-0 w-full rounded-xl bg-white/[0.07] opacity-0"
          />
          <div
            ref={pillRef}
            className="sb-pill pointer-events-none absolute top-0 left-0 z-0 h-11 w-full rounded-xl bg-gradient-to-r from-[#f2467f] to-[#e92e6a] shadow-[0_10px_24px_-6px_rgba(236,59,120,0.65)]"
          />
          {navItems.map((item, i) => {
            const isActive = item.href === activeHref;
            const Icon = item.icon;
            const badge = item.href === "/messages" ? unreadMessages : item.badge;
            return (
              <Link
                href={item.href}
                key={item.label}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                onMouseEnter={() => hoverIn(i)}
                onClick={onClose}
                aria-current={isActive ? "page" : undefined}
                className={`sb-item relative z-10 flex h-11 w-full items-center gap-3 rounded-xl px-4 text-left text-[13.5px] font-semibold transition-colors duration-300 ${
                  isActive ? "text-white" : "text-slate-300/90 hover:text-white"
                }`}
              >
                <Icon className="size-[18px] shrink-0" strokeWidth={2.1} />
                <span>{item.label}</span>
                {badge !== undefined && badge > 0 && !isActive && (
                  <span className="relative ml-auto grid size-5 place-items-center rounded-full bg-brand text-[10px] font-bold text-white">
                    <span className="ping-soft absolute inset-0 rounded-full bg-brand" />
                    <span className="relative">{badge}</span>
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Streak */}
        <div className="sb-item relative m-3 mt-auto rounded-2xl border border-white/10 bg-white/[0.05] p-4 backdrop-blur">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-xl bg-orange-400/15 text-orange-300">
              <Flame className="flame size-5" fill="currentColor" />
            </span>
            <div>
              <p className="text-[13px] leading-tight font-bold text-white">
                {studentProfile.learningStreakDays}-day streak
              </p>
              <p className="text-[11px] text-slate-400">Keep it burning!</p>
            </div>
          </div>
          <div className="mt-3.5 flex items-center justify-between">
            {weeklyActivity.map((day) => (
              <div key={day.date} className="flex flex-col items-center gap-1">
                <span
                  title={
                    day.isFuture
                      ? `${day.weekday}: upcoming`
                      : `${day.weekday}: ${day.minutes} minutes of learning`
                  }
                  className={`streak-dot size-2.5 rounded-full ${
                    day.minutes
                      ? "bg-gradient-to-br from-orange-300 to-brand"
                      : day.isFuture
                        ? "border border-white/30 bg-transparent"
                        : "bg-white/15"
                  }`}
                />
                <span className="text-[9px] font-semibold text-slate-500">
                  {day.weekday.slice(0, 1)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </>
  );
}
