"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Ship, Upload, FileText, Users, Calendar } from "lucide-react";
import { useApp } from "@/lib/store";
import type { TripType } from "@/lib/types";
import { PageHeader } from "@/components/Layout";
import { EmptyState } from "@/components/EmptyState";
import { DocumentIcon } from "@/components/DocumentIcon";
import {
  getTripYear,
  safeGetExperiencesForTrip,
} from "@/lib/utils";

export default function TripsPage() {
  const {
    trips,
    regions,
    experiences,
    ratings,
    documents,
    currentUser,
    addTrip,
    uploadFile,
    getRegionName,
  } = useApp();

  const [showForm, setShowForm] = useState(false);
  const [regionFilter, setRegionFilter] = useState("");
  const [yearFilter, setYearFilter] = useState("");
  const [form, setForm] = useState({
    name: "",
    regionId: regions[0]?.id ?? "",
    startDate: "",
    endDate: "",
    tripType: "charter" as TripType,
    guestCount: 6,
    notes: "",
  });

  const years = [...new Set(trips.map(getTripYear))].sort((a, b) => b - a);

  const filtered = trips
    .filter((t) => !regionFilter || t.regionId === regionFilter)
    .filter((t) => !yearFilter || getTripYear(t) === Number(yearFilter))
    .sort(
      (a, b) =>
        new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
    );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.startDate) return;
    addTrip({ ...form, photoUrls: [] });
    setForm({
      name: "",
      regionId: regions[0]?.id ?? "",
      startDate: "",
      endDate: "",
      tripType: "charter",
      guestCount: 6,
      notes: "",
    });
    setShowForm(false);
  };

  const canCreate = currentUser.role === "captain";

  return (
    <div>
      <PageHeader
        title="Trip Archive"
        subtitle="Every voyage archived with linked experiences, documents, and institutional memory."
        icon={Ship}
        action={
          canCreate ? (
            <button onClick={() => setShowForm(!showForm)} className="btn-primary">
              <Plus className="h-4 w-4" />
              New Trip
            </button>
          ) : undefined
        }
      />

      <div className="mb-6 flex flex-wrap gap-3">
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
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="card mb-8 p-6 space-y-4"
        >
          <h3 className="text-lg font-semibold text-white">Create Trip</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              className="input-field"
              placeholder="Trip name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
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
              required
            />
            <input
              type="date"
              className="input-field"
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            />
            <select
              className="input-field"
              value={form.tripType}
              onChange={(e) =>
                setForm({
                  ...form,
                  tripType: e.target.value as "charter" | "family",
                })
              }
            >
              <option value="charter">Charter</option>
              <option value="family">Family</option>
            </select>
            <input
              type="number"
              className="input-field"
              placeholder="Guest count"
              value={form.guestCount}
              onChange={(e) =>
                setForm({ ...form, guestCount: Number(e.target.value) })
              }
              min={1}
            />
          </div>
          <textarea
            className="input-field"
            rows={3}
            placeholder="Trip notes..."
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <div className="flex gap-3">
            <button type="submit" className="btn-primary">
              Save Trip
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

      {filtered.length === 0 ? (
        <EmptyState
          title="No trips found"
          description="Adjust filters or create a new trip."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((trip) => {
            const tripExps = safeGetExperiencesForTrip(experiences, trip.id);
            const tripDocs = documents.filter(
              (d) => d.parentType === "trip" && d.parentId === trip.id
            );
            return (
              <div key={trip.id} className="card p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-semibold text-white">
                        {trip.name}
                      </h3>
                      <span className="rounded-full bg-navy-800 px-2 py-0.5 text-xs text-navy-300 capitalize">
                        {trip.tripType}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-navy-400">
                      {getRegionName(trip.regionId)} · {getTripYear(trip)}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-navy-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {trip.startDate}
                      {trip.endDate && ` → ${trip.endDate}`}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" />
                      {trip.guestCount} guests
                    </span>
                  </div>
                </div>

                {trip.notes && (
                  <p className="mt-4 text-sm text-navy-300 leading-relaxed">
                    {trip.notes}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-4 border-t border-navy-800 pt-4">
                  <div>
                    <p className="mb-2 text-xs font-medium uppercase tracking-wider text-navy-500">
                      Linked Experiences ({tripExps.length})
                    </p>
                    {tripExps.length === 0 ? (
                      <p className="text-xs text-navy-500">No experiences linked</p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {tripExps.map((exp) => (
                          <Link
                            key={exp.id}
                            href={`/experiences?id=${exp.id}`}
                            className="rounded-lg border border-navy-700 px-2 py-1 text-xs text-navy-300 hover:border-gold-500/50 hover:text-gold-400 transition-colors"
                          >
                            {exp.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <p className="mb-2 text-xs font-medium uppercase tracking-wider text-navy-500">
                      Documents ({tripDocs.length})
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {tripDocs.map((doc) => (
                        <span
                          key={doc.id}
                          className="flex items-center gap-1 rounded-lg border border-navy-700 px-2 py-1 text-xs text-navy-300"
                        >
                          <DocumentIcon type={doc.type} className="h-3 w-3" />
                          {doc.name}
                        </span>
                      ))}
                      <label className="flex cursor-pointer items-center gap-1 rounded-lg border border-dashed border-navy-600 px-2 py-1 text-xs text-navy-400 hover:border-gold-500/50 hover:text-gold-400 transition-colors">
                        <Upload className="h-3 w-3" />
                        Upload
                        <input
                          type="file"
                          className="hidden"
                          accept=".pdf,.docx,.doc,.md,.markdown,.jpg,.jpeg,.png"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) uploadFile(file, "trip", trip.id);
                            e.target.value = "";
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
