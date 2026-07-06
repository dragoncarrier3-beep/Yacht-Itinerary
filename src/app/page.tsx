"use client";

import { useState } from "react";
import Link from "next/link";
import { Crown, Shield, ChevronRight } from "lucide-react";
import { useApp } from "@/lib/store";
import { PageHeader, StatCard } from "@/components/Layout";
import { CategoryBadge } from "@/components/CategoryBadge";
import { StarRating } from "@/components/StarRating";
import { EmptyState } from "@/components/EmptyState";
import {
  filterExperiences,
  getAverageRating,
  groupByCategory,
  isTrustedExperience,
} from "@/lib/utils";
import { CATEGORY_LABELS, type ExperienceCategory } from "@/lib/types";
import { Brain, MapPin, Ship, Star } from "lucide-react";

export default function IntelligencePage() {
  const {
    regions,
    experiences,
    ratings,
    trips,
    getRegionName,
    planningBoard,
  } = useApp();
  const [selectedRegion, setSelectedRegion] = useState<string>(
    regions[0]?.id ?? ""
  );
  const [fiveStarOnly, setFiveStarOnly] = useState(false);

  const regionExperiences = filterExperiences(experiences, ratings, {
    regionId: selectedRegion,
    fiveStarOnly,
  });

  const grouped = groupByCategory(regionExperiences);
  const topRated = filterExperiences(experiences, ratings, {
    minRating: 4.5,
  }).slice(0, 5);

  const captainPicks = experiences.filter(
    (e) => e.captainRecommended && e.regionId === selectedRegion
  );

  return (
    <div>
      <PageHeader
        title="Destination Intelligence"
        subtitle="Private knowledge layer — past yacht experiences surfaced by region, rating, and category."
        icon={Brain}
      />

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Trips Archived" value={trips.length} icon={Ship} />
        <StatCard
          label="Intelligence Assets"
          value={experiences.length}
          icon={MapPin}
        />
        <StatCard
          label="Ratings Logged"
          value={ratings.length}
          icon={Star}
        />
        <StatCard
          label="Planning Ideas"
          value={planningBoard.length}
          icon={Brain}
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-xl border border-navy-800 bg-navy-900/40 p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-lg font-semibold text-white">
                Regional Intelligence
              </h2>
              <div className="flex items-center gap-3">
                <select
                  value={selectedRegion}
                  onChange={(e) => setSelectedRegion(e.target.value)}
                  className="rounded-lg border border-navy-700 bg-navy-900 px-3 py-2 text-sm text-white focus:border-gold-500 focus:outline-none"
                >
                  {regions.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
                <label className="flex items-center gap-2 text-sm text-navy-300">
                  <input
                    type="checkbox"
                    checked={fiveStarOnly}
                    onChange={(e) => setFiveStarOnly(e.target.checked)}
                    className="rounded border-navy-600 bg-navy-800 text-gold-500 focus:ring-gold-500"
                  />
                  5-star only
                </label>
              </div>
            </div>

            {regionExperiences.length === 0 ? (
              <EmptyState
                title="No experiences in this region"
                description="Add experiences linked to trips in this region to build intelligence."
              />
            ) : (
              <div className="space-y-6">
                {(Object.keys(CATEGORY_LABELS) as ExperienceCategory[]).map(
                  (cat) => {
                    const items = grouped[cat];
                    if (!items?.length) return null;
                    return (
                      <div key={cat}>
                        <h3 className="mb-3 text-sm font-medium uppercase tracking-wider text-navy-400">
                          {CATEGORY_LABELS[cat]}
                        </h3>
                        <div className="space-y-2">
                          {items.map((exp) => {
                            const avg = getAverageRating(exp.id, ratings);
                            const trusted = isTrustedExperience(
                              exp.id,
                              ratings
                            );
                            return (
                              <Link
                                key={exp.id}
                                href={`/experiences?id=${exp.id}`}
                                className="flex items-center justify-between rounded-lg border border-navy-800 bg-navy-950/50 px-4 py-3 hover:border-navy-600 transition-colors group"
                              >
                                <div className="flex items-center gap-3">
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <span className="font-medium text-white group-hover:text-gold-400 transition-colors">
                                        {exp.name}
                                      </span>
                                      {exp.captainRecommended && (
                                        <Crown className="h-3.5 w-3.5 text-gold-500" />
                                      )}
                                      {trusted && (
                                        <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-medium text-emerald-400">
                                          TRUSTED
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-xs text-navy-400">
                                      {exp.location}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3">
                                  <StarRating value={avg} size="sm" />
                                  <ChevronRight className="h-4 w-4 text-navy-600" />
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            )}
          </div>

          {captainPicks.length > 0 && (
            <div className="rounded-xl border border-gold-500/20 bg-gold-500/5 p-6">
              <div className="mb-4 flex items-center gap-2">
                <Crown className="h-5 w-5 text-gold-500" />
                <h2 className="text-lg font-semibold text-white">
                  Captain&apos;s Recommendations
                </h2>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {captainPicks.map((exp) => (
                  <Link
                    key={exp.id}
                    href={`/experiences?id=${exp.id}`}
                    className="rounded-lg border border-gold-500/20 bg-navy-950/50 p-4 hover:border-gold-500/40 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-white">{exp.name}</span>
                      <CategoryBadge category={exp.category} />
                    </div>
                    <p className="mt-1 text-xs text-navy-400">{exp.location}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border border-navy-800 bg-navy-900/40 p-6">
            <div className="mb-4 flex items-center gap-2">
              <Shield className="h-5 w-5 text-gold-500" />
              <h2 className="text-lg font-semibold text-white">
                Top Rated Globally
              </h2>
            </div>
            {topRated.length === 0 ? (
              <EmptyState title="No rated experiences yet" />
            ) : (
              <div className="space-y-3">
                {topRated.map((exp) => (
                  <Link
                    key={exp.id}
                    href={`/experiences?id=${exp.id}`}
                    className="block rounded-lg border border-navy-800 p-3 hover:border-navy-600 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-white">
                        {exp.name}
                      </span>
                      <StarRating
                        value={getAverageRating(exp.id, ratings)}
                        size="sm"
                      />
                    </div>
                    <p className="mt-0.5 text-xs text-navy-400">
                      {getRegionName(exp.regionId)}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-navy-800 bg-navy-900/40 p-6">
            <h2 className="mb-4 text-lg font-semibold text-white">
              System Status
            </h2>
            <div className="space-y-2 text-sm">
              <StatusRow label="Relational links" ok />
              <StatusRow label="Rating engine" ok />
              <StatusRow label="Search index" ok />
              <StatusRow label="Document metadata" ok />
              <StatusRow label="Multi-user access" ok />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusRow({ label, ok }: { label: string; ok: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-navy-400">{label}</span>
      <span
        className={
          ok ? "text-emerald-400 text-xs font-medium" : "text-red-400 text-xs"
        }
      >
        {ok ? "● Active" : "○ Offline"}
      </span>
    </div>
  );
}
