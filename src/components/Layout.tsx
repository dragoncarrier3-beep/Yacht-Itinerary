"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import {
  Anchor,
  Brain,
  Calendar,
  Compass,
  LayoutDashboard,
  MapPin,
  Search,
  Ship,
  Users,
  RotateCcw,
} from "lucide-react";
import { useApp } from "@/lib/store";

const NAV = [
  { href: "/", label: "Intelligence", icon: Brain },
  { href: "/trips", label: "Trip Archive", icon: Ship },
  { href: "/experiences", label: "Experiences", icon: MapPin },
  { href: "/planning", label: "Planning Board", icon: Calendar },
  { href: "/search", label: "Search", icon: Search },
];

export function Sidebar() {
  const pathname = usePathname();
  const { users, currentUser, setCurrentUser, resetToSeed } = useApp();

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-navy-800 bg-navy-950">
      <div className="border-b border-navy-800 px-5 py-6">
        <div className="flex items-center gap-2">
          <Anchor className="h-7 w-7 text-gold-500" />
          <div>
            <h1 className="font-display text-lg font-semibold text-white">
              ASANI
            </h1>
            <p className="text-[10px] uppercase tracking-widest text-navy-400">
              Intelligence System
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-navy-800 text-gold-400"
                  : "text-navy-300 hover:bg-navy-900 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-navy-800 p-4 space-y-3">
        <div className="flex items-center gap-2 text-xs text-navy-500 uppercase tracking-wider">
          <Users className="h-3.5 w-3.5" />
          Active User
        </div>
        <select
          value={currentUser.id}
          onChange={(e) => setCurrentUser(e.target.value)}
          className="w-full rounded-lg border border-navy-700 bg-navy-900 px-3 py-2 text-sm text-white focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
        >
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name} ({u.role === "captain" ? "Captain" : "Crew"})
            </option>
          ))}
        </select>
        <p className="text-xs text-navy-500">
          Private · Invite only · {users.length} users
        </p>
        <button
          onClick={() => {
            if (confirm("Reset all data to seed demo?")) resetToSeed();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-navy-700 px-3 py-1.5 text-xs text-navy-400 hover:border-navy-600 hover:text-navy-200 transition-colors"
        >
          <RotateCcw className="h-3 w-3" />
          Reset Demo Data
        </button>
      </div>
    </aside>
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
    <div className="mb-8 flex items-start justify-between">
      <div>
        <div className="mb-1 flex items-center gap-2 text-gold-500">
          <Icon className="h-5 w-5" />
          <span className="text-xs font-medium uppercase tracking-widest">
            ASANI Intelligence
          </span>
        </div>
        <h1 className="font-display text-3xl font-semibold text-white">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 max-w-2xl text-navy-300">{subtitle}</p>
        )}
      </div>
      {action}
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
    <div className="rounded-xl border border-navy-800 bg-navy-900/60 p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-navy-400">{label}</p>
        <Icon className="h-4 w-4 text-gold-500" />
      </div>
      <p className="mt-2 font-display text-2xl font-semibold text-white">
        {value}
      </p>
    </div>
  );
}
