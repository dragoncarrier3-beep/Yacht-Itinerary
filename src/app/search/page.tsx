"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search as SearchIcon, FileText, MapPin, Ship } from "lucide-react";
import { useApp } from "@/lib/store";
import { PageHeader } from "@/components/Layout";
import { StarRating } from "@/components/StarRating";
import { CategoryBadge } from "@/components/CategoryBadge";
import { DocumentIcon } from "@/components/DocumentIcon";
import { EmptyState } from "@/components/EmptyState";
import {
  filterExperiences,
  getAverageRating,
  getTripYear,
} from "@/lib/utils";
import type { ExperienceCategory } from "@/lib/types";
import { CATEGORY_LABELS } from "@/lib/types";

export default function SearchPage() {
  const {
    experiences,
    ratings,
    trips,
    documents,
    regions,
    getRegionName,
  } = useApp();

  const [keyword, setKeyword] = useState("");
  const [regionFilter, setRegionFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<ExperienceCategory | "">(
    ""
  );
  const [fiveStarOnly, setFiveStarOnly] = useState(false);
  const [yearFilter, setYearFilter] = useState("");
  const [searchTrips, setSearchTrips] = useState(true);
  const [searchDocs, setSearchDocs] = useState(true);

  const years = [...new Set(trips.map(getTripYear))].sort((a, b) => b - a);

  const filteredExperiences = useMemo(
    () =>
      filterExperiences(experiences, ratings, {
        regionId: regionFilter || undefined,
        category: categoryFilter || undefined,
        fiveStarOnly,
        keyword: keyword || undefined,
      }),
    [experiences, ratings, regionFilter, categoryFilter, fiveStarOnly, keyword]
  );

  const filteredTrips = useMemo(() => {
    if (!searchTrips) return [];
    let result = [...trips];
    if (regionFilter) result = result.filter((t) => t.regionId === regionFilter);
    if (yearFilter)
      result = result.filter((t) => getTripYear(t) === Number(yearFilter));
    if (keyword) {
      const kw = keyword.toLowerCase();
      result = result.filter(
        (t) =>
          t.name.toLowerCase().includes(kw) ||
          t.notes.toLowerCase().includes(kw)
      );
    }
    return result;
  }, [trips, regionFilter, yearFilter, keyword, searchTrips]);

  const filteredDocs = useMemo(() => {
    if (!searchDocs || !keyword) return [];
    const kw = keyword.toLowerCase();
    return documents.filter(
      (d) =>
        d.name.toLowerCase().includes(kw) ||
        (d.content?.toLowerCase().includes(kw) ?? false)
    );
  }, [documents, keyword, searchDocs]);

  const totalResults =
    filteredExperiences.length + filteredTrips.length + filteredDocs.length;

  return (
    <div>
      <PageHeader
        title="Search & Filter Engine"
        subtitle="Instant search across experiences, trips, and documents — filter by region, category, rating, and year."
        icon={SearchIcon}
      />

      <div className="card mb-8 p-6 space-y-4">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-navy-500" />
          <input
            className="input-field pl-10 text-base"
            placeholder="Search notes, names, locations, documents..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            autoFocus
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="input-field w-auto"
          >
            <option value="">All Regions</option>
            {regions.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as ExperienceCategory | "")
            }
            className="input-field w-auto"
          >
            <option value="">All Categories</option>
            {(Object.keys(CATEGORY_LABELS) as ExperienceCategory[]).map(
              (c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </option>
              )
            )}
          </select>
          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="input-field w-auto"
          >
            <option value="">All Years</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-sm text-navy-300">
            <input
              type="checkbox"
              checked={fiveStarOnly}
              onChange={(e) => setFiveStarOnly(e.target.checked)}
              className="rounded border-navy-600 bg-navy-800 text-gold-500"
            />
            5-star only
          </label>
          <label className="flex items-center gap-2 text-sm text-navy-300">
            <input
              type="checkbox"
              checked={searchTrips}
              onChange={(e) => setSearchTrips(e.target.checked)}
              className="rounded border-navy-600 bg-navy-800 text-gold-500"
            />
            Trips
          </label>
          <label className="flex items-center gap-2 text-sm text-navy-300">
            <input
              type="checkbox"
              checked={searchDocs}
              onChange={(e) => setSearchDocs(e.target.checked)}
              className="rounded border-navy-600 bg-navy-800 text-gold-500"
            />
            Documents
          </label>
        </div>
      </div>

      <p className="mb-6 text-sm text-navy-400">
        {totalResults} result{totalResults !== 1 ? "s" : ""} found
      </p>

      {totalResults === 0 ? (
        <EmptyState
          title="No results"
          description="Try adjusting your search terms or filters."
        />
      ) : (
        <div className="space-y-8">
          {filteredExperiences.length > 0 && (
            <section>
              <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
                <MapPin className="h-5 w-5 text-gold-500" />
                Experiences ({filteredExperiences.length})
              </h2>
              <div className="space-y-2">
                {filteredExperiences.map((exp) => (
                  <Link
                    key={exp.id}
                    href={`/experiences?id=${exp.id}`}
                    className="flex items-center justify-between rounded-lg border border-navy-800 bg-navy-900/40 px-4 py-3 hover:border-navy-600 transition-colors"
                  >
                    <div>
                      <span className="font-medium text-white">{exp.name}</span>
                      <p className="text-xs text-navy-400">
                        {exp.location} · {getRegionName(exp.regionId)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <CategoryBadge category={exp.category} />
                      <StarRating
                        value={getAverageRating(exp.id, ratings)}
                        size="sm"
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {filteredTrips.length > 0 && (
            <section>
              <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
                <Ship className="h-5 w-5 text-gold-500" />
                Trips ({filteredTrips.length})
              </h2>
              <div className="space-y-2">
                {filteredTrips.map((trip) => (
                  <Link
                    key={trip.id}
                    href="/trips"
                    className="block rounded-lg border border-navy-800 bg-navy-900/40 px-4 py-3 hover:border-navy-600 transition-colors"
                  >
                    <span className="font-medium text-white">{trip.name}</span>
                    <p className="text-xs text-navy-400">
                      {getRegionName(trip.regionId)} · {getTripYear(trip)} ·{" "}
                      {trip.tripType}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {filteredDocs.length > 0 && (
            <section>
              <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
                <FileText className="h-5 w-5 text-gold-500" />
                Documents ({filteredDocs.length})
              </h2>
              <div className="space-y-2">
                {filteredDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="rounded-lg border border-navy-800 bg-navy-900/40 px-4 py-3"
                  >
                    <div className="flex items-center gap-2">
                      <DocumentIcon type={doc.type} />
                      <span className="font-medium text-white">{doc.name}</span>
                      <span className="text-xs text-navy-500">
                        → {doc.parentType}: {doc.parentId}
                      </span>
                    </div>
                    {doc.content && (
                      <p className="mt-1 text-xs text-navy-400 line-clamp-2">
                        {doc.content}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
