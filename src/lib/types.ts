export type UserRole = "captain" | "crew";

export interface User {
  id: string;
  name: string;
  role: UserRole;
  email: string;
}

export type TripType = "charter" | "family";

export interface Trip {
  id: string;
  name: string;
  regionId: string;
  startDate: string;
  endDate: string;
  tripType: TripType;
  guestCount: number;
  notes: string;
  photoUrls: string[];
  createdBy: string;
  createdAt: string;
}

export type ExperienceCategory =
  | "restaurants"
  | "anchorages"
  | "activities"
  | "ports_marinas"
  | "provisioning"
  | "day_trips";

export interface Experience {
  id: string;
  name: string;
  location: string;
  regionId: string;
  category: ExperienceCategory;
  notes: string;
  photoUrls: string[];
  tripIds: string[];
  captainRecommended: boolean;
  createdBy: string;
  createdAt: string;
}

export interface Rating {
  id: string;
  experienceId: string;
  userId: string;
  stars: 1 | 2 | 3 | 4 | 5;
  notes: string;
  createdAt: string;
}

export type DocumentType = "pdf" | "docx" | "markdown" | "image" | "note";

export interface Document {
  id: string;
  name: string;
  type: DocumentType;
  parentType: "trip" | "experience";
  parentId: string;
  content?: string;
  fileUrl?: string;
  uploadedBy: string;
  uploadedAt: string;
}

export interface PlanningItem {
  id: string;
  title: string;
  regionId: string;
  notes: string;
  suggestedStops: string[];
  startDate?: string;
  endDate?: string;
  createdBy: string;
  createdAt: string;
}

export interface Region {
  id: string;
  name: string;
  description: string;
}

export interface AppState {
  users: User[];
  trips: Trip[];
  experiences: Experience[];
  ratings: Rating[];
  documents: Document[];
  planningBoard: PlanningItem[];
  regions: Region[];
  currentUserId: string;
}

export const CATEGORY_LABELS: Record<ExperienceCategory, string> = {
  restaurants: "Restaurants",
  anchorages: "Anchorages",
  activities: "Activities",
  ports_marinas: "Ports & Marinas",
  provisioning: "Provisioning Contacts",
  day_trips: "Day Trips",
};

export const RATING_LABELS: Record<number, string> = {
  5: "Exceptional — must return",
  4: "Excellent — highly recommended",
  3: "Good — solid option",
  2: "Average — okay",
  1: "Skip — avoid next time",
};

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  pdf: "PDF",
  docx: "Word",
  markdown: "Markdown",
  image: "Image",
  note: "Note",
};
