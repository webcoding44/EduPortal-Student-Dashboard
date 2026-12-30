"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Header } from "@/components/dashboard/header";
import { navItems } from "./navigation-data";
import { Sidebar } from "@/components/dashboard/sidebar";
import { ToastProvider } from "@/components/dashboard/toast";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  const activeHref =
    navItems.find((item) => item.href === pathname)?.href ??
    (pathname.startsWith("/classes/") ? "/classes" : "/");

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuPath(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  return (
    <ToastProvider>
      <div className="relative min-h-screen overflow-x-clip">
        <div className="dot-grid pointer-events-none fixed inset-0 opacity-60" />
        <div className="pointer-events-none fixed top-[-10%] right-[5%] size-[420px] rounded-full bg-brand/[0.09] blur-3xl" />
        <div className="pointer-events-none fixed bottom-[-12%] left-[25%] size-[480px] rounded-full bg-indigo-400/[0.12] blur-3xl" />
        <div className="pointer-events-none fixed top-[35%] right-[-8%] size-[360px] rounded-full bg-emerald-300/[0.12] blur-3xl" />

        <Sidebar
          activeHref={activeHref}
          open={menuOpen}
          onClose={() => setMenuPath(null)}
        />

        <div className="relative min-h-screen lg:pl-[216px]">
          <Header
            menuOpen={menuOpen}
            onMenu={() =>
              setMenuPath((openPath) => (openPath === pathname ? null : pathname))
            }
            onNavigate={(href) => {
              router.push(href);
              setMenuPath(null);
            }}
          />
          <main
            id="main-content"
            className="mx-auto max-w-[1400px] space-y-4 px-4 pt-1 pb-10 sm:px-6"
          >
            {children}
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
