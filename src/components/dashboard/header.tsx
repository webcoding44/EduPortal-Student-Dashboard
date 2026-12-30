"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  Bell,
  ChevronDown,
  CornerDownLeft,
  LogOut,
  Menu,
  Search,
  Settings,
  User,
} from "lucide-react";
import { notifications, searchIndex } from "./data";
import { useToast } from "./toast";

gsap.registerPlugin(useGSAP);

function useOutside<T extends HTMLElement>(ref: React.RefObject<T | null>, cb: () => void) {
  const cbRef = useRef(cb);
  useEffect(() => {
    cbRef.current = cb;
  });
  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) cbRef.current();
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [ref]);
}

function Pop({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      gsap.from(ref.current, {
        opacity: 0,
        y: -10,
        scale: 0.94,
        transformOrigin: "top right",
        duration: 0.4,
        ease: "back.out(1.8)",
      });
      gsap.from("[data-pop-item]", {
        opacity: 0,
        x: 14,
        stagger: 0.05,
        duration: 0.4,
        delay: 0.08,
        ease: "power3.out",
      });
    },
    { scope: ref },
  );
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

export function Header({
  onMenu,
  onNavigate,
}: {
  onMenu: () => void;
  onNavigate: (target: string) => void;
}) {
  const toast = useToast();
  const [q, setQ] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profOpen, setProfOpen] = useState(false);
  const [unread, setUnread] = useState(3);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const bellRef = useRef<HTMLSpanElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);

  useOutside(searchRef, () => setSearchOpen(false));
  useOutside(notifRef, () => setNotifOpen(false));
  useOutside(profRef, () => setProfOpen(false));

  // "/" focuses search
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === "/" && t.tagName !== "INPUT" && t.tagName !== "TEXTAREA") {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setNotifOpen(false);
        setProfOpen(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  // Bell wiggle loop
  useGSAP(() => {
    gsap
      .timeline({ repeat: -1, repeatDelay: 5, delay: 2.4 })
      .to(bellRef.current, {
        keyframes: { rotation: [0, 16, -14, 10, -8, 4, 0] },
        transformOrigin: "50% 0%",
        duration: 0.9,
        ease: "power1.inOut",
      });
  });

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return searchIndex.slice(0, 5);
    return searchIndex.filter((r) => `${r.title} ${r.kind}`.toLowerCase().includes(s)).slice(0, 6);
  }, [q]);

  const markAllRead = () => {
    gsap.to(badgeRef.current, {
      scale: 0,
      duration: 0.35,
      ease: "back.in(2)",
      onComplete: () => setUnread(0),
    });
    toast("All notifications marked as read", "success");
  };

  return (
    <header className="top-header sticky top-0 z-30 flex items-center gap-3 bg-canvas/75 px-4 py-3 backdrop-blur-xl sm:px-6">
      <button
        onClick={onMenu}
        aria-label="Open menu"
        className="top-item grid size-11 shrink-0 place-items-center rounded-xl bg-white text-ink shadow-sm transition hover:scale-105 hover:text-brand lg:hidden"
      >
        <Menu className="size-5" />
      </button>

      {/* Search */}
      <div
        ref={searchRef}
        className="top-item relative w-full max-w-[420px] transition-[max-width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-within:max-w-[560px]"
      >
        <div
          className={`group flex h-11 items-center gap-3 rounded-xl border px-4 transition-all duration-300 ${
            searchOpen
              ? "border-brand/40 bg-white shadow-[0_8px_30px_-10px_rgba(236,59,120,0.35)] ring-4 ring-brand/10"
              : "border-transparent bg-[#e3e9f8] hover:bg-[#dbe3f6]"
          }`}
        >
          <Search
            className={`size-[18px] shrink-0 transition-colors ${searchOpen ? "text-brand" : "text-muted"}`}
          />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onFocus={() => setSearchOpen(true)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && results[0]) {
                onNavigate(results[0].target);
                setSearchOpen(false);
                inputRef.current?.blur();
              }
            }}
            placeholder="Search for classes, assignments, exams..."
            className="min-w-0 flex-1 bg-transparent text-[13px] font-medium text-ink outline-none! placeholder:text-muted"
          />
          <kbd className="hidden rounded-md border border-[#c9d2ea] bg-white/70 px-1.5 py-0.5 text-[10px] font-bold text-muted sm:block">
            /
          </kbd>
        </div>

        {searchOpen && (
          <Pop className="absolute top-[calc(100%+8px)] left-0 w-full overflow-hidden rounded-2xl border border-line bg-white p-2 shadow-2xl shadow-ink/15">
            <p className="px-3 pt-1.5 pb-1 text-[10px] font-bold tracking-wider text-muted uppercase">
              {q ? "Results" : "Suggestions"}
            </p>
            {results.length === 0 && (
              <p className="px-3 py-6 text-center text-[13px] text-muted">
                Nothing found for “{q}”
              </p>
            )}
            {results.map((r, i) => (
              <button
                key={r.title}
                data-pop-item
                onClick={() => {
                  onNavigate(r.target);
                  setSearchOpen(false);
                  setQ("");
                }}
                className="group/r flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-[#f3f5fc]"
              >
                <span className="flex items-center gap-3">
                  <span className="grid size-8 place-items-center rounded-lg bg-brand-soft text-brand">
                    <Search className="size-3.5" />
                  </span>
                  <span className="text-[13px] font-semibold text-ink">{r.title}</span>
                </span>
                <span className="flex items-center gap-2 text-[11px] font-semibold text-muted">
                  {r.kind}
                  {i === 0 && <CornerDownLeft className="size-3.5 opacity-60" />}
                </span>
              </button>
            ))}
          </Pop>
        )}
      </div>

      <div className="flex-1" />

      {/* Notifications */}
      <div ref={notifRef} className="top-item relative">
        <button
          onClick={() => {
            setNotifOpen((v) => !v);
            setProfOpen(false);
          }}
          aria-label="Notifications"
          className="relative grid size-11 place-items-center rounded-xl text-ink transition hover:bg-white hover:shadow-md hover:shadow-ink/10"
        >
          <span ref={bellRef} className="block">
            <Bell className="size-[22px]" strokeWidth={1.9} />
          </span>
          {unread > 0 && (
            <span
              ref={badgeRef}
              className="absolute top-1 right-1 grid size-[18px] place-items-center rounded-full bg-brand text-[10px] font-bold text-white ring-2 ring-canvas"
            >
              {unread}
            </span>
          )}
        </button>
        {notifOpen && (
          <Pop className="absolute top-[calc(100%+8px)] right-0 z-40 w-[320px] max-w-[calc(100vw-2rem)] rounded-2xl border border-line bg-white p-2 shadow-2xl shadow-ink/15">
            <div className="flex items-center justify-between px-3 py-2">
              <p className="text-[14px] font-bold">Notifications</p>
              <button
                onClick={markAllRead}
                className="text-[12px] font-bold text-[#2f5fe0] hover:underline"
              >
                Mark all read
              </button>
            </div>
            {notifications.map((n) => (
              <div
                key={n.title}
                data-pop-item
                className="flex cursor-pointer items-start gap-3 rounded-xl px-3 py-2.5 transition hover:bg-[#f3f5fc]"
              >
                <span
                  className="mt-1.5 size-2.5 shrink-0 rounded-full"
                  style={{ background: n.color, opacity: unread ? 1 : 0.35 }}
                />
                <div className="min-w-0">
                  <p className="text-[13px] font-bold">{n.title}</p>
                  <p className="truncate text-[12px] text-muted">{n.body}</p>
                  <p className="mt-0.5 text-[10.5px] font-semibold text-[#a1a9c2]">{n.time}</p>
                </div>
              </div>
            ))}
          </Pop>
        )}
      </div>

      <span className="top-item hidden h-9 w-px bg-[#d4dbee] sm:block" />

      {/* Profile */}
      <div ref={profRef} className="top-item relative">
        <button
          onClick={() => {
            setProfOpen((v) => !v);
            setNotifOpen(false);
          }}
          className="group flex items-center gap-3 rounded-xl p-1 pr-2 transition hover:bg-white hover:shadow-md hover:shadow-ink/10"
        >
          <span className="grid size-11 place-items-center rounded-full bg-[#fbd2e0] text-[15px] font-extrabold text-[#e0306c] ring-2 ring-white transition-transform duration-500 group-hover:rotate-[360deg]">
            AS
          </span>
          <span className="hidden text-left leading-tight sm:block">
            <span className="block text-[13.5px] font-bold">Aarav Sharma</span>
            <span className="block text-[11.5px] font-medium text-muted">Student</span>
          </span>
          <ChevronDown
            className={`size-4 text-ink transition-transform duration-300 ${profOpen ? "rotate-180" : ""}`}
          />
        </button>
        {profOpen && (
          <Pop className="absolute top-[calc(100%+8px)] right-0 z-40 w-52 rounded-2xl border border-line bg-white p-2 shadow-2xl shadow-ink/15">
            {[
              { icon: User, label: "My Profile" },
              { icon: Settings, label: "Settings" },
              { icon: LogOut, label: "Log out" },
            ].map((m) => (
              <button
                key={m.label}
                data-pop-item
                onClick={() => {
                  toast(`${m.label} — coming soon`);
                  setProfOpen(false);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition hover:bg-[#f3f5fc] hover:text-brand"
              >
                <m.icon className="size-4" />
                {m.label}
              </button>
            ))}
          </Pop>
        )}
      </div>
    </header>
  );
}
