"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, CalendarCheck2, Layers, Mic, Settings2 } from "lucide-react";

const TABS = [
  { href: "/", label: "Hôm nay", icon: CalendarCheck2, match: (p: string) => p === "/" },
  {
    href: "/modules",
    label: "Lộ trình",
    icon: Layers,
    match: (p: string) => p.startsWith("/modules") || p.startsWith("/module/"),
  },
  {
    href: "/coach",
    label: "AI Gia sư",
    icon: Bot,
    match: (p: string) => p.startsWith("/coach"),
  },
  {
    href: "/drills",
    label: "Luyện nói",
    icon: Mic,
    match: (p: string) => p.startsWith("/drills"),
  },
  {
    href: "/settings",
    label: "Cài đặt",
    icon: Settings2,
    match: (p: string) => p.startsWith("/settings"),
  },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Điều hướng chính"
      className="fixed bottom-0 left-1/2 z-40 w-full max-w-[480px] -translate-x-1/2 border-t backdrop-blur-xl safe-bottom"
      style={{
        backgroundColor: "var(--nav-bg)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div className="grid grid-cols-5 px-1 pt-1.5">
        {TABS.map((tab) => {
          const active = tab.match(pathname);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className="flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-2xl px-0.5 transition-all active:scale-95"
              style={{
                color: active ? "var(--accent-emerald)" : "var(--text-muted)",
              }}
            >
              <span
                className="flex h-8 w-11 items-center justify-center rounded-full transition-colors"
                style={{
                  backgroundColor: active
                    ? "rgba(16, 185, 129, 0.16)"
                    : "transparent",
                }}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.9} />
              </span>
              <span className="truncate text-[10px] font-semibold tracking-tight">
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
