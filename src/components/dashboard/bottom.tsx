"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  ArrowRight,
  Calendar,
  ChartColumn,
  FileText,
  Megaphone,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { announcements } from "./data";
import { Card, CardHeader } from "./ui";
import { useToast } from "./toast";

gsap.registerPlugin(useGSAP);

export function Announcements() {
  const body = useRef<HTMLDivElement>(null);
  const toast = useToast();

  useGSAP(
    () => {
      gsap.from(".ann-item", {
        y: 22,
        opacity: 0,
        stagger: 0.13,
        duration: 0.7,
        delay: 1.4,
        ease: "power3.out",
      });
      gsap.from(".ann-dot", {
        scale: 0,
        stagger: 0.13,
        duration: 0.6,
        delay: 1.5,
        ease: "back.out(3)",
      });
    },
    { scope: body },
  );

  return (
    <Card id="announcements" lift={3} className="p-5">
      <CardHeader
        icon={Megaphone}
        tone="pink"
        title="Announcements"
        action="View All"
        onAction={() => toast("You're all caught up — 3 announcements this week")}
      />
      <div ref={body} className="mt-3 space-y-0.5">
        {announcements.map((a) => (
          <div
            key={a.title}
            className="ann-item group/ann flex cursor-pointer items-start gap-4 rounded-xl px-2.5 py-2.5 transition-all duration-300 hover:translate-x-1 hover:bg-[#f4f6fd]"
          >
            <span className="relative mt-1.5 grid size-2.5 shrink-0 place-items-center">
              <span
                className="ann-dot size-2.5 rounded-full transition-transform duration-300 group-hover/ann:scale-[1.6]"
                style={{ background: a.color }}
              />
              <span
                className="absolute inset-0 scale-100 rounded-full opacity-0 transition-all duration-500 group-hover/ann:scale-[2.6] group-hover/ann:opacity-20"
                style={{ background: a.color }}
              />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] leading-tight font-bold text-ink">{a.title}</p>
              <p className="mt-0.5 text-[12px] text-muted">{a.body}</p>
            </div>
            <span className="shrink-0 pt-0.5 text-[11.5px] font-medium text-muted">{a.date}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

const actions: {
  label: string;
  icon: LucideIcon;
  bg: string;
  iconBg: string;
  text: string;
  msg: string;
}[] = [
  {
    label: "Submit Assignment",
    icon: FileText,
    bg: "bg-gradient-to-br from-[#fde7ef] to-[#fbd3e2]",
    iconBg: "bg-[#f9b7cf] text-[#d92a68]",
    text: "text-[#c91f5d]",
    msg: "Opening assignment submission…",
  },
  {
    label: "View Timetable",
    icon: Calendar,
    bg: "bg-gradient-to-br from-[#e3ecff] to-[#cfdeff]",
    iconBg: "bg-[#b4caff] text-[#2753cf]",
    text: "text-[#2753cf]",
    msg: "Loading your weekly timetable…",
  },
  {
    label: "Check Results",
    icon: ChartColumn,
    bg: "bg-gradient-to-br from-[#dcf6e8] to-[#c5efd8]",
    iconBg: "bg-[#a6e3c3] text-[#128457]",
    text: "text-[#128457]",
    msg: "Fetching your latest results…",
  },
];

export function QuickActions() {
  const body = useRef<HTMLDivElement>(null);
  const toast = useToast();

  useGSAP(
    () => {
      gsap.from(".qa", {
        y: 40,
        opacity: 0,
        scale: 0.85,
        rotateX: -25,
        transformPerspective: 700,
        stagger: 0.13,
        duration: 0.9,
        delay: 1.5,
        ease: "back.out(1.6)",
      });
    },
    { scope: body },
  );

  const arrowIn = (e: React.MouseEvent<HTMLElement>) => {
    gsap.fromTo(
      e.currentTarget.querySelector(".qa-arrow"),
      { x: 0 },
      { x: 6, duration: 0.35, ease: "power2.out", yoyo: true, repeat: 1 },
    );
  };

  return (
    <Card id="quick-actions" lift={3} className="p-5">
      <CardHeader icon={Zap} tone="orange" title="Quick Actions" />
      <div ref={body} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {actions.map((a) => (
          <Card key={a.label} bare reveal={false} tilt={10} lift={6} className="qa rounded-2xl">
            <button
              onClick={() => toast(a.msg, "success")}
              onMouseEnter={arrowIn}
              className={`shine group/qa relative flex h-full min-h-[104px] w-full items-stretch justify-between gap-2 rounded-2xl p-4 text-left shadow-sm transition-shadow duration-300 hover:shadow-xl ${a.bg}`}
            >
              <span className="relative z-10 flex flex-col justify-between gap-3">
                <span
                  className={`grid size-9 place-items-center rounded-xl transition-transform duration-500 group-hover/qa:scale-110 group-hover/qa:-rotate-6 ${a.iconBg}`}
                >
                  <a.icon className="size-[18px]" strokeWidth={2.2} />
                </span>
                <span className={`text-[13.5px] leading-tight font-extrabold ${a.text}`}>
                  {a.label.split(" ")[0]}
                  <br />
                  {a.label.split(" ").slice(1).join(" ")}
                </span>
              </span>
              <ArrowRight
                className={`qa-arrow relative z-10 mt-auto mb-0.5 size-5 shrink-0 ${a.text}`}
                strokeWidth={2.2}
              />
            </button>
          </Card>
        ))}
      </div>
    </Card>
  );
}
