"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { navItems } from "./data";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { Welcome } from "./welcome";
import { Stats } from "./stats";
import { TodayClasses } from "./classes";
import { Performance } from "./performance";
import { Announcements, QuickActions } from "./bottom";
import { ToastProvider, useToast } from "./toast";

gsap.registerPlugin(useGSAP);

export default function Dashboard() {
  return (
    <ToastProvider>
      <DashboardInner />
    </ToastProvider>
  );
}

function DashboardInner() {
  const root = useRef<HTMLDivElement>(null);
  const toast = useToast();
  const [active, setActive] = useState("Dashboard");
  const [menuOpen, setMenuOpen] = useState(false);

  /* ---------------- Intro timeline + ambient motion ---------------- */
  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".sb-logo", { y: -24, opacity: 0, duration: 0.7 })
        .from(".sb-item", { x: -40, opacity: 0, stagger: 0.07, duration: 0.7 }, "<0.1")
        .from(".sb-pill", { opacity: 0, scaleX: 0.5, transformOrigin: "left center", duration: 0.8 }, "<0.3")
        .from(".top-item", { y: -26, opacity: 0, stagger: 0.09, duration: 0.7 }, 0.15)
        .from(
          "[data-reveal]",
          {
            y: 50,
            opacity: 0,
            scale: 0.95,
            stagger: { amount: 0.8, from: "start" },
            duration: 0.9,
            ease: "power4.out",
          },
          0.3,
        );

      gsap.to(".orb-a", { x: 90, y: 60, duration: 11, repeat: -1, yoyo: true, ease: "sine.inOut" });
      gsap.to(".orb-b", { x: -80, y: -50, duration: 13, repeat: -1, yoyo: true, ease: "sine.inOut" });
      gsap.to(".orb-c", { x: 50, y: -70, duration: 15, repeat: -1, yoyo: true, ease: "sine.inOut" });
    },
    { scope: root },
  );

  /* ---------------- Navigation ---------------- */
  const goTo = (id: string | null) => {
    if (!id) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    gsap.fromTo(
      el,
      { boxShadow: "0 0 0 0 rgba(236,59,120,0.55)" },
      {
        boxShadow: "0 0 0 16px rgba(236,59,120,0)",
        duration: 1.2,
        delay: 0.4,
        ease: "power2.out",
        clearProps: "boxShadow",
      },
    );
  };

  const onSelect = (label: string) => {
    const item = navItems.find((n) => n.label === label);
    if (!item) return;
    setActive(label);
    setMenuOpen(false);
    if (label === "Messages") {
      toast("You have 2 unread messages from your teachers");
      return;
    }
    goTo(item.target);
  };

  const onSearchNavigate = (target: string) => {
    const nav = navItems.find((n) => n.target === target);
    if (nav) setActive(nav.label);
    goTo(target);
  };

  return (
    <div ref={root} className="relative min-h-screen overflow-x-clip">
      {/* ambient background */}
      <div className="dot-grid pointer-events-none fixed inset-0 opacity-60" />
      <div className="orb-a pointer-events-none fixed top-[-10%] right-[5%] size-[420px] rounded-full bg-brand/[0.09] blur-3xl" />
      <div className="orb-b pointer-events-none fixed bottom-[-12%] left-[25%] size-[480px] rounded-full bg-indigo-400/[0.12] blur-3xl" />
      <div className="orb-c pointer-events-none fixed top-[35%] right-[-8%] size-[360px] rounded-full bg-emerald-300/[0.12] blur-3xl" />

      <Sidebar
        active={active}
        onSelect={onSelect}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
      />

      <div className="relative lg:pl-[216px]">
        <Header onMenu={() => setMenuOpen(true)} onNavigate={onSearchNavigate} />

        <main className="mx-auto max-w-[1400px] space-y-4 px-4 pt-1 pb-10 sm:px-6">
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
          <p className="pt-2 text-center text-[11.5px] font-medium text-muted">
            © 2026 EduPortal · Made for curious minds
          </p>
        </main>
      </div>
    </div>
  );
}
