"use client";

import { useRef, type HTMLAttributes, type MouseEvent, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowRight, type LucideIcon } from "lucide-react";
import Link from "next/link";

gsap.registerPlugin(useGSAP);

/* ------------------------------------------------------------------ */
/* Card — GSAP lift + 3D tilt + cursor spotlight                       */
/* ------------------------------------------------------------------ */
type CardProps = HTMLAttributes<HTMLDivElement> & {
  tilt?: number;
  lift?: number;
  bare?: boolean;
  reveal?: boolean;
};

export function Card({
  tilt = 0,
  lift = 4,
  bare = false,
  reveal = true,
  className = "",
  children,
  ...rest
}: CardProps) {
  const ref = useRef<HTMLDivElement>(null);

  const onEnter = () => {
    gsap.to(ref.current, { y: -lift, duration: 0.45, ease: "power3.out", overwrite: "auto" });
  };

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    el.style.setProperty("--mx", `${x}px`);
    el.style.setProperty("--my", `${y}px`);
    if (tilt) {
      gsap.to(el, {
        rotationX: (y / r.height - 0.5) * -tilt * 2,
        rotationY: (x / r.width - 0.5) * tilt * 2,
        transformPerspective: 900,
        duration: 0.5,
        ease: "power2.out",
        overwrite: "auto",
      });
    }
  };

  const onLeave = () => {
    gsap.to(ref.current, {
      y: 0,
      rotationX: 0,
      rotationY: 0,
      duration: 0.9,
      ease: "elastic.out(1, 0.55)",
      overwrite: "auto",
    });
  };

  return (
    <div
      ref={ref}
      {...rest}
      {...(reveal ? { "data-reveal": "" } : {})}
      onMouseEnter={onEnter}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={`${bare ? "spot" : "card"} group/card ${className}`}
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Tone palette                                                        */
/* ------------------------------------------------------------------ */
export type Tone = "pink" | "green" | "blue" | "purple" | "orange";

export const toneBox: Record<Tone, string> = {
  pink: "bg-[#fde7ef] text-[#ec3b78]",
  green: "bg-[#dcf5e8] text-[#1fa971]",
  blue: "bg-[#e0e9ff] text-[#3a6df0]",
  purple: "bg-[#ebe3fb] text-[#7a4fd6]",
  orange: "bg-[#ffecd7] text-[#f08a24]",
};

export function IconBox({
  icon: Icon,
  tone,
  className = "size-10",
}: {
  icon: LucideIcon;
  tone: Tone;
  className?: string;
}) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-xl transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/card:rotate-[-8deg] group-hover/card:scale-110 ${toneBox[tone]} ${className}`}
    >
      <Icon className="size-[55%]" strokeWidth={2.1} />
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Card header with optional "View All" link                           */
/* ------------------------------------------------------------------ */
export function CardHeader({
  icon,
  tone,
  title,
  action,
  href,
  onAction,
  right,
}: {
  icon: LucideIcon;
  tone: Tone;
  title: string;
  action?: string;
  href?: string;
  onAction?: () => void;
  right?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <IconBox icon={icon} tone={tone} className="size-9" />
        <h3 className="truncate text-[15px] font-bold text-ink">{title}</h3>
      </div>
      {right}
      {action && href && (
        <Link
          href={href}
          className="group/link inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[12.5px] font-bold text-[#2f5fe0] transition hover:bg-[#e8eefe]"
        >
          {action}
          <ArrowRight className="size-3.5 transition-transform duration-300 group-hover/link:translate-x-1" />
        </Link>
      )}
      {action && !href && (
        <button
          onClick={onAction}
          className="group/link inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[12.5px] font-bold text-[#2f5fe0] transition hover:bg-[#e8eefe]"
        >
          {action}
          <ArrowRight className="size-3.5 transition-transform duration-300 group-hover/link:translate-x-1" />
        </button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* CountUp — animated number                                           */
/* ------------------------------------------------------------------ */
export function CountUp({
  to,
  suffix = "",
  delay = 1,
  duration = 1.6,
  className = "",
}: {
  to: number;
  suffix?: string;
  delay?: number;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const o = { v: 0 };
      el.textContent = `0${suffix}`;
      gsap.to(o, {
        v: to,
        duration,
        delay,
        ease: "power3.out",
        onUpdate: () => {
          el.textContent = `${Math.round(o.v)}${suffix}`;
        },
      });
    },
    {
      scope: ref,
      dependencies: [to, suffix, delay, duration],
      revertOnUpdate: true,
    },
  );

  return (
    <span
      ref={ref}
      className={`tabular-nums ${className}`}
      dangerouslySetInnerHTML={{ __html: `${to}${suffix}` }}
    />
  );
}
