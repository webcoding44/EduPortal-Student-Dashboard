"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { CalendarDays, Code2, Database, Globe, Smartphone, type LucideIcon } from "lucide-react";
import { classes } from "./data";
import { Card, CardHeader, toneBox, type Tone } from "./ui";
import { useToast } from "./toast";

gsap.registerPlugin(useGSAP);

const icons: Record<string, LucideIcon> = {
  code: Code2,
  globe: Globe,
  database: Database,
  phone: Smartphone,
};

export function TodayClasses() {
  const body = useRef<HTMLDivElement>(null);
  const toast = useToast();

  useGSAP(
    () => {
      gsap.from(".row-item", {
        x: -28,
        opacity: 0,
        stagger: 0.11,
        duration: 0.7,
        delay: 1.2,
        ease: "power3.out",
      });
      gsap.from(".row-icon", {
        scale: 0,
        rotate: -90,
        stagger: 0.11,
        duration: 0.7,
        delay: 1.3,
        ease: "back.out(2.4)",
      });
    },
    { scope: body },
  );

  return (
    <Card id="classes" lift={3} className="p-5">
      <CardHeader
        icon={CalendarDays}
        tone="pink"
        title="Today's Classes"
        action="View All"
        onAction={() => toast("Full timetable opens here — 4 classes today")}
      />
      <div ref={body} className="mt-4 overflow-x-auto pb-1">
        <div className="min-w-[560px]">
          <div className="grid grid-cols-[1.6fr_1.2fr_0.7fr_1.4fr] rounded-lg bg-[#edf0f9] px-3 py-2 text-[11.5px] font-bold text-ink/80">
            <span>Subject</span>
            <span>Teacher</span>
            <span>Classroom</span>
            <span>Time</span>
          </div>
          <div className="mt-1.5">
            {classes.map((c) => {
              const Icon = icons[c.icon];
              return (
                <div
                  key={c.subject}
                  className="row-item group/row relative grid cursor-default grid-cols-[1.6fr_1.2fr_0.7fr_1.4fr] items-center rounded-xl px-3 py-3 text-[12px] font-medium text-ink/85 transition-all duration-300 hover:translate-x-1 hover:bg-[#f4f6fd]"
                >
                  <span className="absolute top-2 bottom-2 left-0 w-[3px] origin-center scale-y-0 rounded-full bg-brand transition-transform duration-300 group-hover/row:scale-y-100" />
                  <span className="flex items-center gap-3 font-semibold text-ink">
                    <span
                      className={`row-icon grid size-7 place-items-center rounded-lg transition-transform duration-500 group-hover/row:scale-110 group-hover/row:rotate-[-8deg] ${toneBox[c.tone as Tone]}`}
                    >
                      <Icon className="size-3.5" strokeWidth={2.3} />
                    </span>
                    {c.subject}
                  </span>
                  <span>{c.teacher}</span>
                  <span>{c.room}</span>
                  <span className="tabular-nums">{c.time.replace("–", "-")}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Card>
  );
}
