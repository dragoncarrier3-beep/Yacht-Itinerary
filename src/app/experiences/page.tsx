"use client";

import { useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, MapPin, Crown, Upload, Link2 } from "lucide-react";
import { useApp } from "@/lib/store";
import { PageHeader } from "@/components/Layout";
import { CategoryBadge } from "@/components/CategoryBadge";
import { StarRating } from "@/components/StarRating";
import { EmptyState } from "@/components/EmptyState";
import { DocumentIcon } from "@/components/DocumentIcon";
import {
  filterExperiences,
  getAverageRating,
  isTrustedExperience,
  safeGetTrip,
} from "@/lib/utils";
import { CATEGORY_LABELS, type ExperienceCategory } from "@/lib/types";

function ExperiencesContent() {
  const searchParams = useSearchParams();
  const highlightId = searchParams.get("id");

  const {
    experiences,
    ratings,
    trips,
    regions,
    documents,
    currentUser,
    addExperience,
    addRating,
    uploadFile,
    getRegionName,
    getUserName,
  } = useApp();

  const [showForm, setShowForm] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(highlightId);
  const [regionFilter, setRegionFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<ExperienceCategory | "">(
    ""
  );
  const [fiveStarOnly, setFiveStarOnly] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [ratingNotes, setRatingNotes] = useState("");

  const [form, setForm] = useState({
    name: "",
    location: "",
    regionId: regions[0]?.id ?? "",
    category: "restaurants" as ExperienceCategory,
    notes: "",
    tripIds: [trips[0]?.id ?? ""],
    captainRecommended: false,
  });

  const filtered = useMemo(
    () =>
      filterExperiences(experiences, ratings, {
        regionId: regionFilter || undefined,
        category: categoryFilter || undefined,
        fiveStarOnly,
        keyword: keyword || undefined,
      }),
    [experiences, ratings, regionFilter, categoryFilter, fiveStarOnly, keyword]
  );

  const selected = experiences.find((e) => e.id === selectedId) ?? null;
  const selectedRatings = selected
    ? ratings.filter((r) => r.experienceId === selected.id)
    : [];
  const myRating = selectedRatings.find(
    (r) => r.userId === currentUser.id
  );
  const selectedDocs = selected
    ? documents.filter(
        (d) => d.parentType === "experience" && d.parentId === selected.id
      )
    : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.tripIds.length) return;
    addExperience({ ...form, photoUrls: [] });
    setShowForm(false);
    setForm({
      name: "",
      location: "",
      regionId: regions[0]?.id ?? "",
      category: "restaurants",
      notes: "",
      tripIds: [trips[0]?.id ?? ""],
      captainRecommended: false,
    });
  };

  return (
    <div>
      <PageHeader
        title="Experience Repository"
        subtitle="Reusable intelligence assets — every experience linked to trips, rated, and searchable."
        icon={MapPin}
        action={
          <button onClick={() => setShowForm(!showForm)} className="btn-primary">
            <Plus className="h-4 w-4" />
            Log Experience
          </button>
        }
      />

      <div className="mb-6 flex flex-wrap gap-3">
        <input
          className="input-field w-auto min-w-[200px]"
          placeholder="Keyword search..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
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
          {(Object.keys(CATEGORY_LABELS) as ExperienceCategory[]).map((c) => (
            <option key={c} value={c}>
              {CATEGORY_LABELS[c]}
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
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card mb-8 p-6 space-y-4">
          <h3 className="text-lg font-semibold text-white">Log Experience</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              className="input-field"
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <input
              className="input-field"
              placeholder="Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
            <select
              className="input-field"
              value={form.regionId}
              onChange={(e) => setForm({ ...form, regionId: e.target.value })}
            >
              {regions.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
            <select
              className="input-field"
              value={form.category}
              onChange={(e) =>
                setForm({
                  ...form,
                  category: e.target.value as ExperienceCategory,
                })
              }
            >
              {(Object.keys(CATEGORY_LABELS) as ExperienceCategory[]).map(
                (c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABELS[c]}
                  </option>
                )
              )}
            </select>
            <select
              className="input-field sm:col-span-2"
              value={form.tripIds[0]}
              onChange={(e) => setForm({ ...form, tripIds: [e.target.value] })}
              required
            >
              <option value="">Link to trip (required)</option>
              {trips.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <textarea
            className="input-field"
            rows={3}
            placeholder="Notes..."
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          {currentUser.role === "captain" && (
            <label className="flex items-center gap-2 text-sm text-navy-300">
              <input
                type="checkbox"
                checked={form.captainRecommended}
                onChange={(e) =>
                  setForm({ ...form, captainRecommended: e.target.checked })
                }
                className="rounded border-navy-600 bg-navy-800 text-gold-500"
              />
              <Crown className="h-3.5 w-3.5 text-gold-500" />
              Captain&apos;s recommendation
            </label>
          )}
          <div className="flex gap-3">
            <button type="submit" className="btn-primary">
              Save Experience
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-2">
          {filtered.length === 0 ? (
            <EmptyState title="No experiences match filters" />
          ) : (
            filtered.map((exp) => {
              const avg = getAverageRating(exp.id, ratings);
              const trusted = isTrustedExperience(exp.id, ratings);
              const isSelected = selectedId === exp.id;
              return (
                <button
                  key={exp.id}
                  onClick={() => setSelectedId(exp.id)}
                  className={`w-full text-left rounded-lg border p-4 transition-colors ${
                    isSelected
                      ? "border-gold-500/50 bg-gold-500/5"
                      : "border-navy-800 bg-navy-900/40 hover:border-navy-600"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-white">{exp.name}</span>
                        {exp.captainRecommended && (
                          <Crown className="h-3.5 w-3.5 text-gold-500" />
                        )}
                        {trusted && (
                          <span className="text-[10px] font-medium text-emerald-400">
                            TRUSTED
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-navy-400 mt-0.5">
                        {exp.location} · {getRegionName(exp.regionId)}
                      </p>
                    </div>
                    <StarRating value={avg} size="sm" />
                  </div>
                  <div className="mt-2">
                    <CategoryBadge category={exp.category} />
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="lg:col-span-3">
          {selected ? (
            <div className="card p-6 space-y-6">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-semibold text-white">
                    {selected.name}
                  </h2>
                  {selected.captainRecommended && (
                    <Crown className="h-5 w-5 text-gold-500" />
                  )}
                </div>
                <p className="text-navy-400">{selected.location}</p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <CategoryBadge category={selected.category} size="md" />
                  <StarRating
                    value={getAverageRating(selected.id, ratings)}
                    showLabel
                  />
                </div>
              </div>

              {selected.notes && (
                <div>
                  <h3 className="mb-2 text-sm font-medium uppercase tracking-wider text-navy-500">
                    Intelligence Notes
                  </h3>
                  <p className="text-sm text-navy-300 leading-relaxed whitespace-pre-wrap">
                    {selected.notes}
                  </p>
                </div>
              )}

              <div>
                <h3 className="mb-2 text-sm font-medium uppercase tracking-wider text-navy-500">
                  <Link2 className="inline h-3.5 w-3.5 mr-1" />
                  Linked Trips
                </h3>
                <div className="flex flex-wrap gap-2">
                  {selected.tripIds.map((tid) => {
                    const trip = safeGetTrip(trips, tid);
                    return (
                      <span
                        key={tid}
                        className="rounded-lg border border-navy-700 px-3 py-1 text-sm text-navy-300"
                      >
                        {trip?.name ?? "Unknown trip"}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="mb-3 text-sm font-medium uppercase tracking-wider text-navy-500">
                  Your Rating
                </h3>
                <StarRating
                  value={myRating?.stars ?? null}
                  interactive
                  showLabel
                  onChange={(stars) => {
                    addRating({
                      experienceId: selected.id,
                      stars,
                      notes: ratingNotes,
                    });
                  }}
                />
                <textarea
                  className="input-field mt-3"
                  rows={2}
                  placeholder="Rating notes (optional)..."
                  value={myRating?.notes ?? ratingNotes}
                  onChange={(e) => setRatingNotes(e.target.value)}
                  onBlur={() => {
                    if (myRating) {
                      addRating({
                        experienceId: selected.id,
                        stars: myRating.stars,
                        notes: ratingNotes || myRating.notes,
                      });
                    }
                  }}
                />
              </div>

              {selectedRatings.length > 0 && (
                <div>
                  <h3 className="mb-3 text-sm font-medium uppercase tracking-wider text-navy-500">
                    All Ratings ({selectedRatings.length})
                  </h3>
                  <div className="space-y-2">
                    {selectedRatings.map((r) => (
                      <div
                        key={r.id}
                        className="rounded-lg border border-navy-800 p-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-navy-300">
                            {getUserName(r.userId)}
                          </span>
                          <StarRating value={r.stars} size="sm" />
                        </div>
                        {r.notes && (
                          <p className="mt-1 text-xs text-navy-400">{r.notes}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h3 className="mb-3 text-sm font-medium uppercase tracking-wider text-navy-500">
                  Documents
                </h3>
                <div className="flex flex-wrap gap-2">
                  {selectedDocs.map((doc) => (
                    <div
                      key={doc.id}
                      className="rounded-lg border border-navy-700 px-3 py-2"
                    >
                      <div className="flex items-center gap-2 text-sm text-navy-300">
                        <DocumentIcon type={doc.type} />
                        {doc.name}
                      </div>
                      {doc.content && (
                        <pre className="mt-2 max-h-32 overflow-auto text-xs text-navy-400 whitespace-pre-wrap">
                          {doc.content}
                        </pre>
                      )}
                    </div>
                  ))}
                  <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-navy-600 px-3 py-2 text-sm text-navy-400 hover:border-gold-500/50 transition-colors">
                    <Upload className="h-4 w-4" />
                    Upload
                    <input
                      type="file"
                      className="hidden"
                      accept=".pdf,.docx,.doc,.md,.markdown,.jpg,.jpeg,.png"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file)
                          uploadFile(file, "experience", selected.id);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>
          ) : (
            <EmptyState
              title="Select an experience"
              description="Choose from the list to view details, ratings, and documents."
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default function ExperiencesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-20 text-navy-400">
          Loading experiences...
        </div>
      }
    >
      <ExperiencesContent />
    </Suspense>
  );
}
