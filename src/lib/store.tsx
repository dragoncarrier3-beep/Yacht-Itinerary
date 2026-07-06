"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { SEED_DATA } from "@/lib/seed-data";
import type {
  AppState,
  Document,
  Experience,
  ExperienceCategory,
  PlanningItem,
  Rating,
  Trip,
  TripType,
} from "@/lib/types";
import {
  detectDocumentType,
  generateId,
  loadState,
  saveState,
} from "@/lib/utils";

interface AppContextValue extends AppState {
  currentUser: AppState["users"][0];
  setCurrentUser: (userId: string) => void;
  addTrip: (trip: Omit<Trip, "id" | "createdAt" | "createdBy">) => void;
  addExperience: (
    exp: Omit<Experience, "id" | "createdAt" | "createdBy">
  ) => void;
  addRating: (rating: Omit<Rating, "id" | "createdAt" | "userId">) => void;
  addDocument: (
    doc: Omit<Document, "id" | "uploadedAt" | "uploadedBy">
  ) => void;
  addPlanningItem: (
    item: Omit<PlanningItem, "id" | "createdAt" | "createdBy">
  ) => void;
  uploadFile: (
    file: File,
    parentType: "trip" | "experience",
    parentId: string
  ) => Promise<void>;
  resetToSeed: () => void;
  getRegionName: (regionId: string) => string;
  getUserName: (userId: string) => string;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(SEED_DATA);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(loadState(SEED_DATA));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveState(state);
  }, [state, hydrated]);

  const currentUser = useMemo(
    () =>
      state.users.find((u) => u.id === state.currentUserId) ?? state.users[0],
    [state.users, state.currentUserId]
  );

  const setCurrentUser = useCallback((userId: string) => {
    setState((s) => ({ ...s, currentUserId: userId }));
  }, []);

  const getRegionName = useCallback(
    (regionId: string) =>
      state.regions.find((r) => r.id === regionId)?.name ?? "Unknown Region",
    [state.regions]
  );

  const getUserName = useCallback(
    (userId: string) =>
      state.users.find((u) => u.id === userId)?.name ?? "Unknown",
    [state.users]
  );

  const addTrip = useCallback(
    (trip: Omit<Trip, "id" | "createdAt" | "createdBy">) => {
      const newTrip: Trip = {
        ...trip,
        id: generateId("trip"),
        createdBy: state.currentUserId,
        createdAt: new Date().toISOString(),
      };
      setState((s) => ({ ...s, trips: [...s.trips, newTrip] }));
    },
    [state.currentUserId]
  );

  const addExperience = useCallback(
    (exp: Omit<Experience, "id" | "createdAt" | "createdBy">) => {
      const newExp: Experience = {
        ...exp,
        id: generateId("exp"),
        createdBy: state.currentUserId,
        createdAt: new Date().toISOString(),
      };
      setState((s) => ({ ...s, experiences: [...s.experiences, newExp] }));
    },
    [state.currentUserId]
  );

  const addRating = useCallback(
    (rating: Omit<Rating, "id" | "createdAt" | "userId">) => {
      const existing = state.ratings.find(
        (r) =>
          r.experienceId === rating.experienceId &&
          r.userId === state.currentUserId
      );
      if (existing) {
        setState((s) => ({
          ...s,
          ratings: s.ratings.map((r) =>
            r.id === existing.id
              ? { ...r, stars: rating.stars, notes: rating.notes }
              : r
          ),
        }));
      } else {
        const newRating: Rating = {
          ...rating,
          id: generateId("rating"),
          userId: state.currentUserId,
          createdAt: new Date().toISOString(),
        };
        setState((s) => ({ ...s, ratings: [...s.ratings, newRating] }));
      }
    },
    [state.currentUserId, state.ratings]
  );

  const addDocument = useCallback(
    (doc: Omit<Document, "id" | "uploadedAt" | "uploadedBy">) => {
      const newDoc: Document = {
        ...doc,
        id: generateId("doc"),
        uploadedBy: state.currentUserId,
        uploadedAt: new Date().toISOString(),
      };
      setState((s) => ({ ...s, documents: [...s.documents, newDoc] }));
    },
    [state.currentUserId]
  );

  const addPlanningItem = useCallback(
    (item: Omit<PlanningItem, "id" | "createdAt" | "createdBy">) => {
      const newItem: PlanningItem = {
        ...item,
        id: generateId("plan"),
        createdBy: state.currentUserId,
        createdAt: new Date().toISOString(),
      };
      setState((s) => ({
        ...s,
        planningBoard: [...s.planningBoard, newItem],
      }));
    },
    [state.currentUserId]
  );

  const uploadFile = useCallback(
    async (
      file: File,
      parentType: "trip" | "experience",
      parentId: string
    ) => {
      const type = detectDocumentType(file.name);
      let content: string | undefined;
      let fileUrl: string | undefined;

      try {
        if (type === "markdown" || type === "note") {
          content = await file.text();
        } else if (type === "image") {
          fileUrl = URL.createObjectURL(file);
        } else {
          content = `[Uploaded file: ${file.name} — ${(file.size / 1024).toFixed(1)} KB]`;
        }
      } catch {
        content = `[File upload recorded: ${file.name}]`;
      }

      addDocument({
        name: file.name,
        type,
        parentType,
        parentId,
        content,
        fileUrl,
      });
    },
    [addDocument]
  );

  const resetToSeed = useCallback(() => {
    setState(SEED_DATA);
    saveState(SEED_DATA);
  }, []);

  const value: AppContextValue = {
    ...state,
    currentUser,
    setCurrentUser,
    addTrip,
    addExperience,
    addRating,
    addDocument,
    addPlanningItem,
    uploadFile,
    resetToSeed,
    getRegionName,
    getUserName,
  };

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-navy-950">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-gold-500 border-t-transparent" />
          <p className="text-navy-300">Loading intelligence system...</p>
        </div>
      </div>
    );
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

export type { TripType, ExperienceCategory };
