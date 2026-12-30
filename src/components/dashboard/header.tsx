"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  Bell,
  Check,
  ChevronDown,
  CornerDownLeft,
  Info,
  LogOut,
  Menu,
  Search,
  Settings,
  User,
  X,
} from "lucide-react";
import {
  formatRelativeTime,
  searchRecords,
  studentProfile,
} from "@/lib/mock-data";
import { searchIndex } from "@/components/layout/navigation-data";
import {
  markAllNotificationsRead,
  markNotificationRead,
  useNotificationState,
} from "@/lib/mock-data/notification-state";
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

type HeaderDialogKind = "profile" | "settings" | "demo-session";

function HeaderDialog({
  kind,
  closeButtonRef,
  onClose,
  onManageNotifications,
}: {
  kind: HeaderDialogKind;
  closeButtonRef: React.RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onManageNotifications: () => void;
}) {
  const titles: Record<HeaderDialogKind, string> = {
    profile: "Student profile",
    settings: "Settings",
    "demo-session": "Demo session",
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto p-4">
      <button
        type="button"
        aria-label={`Close ${titles[kind]}`}
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-ink/45 backdrop-blur-sm"
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="header-dialog-title"
        className="relative z-10 my-auto w-full max-w-md rounded-2xl border border-white/70 bg-white p-5 shadow-2xl shadow-ink/25 sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold tracking-[0.16em] text-brand uppercase">
              EduPortal · Student account
            </p>
            <h2
              id="header-dialog-title"
              className="mt-1 text-[20px] font-extrabold text-ink"
            >
              {titles[kind]}
            </h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="grid size-9 shrink-0 place-items-center rounded-xl text-muted transition hover:bg-[#f3f5fc] hover:text-ink"
          >
            <X className="size-4" />
          </button>
        </div>

        {kind === "profile" && (
          <div className="mt-5">
            <div className="flex items-center gap-3 rounded-2xl bg-[#f7f8fc] p-4">
              <span
                role="img"
                aria-label={studentProfile.name}
                className="grid size-12 shrink-0 place-items-center rounded-full bg-[#fbd2e0] text-[15px] font-extrabold text-[#d92e68]"
              >
                {studentProfile.initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[14px] font-extrabold text-ink">
                  {studentProfile.name}
                </p>
                <p className="text-[11px] font-semibold text-muted">
                  {studentProfile.role} · {studentProfile.studentNumber}
                </p>
              </div>
            </div>
            <dl className="mt-4 divide-y divide-line rounded-2xl border border-line px-4">
              {[
                ["Email", studentProfile.email],
                ["Program", studentProfile.program],
                ["Academic year", studentProfile.academicYear],
                [
                  "Current semester",
                  studentProfile.currentSemester.replace("semester-", "Semester "),
                ],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-wrap justify-between gap-2 py-3">
                  <dt className="text-[11px] font-semibold text-muted">{label}</dt>
                  <dd className="max-w-[65%] break-words text-right text-[11px] font-bold text-ink">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {kind === "settings" && (
          <div className="mt-5 space-y-3">
            <div className="rounded-2xl border border-line bg-[#f8f9fd] p-4">
              <p className="text-[12px] font-extrabold text-ink">Portal preferences</p>
              <p className="mt-1 text-[11px] leading-5 text-muted">
                This demo uses the light theme, English (India), and fictional browser-local data.
                Account-level preferences are not connected.
              </p>
            </div>
            <button
              type="button"
              onClick={onManageNotifications}
              className="flex w-full items-center justify-between gap-3 rounded-xl border border-line px-4 py-3 text-left transition hover:border-brand/30 hover:bg-[#fff7fa]"
            >
              <span>
                <span className="block text-[12px] font-bold text-ink">
                  Manage notifications
                </span>
                <span className="mt-0.5 block text-[10px] text-muted">
                  Review and update mock notification read status
                </span>
              </span>
              <Bell className="size-4 shrink-0 text-brand" />
            </button>
          </div>
        )}

        {kind === "demo-session" && (
          <div className="mt-5 rounded-2xl border border-[#f5d6a9] bg-[#fff9ee] p-4">
            <div className="flex items-start gap-3">
              <Info className="mt-0.5 size-4 shrink-0 text-[#c87515]" />
              <p className="text-[12px] leading-5 text-[#76531e]">
                This is a frontend demo. No account is authenticated, so there is no real session
                to sign out of.
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export function Header({
  onMenu,
  onNavigate,
  menuOpen,
}: {
  onMenu: () => void;
  onNavigate: (href: string) => void;
  menuOpen: boolean;
}) {
  const toast = useToast();
  const [q, setQ] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profOpen, setProfOpen] = useState(false);
  const [profileDialog, setProfileDialog] = useState<HeaderDialogKind | null>(null);
  const notificationState = useNotificationState();
  const unreadCount = notificationState.records.filter(
    (notification) => notification.readAt === null,
  ).length;

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const bellRef = useRef<HTMLSpanElement>(null);
  const dialogCloseButtonRef = useRef<HTMLButtonElement>(null);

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
        setProfileDialog(null);
        inputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  useEffect(() => {
    if (profileDialog) dialogCloseButtonRef.current?.focus();
  }, [profileDialog]);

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
    return searchRecords(
      searchIndex,
      s,
      (entry) => entry.searchText ?? `${entry.title} ${entry.kind} ${entry.description ?? ""}`,
    ).slice(0, 6);
  }, [q]);

  const handleNotificationOpen = (notificationId: string, href: string) => {
    try {
      markNotificationRead(notificationId);
      setNotifOpen(false);
      onNavigate(href);
    } catch (error) {
      toast(
        error instanceof Error ? error.message : "Could not open this notification.",
        "info",
      );
    }
  };

  const handleNotificationRead = (notificationId: string) => {
    try {
      const changed = markNotificationRead(notificationId);
      toast(
        changed ? "Notification marked as read" : "This notification is already read",
        "success",
      );
    } catch (error) {
      toast(
        error instanceof Error ? error.message : "Could not update this notification.",
        "info",
      );
    }
  };

  const markAllRead = () => {
    try {
      const markedCount = markAllNotificationsRead();
      toast(
        markedCount
          ? `${markedCount} notification${markedCount === 1 ? "" : "s"} marked as read`
          : "You’re all caught up",
        "success",
      );
    } catch (error) {
      toast(
        error instanceof Error ? error.message : "Could not update notifications.",
        "info",
      );
    }
  };

  return (
    <header className="top-header sticky top-0 z-30 flex items-center gap-3 bg-canvas/75 px-4 py-3 backdrop-blur-xl sm:px-6">
      <button
        onClick={onMenu}
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
        aria-controls="primary-navigation"
        className="top-item grid size-11 shrink-0 place-items-center rounded-xl bg-white text-ink shadow-sm transition hover:scale-105 hover:text-brand lg:hidden"
      >
        {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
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
                onNavigate(results[0].href);
                setSearchOpen(false);
                setQ("");
                inputRef.current?.blur();
              }
            }}
            placeholder="Search classes, assignments, exams, announcements..."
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
                key={`${r.kind}-${r.title}`}
                data-pop-item
                onClick={() => {
                  onNavigate(r.href);
                  setSearchOpen(false);
                  setQ("");
                }}
                className="group/r flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-[#f3f5fc]"
              >
                <span className="flex items-center gap-3">
                  <span className="grid size-8 place-items-center rounded-lg bg-brand-soft text-brand">
                    <Search className="size-3.5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-semibold text-ink">
                      {r.title}
                    </span>
                    {r.description && (
                      <span className="mt-0.5 block truncate text-[10px] font-medium text-muted">
                        {r.description}
                      </span>
                    )}
                  </span>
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
          aria-expanded={notifOpen}
          className="relative grid size-11 place-items-center rounded-xl text-ink transition hover:bg-white hover:shadow-md hover:shadow-ink/10"
        >
          <span ref={bellRef} className="block">
            <Bell className="size-[22px]" strokeWidth={1.9} />
          </span>
          {unreadCount > 0 && (
            <span
              className="absolute top-1 right-1 grid size-[18px] place-items-center rounded-full bg-brand text-[10px] font-bold text-white ring-2 ring-canvas"
            >
              {unreadCount}
            </span>
          )}
        </button>
        {notifOpen && (
          <Pop className="absolute top-[calc(100%+8px)] right-0 z-40 w-[320px] max-w-[calc(100vw-2rem)] rounded-2xl border border-line bg-white p-2 shadow-2xl shadow-ink/15">
            <div className="flex items-center justify-between px-3 py-2">
              <p className="text-[14px] font-bold">Notifications</p>
              <button
                type="button"
                onClick={markAllRead}
                disabled={unreadCount === 0}
                className="rounded px-1 text-[12px] font-bold text-[#2f5fe0] hover:underline disabled:cursor-not-allowed disabled:text-muted disabled:no-underline"
              >
                Mark all read
              </button>
            </div>
            {notificationState.error && (
              <p
                role="alert"
                className="mx-2 mb-2 rounded-lg bg-[#fff7ec] px-3 py-2 text-[10px] leading-4 text-[#9b5a13]"
              >
                Stored notification state could not be used: {notificationState.error}
              </p>
            )}
            {notificationState.records.length ? (
              notificationState.records.map((notification) => (
                <div
                  key={notification.id}
                  data-pop-item
                  className="flex items-start gap-1 rounded-xl p-1 transition hover:bg-[#f3f5fc]"
                >
                  <button
                    type="button"
                    onClick={() =>
                      handleNotificationOpen(notification.id, notification.href)
                    }
                    className="flex min-w-0 flex-1 items-start gap-3 rounded-lg px-2 py-2 text-left"
                  >
                    <span
                      className="mt-1.5 size-2.5 shrink-0 rounded-full"
                      aria-label={notification.readAt === null ? "Unread" : "Read"}
                      style={{
                        background: notification.color,
                        opacity: notification.readAt === null ? 1 : 0.35,
                      }}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-bold text-ink">
                        {notification.title}
                      </span>
                      <span className="mt-0.5 block text-[11px] leading-4 text-muted">
                        {notification.body}
                      </span>
                      <span className="mt-1 block text-[10px] font-semibold text-[#a1a9c2]">
                        {formatRelativeTime(notification.createdAt)}
                      </span>
                    </span>
                  </button>
                  {notification.readAt === null ? (
                    <button
                      type="button"
                      onClick={() => handleNotificationRead(notification.id)}
                      aria-label={`Mark ${notification.title} as read`}
                      title="Mark as read"
                      className="mt-1 grid size-8 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-white hover:text-[#16895a]"
                    >
                      <Check className="size-4" />
                    </button>
                  ) : (
                    <span
                      aria-label="Read"
                      title="Read"
                      className="mt-1 grid size-8 shrink-0 place-items-center text-[#16895a]"
                    >
                      <Check className="size-4" />
                    </span>
                  )}
                </div>
              ))
            ) : (
              <p role="status" className="px-4 py-8 text-center text-[12px] text-muted">
                No notifications yet. New updates will appear here.
              </p>
            )}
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
          aria-expanded={profOpen}
          className="group flex items-center gap-3 rounded-xl p-1 pr-2 transition hover:bg-white hover:shadow-md hover:shadow-ink/10"
        >
          <span
            role="img"
            aria-label={studentProfile.name}
            className="grid size-11 place-items-center rounded-full bg-[#fbd2e0] text-[15px] font-extrabold text-[#e0306c] ring-2 ring-white transition-transform duration-500 group-hover:rotate-[360deg]"
          >
            {studentProfile.initials}
          </span>
          <span className="hidden text-left leading-tight sm:block">
            <span className="block text-[13.5px] font-bold">{studentProfile.name}</span>
            <span className="block text-[11.5px] font-medium text-muted">{studentProfile.role}</span>
          </span>
          <ChevronDown
            className={`size-4 text-ink transition-transform duration-300 ${profOpen ? "rotate-180" : ""}`}
          />
        </button>
        {profOpen && (
          <Pop className="absolute top-[calc(100%+8px)] right-0 z-40 w-52 rounded-2xl border border-line bg-white p-2 shadow-2xl shadow-ink/15">
            {[
              { icon: User, label: "My Profile", dialog: "profile" as const },
              { icon: Settings, label: "Settings", dialog: "settings" as const },
              { icon: LogOut, label: "Demo session", dialog: "demo-session" as const },
            ].map((m) => (
              <button
                key={m.label}
                data-pop-item
                onClick={() => {
                  setProfOpen(false);
                  setNotifOpen(false);
                  setProfileDialog(m.dialog);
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
      {profileDialog && (
        <HeaderDialog
          kind={profileDialog}
          closeButtonRef={dialogCloseButtonRef}
          onClose={() => setProfileDialog(null)}
          onManageNotifications={() => {
            setProfileDialog(null);
            setNotifOpen(true);
            setProfOpen(false);
          }}
        />
      )}
    </header>
  );
}
