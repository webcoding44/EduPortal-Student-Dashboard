"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ChevronRight, CreditCard, FileText, GraduationCap, Users } from "lucide-react";
import { Card, CountUp, IconBox } from "./ui";
import { useToast } from "./toast";

gsap.registerPlugin(useGSAP);

export function Stats() {
  const root = useRef<HTMLDivElement>(null);
  const toast = useToast();

  useGSAP(
    () => {
      gsap.from(".bar-fill", {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 1.5,
        delay: 1.2,
        ease: "power3.out",
      });
      gsap.from(".stat-chip", {
        scale: 0.6,
        opacity: 0,
        stagger: 0.12,
        duration: 0.6,
        delay: 1.4,
        ease: "back.out(2.4)",
      });
      gsap.from(".asg-col", {
        y: 14,
        opacity: 0,
        stagger: 0.12,
        duration: 0.6,
        delay: 1.3,
        ease: "power3.out",
      });
      gsap.from(".fee-badge", {
        x: 16,
        opacity: 0,
        duration: 0.6,
        delay: 1.6,
        ease: "back.out(2)",
      });
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-[1.2fr_1.05fr_1fr_1fr]"
    >
      {/* Attendance */}
      <Card id="attendance" tilt={5} className="p-5">
        <div className="flex h-full items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2.5">
              <IconBox icon={Users} tone="green" />
              <h3 className="text-[15px] font-bold">Attendance</h3>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <CountUp to={92} suffix="%" className="text-[34px] leading-none font-extrabold" />
              <span className="text-[12px] font-medium text-muted">Present</span>
            </div>
            <div className="mt-3 h-[7px] w-full max-w-[150px] overflow-hidden rounded-full bg-[#dcf5e8]">
              <div
                className="bar-fill shimmer h-full rounded-full bg-gradient-to-r from-[#1fa971] to-[#3ad08f]"
                style={{ width: "92%" }}
              />
            </div>
          </div>
          <div className="flex shrink-0 flex-col gap-2">
            <div className="stat-chip cursor-default rounded-xl bg-[#fde7ef] px-3.5 py-1.5 text-center transition-transform duration-300 hover:scale-110 hover:-rotate-2">
              <CountUp to={5} className="block text-[17px] leading-tight font-extrabold text-[#e0306c]" />
              <span className="block text-[10px] font-semibold text-muted">Absent Days</span>
            </div>
            <div className="stat-chip cursor-default rounded-xl bg-[#e4ecff] px-3.5 py-1.5 text-center transition-transform duration-300 hover:scale-110 hover:rotate-2">
              <CountUp to={50} className="block text-[17px] leading-tight font-extrabold text-[#2f5fe0]" />
              <span className="block text-[10px] font-semibold text-muted">Total Days</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Assignments */}
      <Card id="assignments" tilt={5} className="p-5">
        <div className="flex items-center gap-2.5">
          <IconBox icon={FileText} tone="blue" />
          <h3 className="text-[15px] font-bold">Assignments</h3>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-1 text-center">
          {[
            { n: 4, label: "Pending", color: "#e8336d" },
            { n: 12, label: "Submitted", color: "#2f5fe0" },
            { n: 2, label: "Overdue", color: "#f26a21" },
          ].map((a) => (
            <button
              key={a.label}
              onClick={() => toast(`${a.n} ${a.label.toLowerCase()} assignment${a.n > 1 ? "s" : ""}`)}
              className="asg-col group/a rounded-xl py-1 transition-colors hover:bg-[#f4f6fc]"
            >
              <span
                className="block text-[30px] leading-none font-extrabold transition-transform duration-300 group-hover/a:scale-125"
                style={{ color: a.color }}
              >
                <CountUp to={a.n} delay={1.3} />
              </span>
              <span className="mt-1.5 block text-[11.5px] font-semibold text-ink/80">{a.label}</span>
            </button>
          ))}
        </div>
      </Card>

      {/* Exams */}
      <Card id="exams" tilt={5} className="p-5">
        <div className="flex items-center gap-2.5">
          <IconBox icon={GraduationCap} tone="purple" />
          <h3 className="text-[15px] font-bold">Upcoming Exams</h3>
        </div>
        <div className="mt-4 flex items-end gap-3">
          <CountUp to={3} delay={1.3} className="text-[44px] leading-none font-extrabold" />
          <div className="pb-1 text-[12.5px] leading-tight font-semibold text-ink/80">
            Exams
            <br />
            Scheduled
          </div>
        </div>
      </Card>

      {/* Fees */}
      <Card id="fees" tilt={5} className="p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <IconBox icon={CreditCard} tone="pink" />
            <h3 className="text-[15px] font-bold">Fees</h3>
          </div>
          <span className="fee-badge rounded-md bg-[#dcf5e8] px-2 py-1 text-[10px] font-bold whitespace-nowrap text-[#17915f]">
            Paid Up to Date
          </span>
        </div>
        <button
          onClick={() => toast("Next fee installment is due on 10 Sep 2026", "success")}
          className="group/f mt-4 flex w-full items-end justify-between text-left"
        >
          <span>
            <span className="block text-[12px] font-medium text-muted">Next Due Date</span>
            <span className="mt-0.5 block text-[22px] leading-tight font-extrabold">10 Sep 2026</span>
          </span>
          <span className="grid size-7 place-items-center rounded-full text-ink transition-all duration-300 group-hover/f:bg-ink group-hover/f:text-white">
            <ChevronRight className="size-4 transition-transform duration-300 group-hover/f:translate-x-0.5" />
          </span>
        </button>
      </Card>
    </div>
  );
}
