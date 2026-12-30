"use client";

import { useMemo, useRef, useState, type MouseEvent } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ChartColumn, ChevronDown } from "lucide-react";
import {
  getSubjectPerformance,
  performanceMonths,
  semesterPerformance,
  studentProfile,
} from "@/lib/mock-data";
import { Card, CardHeader } from "./ui";

gsap.registerPlugin(useGSAP);

const months = performanceMonths;
const semesters = semesterPerformance;
const initialSemesterIndex = Math.max(
  0,
  semesters.findIndex((semester) => semester.id === studentProfile.currentSemester),
);

/* ---------- chart geometry ---------- */
const N = months.length;
const W = 560;
const H = 250;
const PL = 38;
const PR = 14;
const PT = 38;
const PB = 30;
const PH = H - PT - PB;
const X0 = PL + 14;
const X1 = W - PR - 8;
const STEP = (X1 - X0) / (N - 1);
const px = (i: number) => X0 + i * STEP;
const py = (v: number) => PT + PH * (1 - v / 100);
const BASE = PT + PH;
const TIP_W = 66;
const TIP_H = 38;

type Pt = { x: number; y: number };

/** Monotone cubic (Fritsch–Carlson) — smooth with no overshoot. */
function monotonePath(pts: Pt[]) {
  const n = pts.length;
  const dx: number[] = [];
  const m: number[] = [];
  const t: number[] = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) {
    dx[i] = pts[i + 1].x - pts[i].x;
    m[i] = (pts[i + 1].y - pts[i].y) / dx[i];
  }
  t[0] = m[0];
  t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) {
      t[i] = 0;
      t[i + 1] = 0;
    } else {
      const a = t[i] / m[i];
      const b = t[i + 1] / m[i];
      const s = a * a + b * b;
      if (s > 9) {
        const k = 3 / Math.sqrt(s);
        t[i] = k * a * m[i];
        t[i + 1] = k * b * m[i];
      }
    }
  }
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += ` C ${pts[i].x + h} ${pts[i].y + t[i] * h} ${pts[i + 1].x - h} ${pts[i + 1].y - t[i + 1] * h} ${pts[i + 1].x} ${pts[i + 1].y}`;
  }
  return d;
}

function buildPaths(vals: number[]) {
  const pts = vals.map((v, i) => ({ x: px(i), y: py(v) }));
  const line = monotonePath(pts);
  const area = `${line} L ${pts[N - 1].x} ${BASE} L ${pts[0].x} ${BASE} Z`;
  return { pts, line, area };
}

const gradeStyles = {
  A: { tile: "bg-[#c9f0dc] text-[#17915f]", wrap: "bg-[#eafaf2]" },
  B: { tile: "bg-[#cfdcff] text-[#2f5fe0]", wrap: "bg-[#ebf1ff]" },
  C: { tile: "bg-[#ffe3bd] text-[#e08a16]", wrap: "bg-[#fff4e3]" },
  D: { tile: "bg-[#fbcddd] text-[#e0306c]", wrap: "bg-[#fdeaf1]" },
} as const;

export function Performance() {
  const [sem, setSem] = useState(initialSemesterIndex);
  const [active, setActive] = useState(N - 1);

  const wrap = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const lineRef = useRef<SVGPathElement>(null);
  const areaRef = useRef<SVGPathElement>(null);
  const tipRef = useRef<SVGGElement>(null);
  const crossRef = useRef<SVGLineElement>(null);
  const dotRefs = useRef<(SVGCircleElement | null)[]>([]);
  const cur = useRef<number[]>([...semesters[initialSemesterIndex].values]);
  const activeRef = useRef(N - 1);
  const firstSem = useRef(true);
  const firstActive = useRef(true);

  const initial = useMemo(() => buildPaths(semesters[initialSemesterIndex].values), []);

  const draw = (vals: number[]) => {
    const { pts, line, area } = buildPaths(vals);
    lineRef.current?.setAttribute("d", line);
    areaRef.current?.setAttribute("d", area);
    dotRefs.current.forEach((c, i) => {
      if (!c) return;
      c.setAttribute("cx", String(pts[i].x));
      c.setAttribute("cy", String(pts[i].y));
    });
  };

  const placeTip = (idx: number, vals: number[], dur: number) => {
    const x = px(idx);
    const y = py(vals[idx]);
    const tx = Math.min(Math.max(x - TIP_W / 2, 2), W - TIP_W - 2);
    const below = y - TIP_H - 14 < 2;
    const ty = below ? y + 14 : y - TIP_H - 12;
    const cfg = { duration: dur, ease: "power3.out", overwrite: "auto" as const };
    if (dur === 0) {
      gsap.set(tipRef.current, { x: tx, y: ty });
      gsap.set(crossRef.current, { attr: { x1: x, x2: x } });
    } else {
      gsap.to(tipRef.current, { x: tx, y: ty, ...cfg });
      gsap.to(crossRef.current, { attr: { x1: x, x2: x }, ...cfg });
    }
  };

  /* Intro */
  useGSAP(
    () => {
      placeTip(N - 1, cur.current, 0);
      const tl = gsap.timeline({ delay: 1.1 });
      tl.fromTo(
        lineRef.current,
        { strokeDashoffset: 1 },
        { strokeDashoffset: 0, duration: 1.9, ease: "power2.inOut" },
      )
        .from(areaRef.current, { opacity: 0, duration: 1.2, ease: "power1.out" }, 0.7)
        .from(
          dotRefs.current.filter(Boolean),
          { attr: { r: 0 }, duration: 0.5, stagger: 0.32, ease: "back.out(3)" },
          0.2,
        )
        .to([tipRef.current, crossRef.current], { opacity: 1, duration: 0.6 }, "-=0.5")
        .from(".grade-chip", { y: 18, opacity: 0, stagger: 0.09, duration: 0.6, ease: "back.out(2)" }, 0.5);
    },
    { scope: wrap },
  );

  /* Semester morph */
  useGSAP(
    () => {
      if (firstSem.current) {
        firstSem.current = false;
        return;
      }
      const from = [...cur.current];
      const to = semesters[sem].values;
      const p = { t: 0 };
      gsap.to(p, {
        t: 1,
        duration: 1.1,
        ease: "power3.inOut",
        onUpdate: () => {
          const v = from.map((f, i) => f + (to[i] - f) * p.t);
          cur.current = v;
          draw(v);
          placeTip(activeRef.current, v, 0);
        },
      });
    },
    { scope: wrap, dependencies: [sem] },
  );

  /* Active point */
  useGSAP(
    () => {
      if (firstActive.current) {
        firstActive.current = false;
        return;
      }
      placeTip(active, cur.current, 0.45);
      dotRefs.current.forEach((d, i) => {
        if (d) gsap.to(d, { attr: { r: i === active ? 6 : 3.8 }, duration: 0.3, ease: "back.out(3)" });
      });
    },
    { scope: wrap, dependencies: [active] },
  );

  const onMove = (e: MouseEvent<SVGSVGElement>) => {
    const r = svgRef.current?.getBoundingClientRect();
    if (!r) return;
    const x = (e.clientX - r.left) * (W / r.width);
    const i = Math.max(0, Math.min(N - 1, Math.round((x - X0) / STEP)));
    if (i !== activeRef.current) {
      activeRef.current = i;
      setActive(i);
    }
  };

  const onLeave = () => {
    activeRef.current = N - 1;
    setActive(N - 1);
  };

  const data = semesters[sem];
  const subjectPerformance = getSubjectPerformance(data.id);

  return (
    <Card id="performance" lift={3} className="p-5">
      <CardHeader
        icon={ChartColumn}
        tone="green"
        title="Performance Overview"
        right={
          <div className="relative ml-auto">
            <select
              value={sem}
              onChange={(e) => setSem(Number(e.target.value))}
              aria-label="Select semester"
              className="h-8 cursor-pointer appearance-none rounded-lg border border-line bg-white py-0 pr-8 pl-3 text-[12px] font-semibold text-ink shadow-sm transition hover:border-brand/40 hover:shadow-md"
            >
              {semesters.map((s, i) => (
                <option key={s.name} value={i}>
                  {s.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-ink" />
          </div>
        }
      />

      <div ref={wrap}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="mt-3 w-full cursor-crosshair select-none"
          onMouseMove={onMove}
          onMouseLeave={onLeave}
          role="img"
          aria-label="Monthly performance chart"
        >
          <defs>
            <linearGradient id="perf-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ec3b78" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#ec3b78" stopOpacity="0.02" />
            </linearGradient>
            <filter id="perf-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#ec3b78" floodOpacity="0.3" />
            </filter>
            <filter id="tip-shadow" x="-30%" y="-30%" width="160%" height="170%">
              <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#1a2142" floodOpacity="0.28" />
            </filter>
          </defs>

          {/* grid + y axis */}
          {[0, 20, 40, 60, 80, 100].map((v) => (
            <g key={v}>
              <line
                x1={PL}
                x2={W - PR}
                y1={py(v)}
                y2={py(v)}
                stroke="#e9edf7"
                strokeDasharray={v === 0 ? undefined : "3 5"}
              />
              <text x={PL - 10} y={py(v) + 3.5} textAnchor="end" fontSize="11" fontWeight="500" fill="#59627f">
                {v}
              </text>
            </g>
          ))}

          {/* x axis */}
          {months.map((m, i) => (
            <text key={m} x={px(i)} y={H - 8} textAnchor="middle" fontSize="11" fontWeight="500" fill="#59627f">
              {m}
            </text>
          ))}

          {/* area + line */}
          <path ref={areaRef} d={initial.area} fill="url(#perf-area)" />
          <line
            ref={crossRef}
            x1={px(N - 1)}
            x2={px(N - 1)}
            y1={PT - 6}
            y2={BASE}
            stroke="#ec3b78"
            strokeOpacity="0.35"
            strokeDasharray="4 4"
            style={{ opacity: 0 }}
          />
          <path
            ref={lineRef}
            d={initial.line}
            fill="none"
            stroke="#ec3b78"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
            filter="url(#perf-glow)"
          />

          {/* points */}
          {initial.pts.map((p, i) => (
            <circle
              key={i}
              ref={(el) => {
                dotRefs.current[i] = el;
              }}
              cx={p.x}
              cy={p.y}
              r={i === N - 1 ? 6 : 3.8}
              fill="#fff"
              stroke="#ec3b78"
              strokeWidth="2.4"
            />
          ))}

          {/* tooltip */}
          <g ref={tipRef} style={{ opacity: 0 }} pointerEvents="none">
            <rect width={TIP_W} height={TIP_H} rx="9" fill="#1a2142" filter="url(#tip-shadow)" />
            <text x={TIP_W / 2} y="16" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#fff">
              {data.values[active]}%
            </text>
            <text x={TIP_W / 2} y="30" textAnchor="middle" fontSize="9.5" fontWeight="500" fill="#aab2cf">
              {months[active]} 2026
            </text>
          </g>
        </svg>

        <div className="mt-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-[12px] font-bold text-ink">Subject performance</p>
            <p className="text-[10.5px] font-medium text-muted">Latest semester results</p>
          </div>
          {subjectPerformance.length ? (
            <div className="grid gap-2 sm:grid-cols-2">
              {subjectPerformance.map((result) => (
                <div
                  key={result.subjectId}
                  className={`grade-chip flex min-w-0 items-center gap-2.5 rounded-xl px-2.5 py-2 ${gradeStyles[result.grade].wrap}`}
                >
                  <span
                    className={`grid size-8 shrink-0 place-items-center rounded-lg text-[15px] font-extrabold ${gradeStyles[result.grade].tile}`}
                  >
                    {result.grade}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[11px] font-semibold text-ink">{result.subject}</p>
                      <span className="shrink-0 text-[11px] font-extrabold text-ink">
                        {result.percentage}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/70">
                      <div
                        className="h-full rounded-full bg-brand"
                        style={{ width: `${result.percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p role="status" className="rounded-xl bg-[#f4f6fd] px-3 py-4 text-center text-xs text-muted">
              No subject results are available for this semester yet.
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
