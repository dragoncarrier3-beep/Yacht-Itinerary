import type {
  AppState,
  Experience,
  ExperienceCategory,
  Rating,
  Trip,
} from "./types";

const STORAGE_KEY = "asani-intelligence-state";

export function loadState(fallback: AppState): AppState {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as AppState;
    return validateState(parsed, fallback);
  } catch {
    return fallback;
  }
}

export function saveState(state: AppState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Silently fail — demo must never crash
  }
}

function validateState(parsed: AppState, fallback: AppState): AppState {
  if (!parsed.users?.length) return fallback;
  return {
    users: parsed.users ?? fallback.users,
    trips: parsed.trips ?? fallback.trips,
    experiences: parsed.experiences ?? fallback.experiences,
    ratings: parsed.ratings ?? fallback.ratings,
    documents: parsed.documents ?? fallback.documents,
    planningBoard: parsed.planningBoard ?? fallback.planningBoard,
    regions: parsed.regions ?? fallback.regions,
    currentUserId: parsed.currentUserId ?? fallback.currentUserId,
  };
}

export function getAverageRating(
  experienceId: string,
  ratings: Rating[]
): number | null {
  const expRatings = ratings.filter((r) => r.experienceId === experienceId);
  if (expRatings.length === 0) return null;
  const sum = expRatings.reduce((acc, r) => acc + r.stars, 0);
  return Math.round((sum / expRatings.length) * 10) / 10;
}

export function getTripYear(trip: Trip): number {
  return new Date(trip.startDate).getFullYear();
}

export function safeGetTrip(trips: Trip[], tripId: string): Trip | null {
  return trips.find((t) => t.id === tripId) ?? null;
}

export function safeGetExperiencesForTrip(
  experiences: Experience[],
  tripId: string
): Experience[] {
  return experiences.filter((e) => e.tripIds?.includes(tripId));
}

export function filterExperiences(
  experiences: Experience[],
  ratings: Rating[],
  filters: {
    regionId?: string;
    category?: ExperienceCategory;
    minRating?: number;
    keyword?: string;
    fiveStarOnly?: boolean;
  }
): Experience[] {
  let result = [...experiences];

  if (filters.regionId) {
    result = result.filter((e) => e.regionId === filters.regionId);
  }

  if (filters.category) {
    result = result.filter((e) => e.category === filters.category);
  }

  if (filters.keyword) {
    const kw = filters.keyword.toLowerCase();
    result = result.filter(
      (e) =>
        e.name.toLowerCase().includes(kw) ||
        e.location.toLowerCase().includes(kw) ||
        e.notes.toLowerCase().includes(kw)
    );
  }

  if (filters.fiveStarOnly || filters.minRating) {
    const threshold = filters.fiveStarOnly ? 5 : (filters.minRating ?? 0);
    result = result.filter((e) => {
      const avg = getAverageRating(e.id, ratings);
      return avg !== null && avg >= threshold;
    });
  }

  return result.sort((a, b) => {
    const avgA = getAverageRating(a.id, ratings) ?? 0;
    const avgB = getAverageRating(b.id, ratings) ?? 0;
    if (avgB !== avgA) return avgB - avgA;
    if (a.captainRecommended !== b.captainRecommended) {
      return a.captainRecommended ? -1 : 1;
    }
    return a.name.localeCompare(b.name);
  });
}

export function groupByCategory(
  experiences: Experience[]
): Record<ExperienceCategory, Experience[]> {
  const groups: Record<string, Experience[]> = {};
  for (const exp of experiences) {
    if (!groups[exp.category]) groups[exp.category] = [];
    groups[exp.category].push(exp);
  }
  return groups as Record<ExperienceCategory, Experience[]>;
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function detectDocumentType(filename: string): import("./types").DocumentType {
  const ext = filename.split(".").pop()?.toLowerCase();
  if (ext === "pdf") return "pdf";
  if (ext === "docx" || ext === "doc") return "docx";
  if (ext === "md" || ext === "markdown") return "markdown";
  if (["jpg", "jpeg", "png", "gif", "webp"].includes(ext ?? "")) return "image";
  return "note";
}

export function isTrustedExperience(
  experienceId: string,
  ratings: Rating[]
): boolean {
  const expRatings = ratings.filter((r) => r.experienceId === experienceId);
  if (expRatings.length < 2) return false;
  const avg = getAverageRating(experienceId, ratings);
  return avg !== null && avg >= 4.5;
}
