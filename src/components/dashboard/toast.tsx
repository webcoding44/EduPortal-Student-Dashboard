"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { CircleCheck, Info, X } from "lucide-react";

gsap.registerPlugin(useGSAP);

type Tone = "info" | "success";
type ToastData = { id: number; msg: string; tone: Tone };

const ToastCtx = createContext<(msg: string, tone?: Tone) => void>(() => {});

export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastData[]>([]);
  const idRef = useRef(0);

  const push = useCallback((msg: string, tone: Tone = "info") => {
    const id = ++idRef.current;
    setItems((prev) => [...prev.slice(-2), { id, msg, tone }]);
  }, []);

  const remove = useCallback((id: number) => {
    setItems((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed right-4 bottom-4 z-[100] flex flex-col gap-2 sm:right-6 sm:bottom-6">
        {items.map((t) => (
          <ToastItem key={t.id} item={t} onDone={() => remove(t.id)} />
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

function ToastItem({ item, onDone }: { item: ToastData; onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const Icon = item.tone === "success" ? CircleCheck : Info;

  const close = () => {
    gsap.to(ref.current, {
      x: 60,
      opacity: 0,
      duration: 0.3,
      ease: "power2.in",
      onComplete: onDone,
    });
  };

  useGSAP(
    () => {
      const tl = gsap.timeline();
      tl.from(ref.current, { x: 80, opacity: 0, scale: 0.9, duration: 0.55, ease: "back.out(1.8)" })
        .fromTo(
          ".toast-bar",
          { scaleX: 1 },
          { scaleX: 0, duration: 3, ease: "none", transformOrigin: "left center" },
          0.2,
        )
        .to(ref.current, { x: 80, opacity: 0, duration: 0.35, ease: "power2.in", onComplete: onDone });
    },
    { scope: ref },
  );

  return (
    <div
      ref={ref}
      className="pointer-events-auto relative flex w-[min(340px,calc(100vw-2rem))] items-center gap-3 overflow-hidden rounded-2xl bg-ink px-4 py-3.5 text-white shadow-2xl shadow-ink/30"
    >
      <span
        className={`grid size-8 shrink-0 place-items-center rounded-xl ${
          item.tone === "success" ? "bg-emerald-400/20 text-emerald-300" : "bg-brand/25 text-pink-300"
        }`}
      >
        <Icon className="size-4" />
      </span>
      <p className="flex-1 text-[13px] leading-snug font-medium">{item.msg}</p>
      <button onClick={close} aria-label="Dismiss" className="text-white/50 transition hover:text-white">
        <X className="size-4" />
      </button>
      <span className="toast-bar absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-brand to-pink-300" />
    </div>
  );
}
