"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { useState } from "react";
import {
  Anchor,
  Brain,
  Calendar,
  Compass,
  MapPin,
  Search,
  Ship,
  Users,
  RotateCcw,
  X,
  User,
} from "lucide-react";
import { useApp } from "@/lib/store";

const NAV = [
  { href: "/", label: "Intel", icon: Brain },
  { href: "/trips", label: "Trips", icon: Ship },
  { href: "/experiences", label: "Log", icon: MapPin },
  { href: "/planning", label: "Plan", icon: Calendar },
  { href: "/search", label: "Search", icon: Search },
];

export function MobileShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { users, currentUser, setCurrentUser, resetToSeed } = useApp();
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <div className="mobile-app mx-auto flex min-h-[100dvh] w-full max-w-lg flex-col bg-navy-950 shadow-2xl shadow-black/50">
      <header className="sticky top-0 z-40 border-b border-navy-800 bg-navy-950/95 backdrop-blur-md pt-safe">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Anchor className="h-6 w-6 text-gold-500" />
            <div>
              <h1 className="font-display text-base font-semibold leading-tight text-white">
                ASANI
              </h1>
              <p className="text-[9px] uppercase tracking-widest text-navy-400">
                Intelligence
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-navy-700 bg-navy-900 active:bg-navy-800"
            aria-label="Account settings"
          >
            <User className="h-5 w-5 text-gold-400" />
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 pb-nav-safe">
        {children}
      </main>

      <nav
        className="fixed bottom-0 left-1/2 z-40 w-full max-w-lg -translate-x-1/2 border-t border-navy-800 bg-navy-950/95 backdrop-blur-md pb-safe"
        aria-label="Main navigation"
      >
        <div className="flex items-stretch justify-around">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active =
              href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={clsx(
                  "flex min-h-[56px] min-w-[56px] flex-1 flex-col items-center justify-center gap-0.5 py-2 active:opacity-70",
                  active ? "text-gold-400" : "text-navy-500"
                )}
              >
                <Icon className={clsx("h-5 w-5", active && "stroke-[2.5]")} />
                <span className="text-[10px] font-medium">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {settingsOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <button
            type="button"
            className="absolute inset-0 bg-black/60"
            onClick={() => setSettingsOpen(false)}
            aria-label="Close settings"
          />
          <div className="relative w-full max-w-lg animate-slide-up rounded-t-2xl border-t border-navy-700 bg-navy-900 px-5 pb-safe pt-4">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Account</h2>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-navy-800"
              >
                <X className="h-5 w-5 text-navy-300" />
              </button>
            </div>

            <div className="mb-4 flex items-center gap-2 text-xs uppercase tracking-wider text-navy-500">
              <Users className="h-3.5 w-3.5" />
              Active User
            </div>
            <select
              value={currentUser.id}
              onChange={(e) => setCurrentUser(e.target.value)}
              className="input-field mb-4 min-h-[48px] text-base"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.role === "captain" ? "Captain" : "Crew"})
                </option>
              ))}
            </select>

            <p className="mb-4 text-xs text-navy-500">
              Private · Invite only · {users.length} users
            </p>

            <button
              type="button"
              onClick={() => {
                if (confirm("Reset all data to seed demo?")) {
                  resetToSeed();
                  setSettingsOpen(false);
                }
              }}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-navy-700 text-sm text-navy-300 active:bg-navy-800"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Demo Data
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  icon: Icon = Compass,
  action,
}: {
  title: string;
  subtitle?: string;
  icon?: React.ComponentType<{ className?: string }>;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center gap-1.5 text-gold-500">
            <Icon className="h-4 w-4 shrink-0" />
            <span className="text-[10px] font-medium uppercase tracking-widest">
              ASANI
            </span>
          </div>
          <h1 className="font-display text-2xl font-semibold leading-tight text-white">
            {title}
          </h1>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      {subtitle && (
        <p className="mt-2 text-sm leading-relaxed text-navy-400">{subtitle}</p>
      )}
    </div>
  );
}

export function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-xl border border-navy-800 bg-navy-900/60 p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-navy-400">{label}</p>
        <Icon className="h-4 w-4 text-gold-500" />
      </div>
      <p className="mt-1 font-display text-xl font-semibold text-white">
        {value}
      </p>
    </div>
  );
}
