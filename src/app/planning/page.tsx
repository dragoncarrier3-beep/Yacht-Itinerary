"use client";

import { useState } from "react";
import { Plus, Calendar, Sparkles, Crown } from "lucide-react";
import { useApp } from "@/lib/store";
import { PageHeader } from "@/components/Layout";
import { StarRating } from "@/components/StarRating";
import { CategoryBadge } from "@/components/CategoryBadge";
import { EmptyState } from "@/components/EmptyState";
import { filterExperiences, getAverageRating } from "@/lib/utils";

export default function PlanningPage() {
  const {
    planningBoard,
    regions,
    experiences,
    ratings,
    addPlanningItem,
    getRegionName,
    getUserName,
  } = useApp();

  const [showForm, setShowForm] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(
    planningBoard[0]?.id ?? null
  );
  const [form, setForm] = useState({
    title: "",
    regionId: regions[0]?.id ?? "",
    notes: "",
    suggestedStops: "",
    startDate: "",
    endDate: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title) return;
    addPlanningItem({
      title: form.title,
      regionId: form.regionId,
      notes: form.notes,
      suggestedStops: form.suggestedStops
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      startDate: form.startDate || undefined,
      endDate: form.endDate || undefined,
    });
    setForm({
      title: "",
      regionId: regions[0]?.id ?? "",
      notes: "",
      suggestedStops: "",
      startDate: "",
      endDate: "",
    });
    setShowForm(false);
  };

  return (
    <div>
      <PageHeader
        title="Trip Planning Board"
        subtitle="Shared workspace for future routes — auto-suggests top-rated past experiences by region."
        icon={Calendar}
        action={
          <button onClick={() => setShowForm(!showForm)} className="btn-primary">
            <Plus className="h-4 w-4" />
            New Plan
          </button>
        }
      />

      {showForm && (
        <form onSubmit={handleSubmit} className="card mb-8 p-6 space-y-4">
          <h3 className="text-lg font-semibold text-white">New Planning Idea</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              className="input-field"
              placeholder="Plan title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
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
            <input
              type="date"
              className="input-field"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            />
            <input
              type="date"
              className="input-field"
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            />
            <input
              className="input-field sm:col-span-2"
              placeholder="Suggested stops (comma-separated)"
              value={form.suggestedStops}
              onChange={(e) =>
                setForm({ ...form, suggestedStops: e.target.value })
              }
            />
          </div>
          <textarea
            className="input-field"
            rows={3}
            placeholder="Planning notes..."
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <div className="flex gap-3">
            <button type="submit" className="btn-primary">
              Add to Board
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

      {planningBoard.length === 0 ? (
        <EmptyState
          title="No planning ideas yet"
          description="Start brainstorming future trips — the system will suggest past 5-star experiences."
        />
      ) : (
        <div className="space-y-6">
          {planningBoard.map((plan) => {
            const isExpanded = expandedId === plan.id;
            const suggestions = filterExperiences(experiences, ratings, {
              regionId: plan.regionId,
              minRating: 4,
            }).slice(0, 5);

            return (
              <div key={plan.id} className="card overflow-hidden">
                <button
                  onClick={() =>
                    setExpandedId(isExpanded ? null : plan.id)
                  }
                  className="w-full p-6 text-left hover:bg-navy-900/30 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-xl font-semibold text-white">
                        {plan.title}
                      </h3>
                      <p className="mt-1 text-sm text-navy-400">
                        {getRegionName(plan.regionId)}
                        {plan.startDate &&
                          ` · ${plan.startDate}${plan.endDate ? ` → ${plan.endDate}` : ""}`}
                      </p>
                    </div>
                    <span className="text-xs text-navy-500">
                      by {getUserName(plan.createdBy)}
                    </span>
                  </div>
                  {plan.notes && (
                    <p className="mt-3 text-sm text-navy-300">{plan.notes}</p>
                  )}
                  {plan.suggestedStops.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {plan.suggestedStops.map((stop) => (
                        <span
                          key={stop}
                          className="rounded-full bg-navy-800 px-3 py-1 text-xs text-navy-300"
                        >
                          {stop}
                        </span>
                      ))}
                    </div>
                  )}
                </button>

                {isExpanded && (
                  <div className="border-t border-navy-800 bg-navy-950/50 p-6">
                    <div className="mb-4 flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-gold-500" />
                      <h4 className="font-semibold text-white">
                        Auto-Suggested Past Experiences
                      </h4>
                      <span className="text-xs text-navy-500">
                        Top-rated in {getRegionName(plan.regionId)}
                      </span>
                    </div>

                    {suggestions.length === 0 ? (
                      <EmptyState
                        title="No past experiences in this region yet"
                        description="Log experiences from future trips to build regional intelligence."
                        icon="alert"
                      />
                    ) : (
                      <div className="grid gap-3 sm:grid-cols-2">
                        {suggestions.map((exp) => (
                          <div
                            key={exp.id}
                            className="rounded-lg border border-navy-800 bg-navy-900/40 p-4"
                          >
                            <div className="flex items-start justify-between">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-medium text-white">
                                    {exp.name}
                                  </span>
                                  {exp.captainRecommended && (
                                    <Crown className="h-3.5 w-3.5 text-gold-500" />
                                  )}
                                </div>
                                <p className="text-xs text-navy-400 mt-0.5">
                                  {exp.location}
                                </p>
                              </div>
                              <StarRating
                                value={getAverageRating(exp.id, ratings)}
                                size="sm"
                              />
                            </div>
                            <div className="mt-2">
                              <CategoryBadge category={exp.category} />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
