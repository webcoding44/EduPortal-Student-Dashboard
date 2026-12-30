"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Welcome } from "./welcome";
import { Stats } from "./stats";
import { TodayClasses } from "./classes";
import { Performance } from "./performance";
import { Announcements, QuickActions } from "./bottom";
import { LearningStreak } from "./streak";

gsap.registerPlugin(useGSAP);

export default function Dashboard() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.from("[data-reveal]", {
        y: 50,
        opacity: 0,
        scale: 0.95,
        stagger: { amount: 0.8, from: "start" },
        duration: 0.9,
        ease: "power4.out",
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="space-y-4">
      <Welcome />
      <Stats />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <TodayClasses />
        <Performance />
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Announcements />
        <QuickActions />
      </div>
      <LearningStreak />
      <p className="pt-2 text-center text-[11.5px] font-medium text-muted">
        © 2026 EduPortal · Made for curious minds
      </p>
    </div>
  );
}
