import clsx from "clsx";
import type { ExperienceCategory } from "@/lib/types";
import { CATEGORY_LABELS } from "@/lib/types";

const CATEGORY_COLORS: Record<ExperienceCategory, string> = {
  restaurants: "bg-rose-500/20 text-rose-300 border-rose-500/30",
  anchorages: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
  activities: "bg-violet-500/20 text-violet-300 border-violet-500/30",
  ports_marinas: "bg-blue-500/20 text-blue-300 border-blue-500/30",
  provisioning: "bg-amber-500/20 text-amber-300 border-amber-500/30",
  day_trips: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
};

interface CategoryBadgeProps {
  category: ExperienceCategory;
  size?: "sm" | "md";
}

export function CategoryBadge({ category, size = "sm" }: CategoryBadgeProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full border font-medium",
        CATEGORY_COLORS[category],
        size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm"
      )}
    >
      {CATEGORY_LABELS[category]}
    </span>
  );
}
