# ASANI Intelligence — Private Trip Memory & Destination Intelligence System

A production-grade **mobile-first** MVP demo for a private yacht intelligence platform. Built to demonstrate the full spec for client review — optimized for phone use (like Glide).

## What This Is

**Not a travel notes app.** This is a private knowledge + experience database that:

- Archives every trip with linked experiences
- Surfaces destination intelligence by region, rating, and category
- Supports multi-user roles (Captain, Crew)
- Attaches PDF/Word/Markdown/images to trips and experiences
- Auto-suggests top-rated past experiences on the planning board

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — best viewed on mobile or narrow browser window.

**Add to Home Screen:** On iPhone/Android, use browser menu → "Add to Home Screen" for full-screen app experience (PWA).

## Deploy to Netlify

### Option A — Drag & drop (fastest, no Git)

1. Run `npm run build`
2. Go to [app.netlify.com/drop](https://app.netlify.com/drop)
3. Drag the `out` folder onto the page

### Option B — Git deploy (recommended)

1. Push this repo to GitHub
2. [app.netlify.com](https://app.netlify.com) → **Add new site** → **Import from Git**
3. Netlify auto-reads `netlify.toml` (build: `npm run build`, publish: `out`)
4. Click **Deploy site**

No environment variables needed.

## Demo Walkthrough (for client presentation)

### 1. Switch Users (sidebar bottom)
- **Captain** — can create trips, mark captain's recommendations
- **Lance / Devin (Crew)** — full add/rate/upload/search access

### 2. Destination Intelligence (`/`)
- Select a region (Mediterranean, Caribbean, Amalfi, etc.)
- Experiences grouped by category, sorted by rating
- Toggle "5-star only" filter
- Captain's Recommendations highlighted with crown icon
- "TRUSTED" badge on experiences with 4.5+ avg from multiple ratings

### 3. Trip Archive (`/trips`)
- 3 seeded trips with full metadata
- Filter by region and year
- Linked experiences and documents per trip
- Upload PDF/Word/Markdown/images (Captain can create new trips)

### 4. Experience Repository (`/experiences`)
- All 6 seeded experiences with ratings
- Click to view detail panel: notes, linked trips, ratings, documents
- Rate any experience (interactive 5-star system)
- Log new experiences (must link to a trip)

### 5. Planning Board (`/planning`)
- Greece Summer Route 2025
- Croatia Hidden Anchorages Plan
- Expand any plan → auto-suggested top-rated experiences from that region

### 6. Search (`/search`)
- Keyword search across notes, names, documents
- Filter by region, category, year, 5-star only
- Toggle trip and document search scopes

### 7. Reset Demo
- Sidebar → "Reset Demo Data" restores full seed dataset

## Seed Data Included

| Entity | Items |
|--------|-------|
| Trips | Mediterranean Charter 2023, Caribbean Family Trip 2024, Amalfi Coast 2022 |
| Experiences | La Guérite, Porto Cervo Marina, St Barts Beach Club, Positano Anchorage + 2 more |
| Documents | PDF itineraries per trip, markdown notes, image attachment |
| Planning | Greece Summer Route 2025, Croatia Hidden Anchorages Plan |
| Ratings | 11 ratings across experiences from Captain, Lance, Devin |

## Architecture (Glide-equivalent data model)

```
users ──────────────┐
                    ├── ratings ── experiences ── trips
regions ────────────┤         ╲              ╱
                    │          documents
planning_board ─────┘
```

## Tech Stack

- **Next.js 15** + TypeScript + Tailwind CSS
- **localStorage** persistence (demo — production would use Glide Tables + Google Sheets/Airtable backend)
- Zero external API dependencies

## Glide Migration Notes

This demo maps 1:1 to Glide's recommended architecture:

| Demo Table | Glide Table | Relations |
|------------|-------------|-----------|
| users | Users | Role column (Captain/Crew) |
| trips | Trips | → Regions |
| experiences | Experiences | → Trips (multi), → Regions |
| ratings | Ratings | → Experiences, → Users |
| documents | Documents | → Trips or Experiences |
| planning_board | Planning | → Regions |
| regions | Regions | Lookup table |

Key Glide features to implement:
- **Row Owners** or **User-specific data** for private access
- **Relations** for trip ↔ experience linking
- **Computed columns** for average rating
- **Inline List** with filters for destination intelligence
- **File Picker** for document uploads
- **Import CSV** for seed data migration

## Proposal Talking Points

1. **Seed data import**: CSV normalization pipeline for mixed-format captain notes → structured experiences with trip links
2. **Multi-role**: Captain vs Crew visibility rules via Glide roles
3. **Document system**: Native Glide file uploads with metadata relations
4. **Intelligence layer**: Filtered inline lists + computed avg ratings + captain recommendation flag
5. **Timeline**: 4–6 weeks to v1 with milestone-based delivery
