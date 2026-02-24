# KIKI Health & Wellness

## Overview

KIKI is a mobile-first health and wellness tracking application. It allows users to log daily activities (food, exercise, water intake), track body measurements over time, explore recipes/exercises/diets, connect with health experts, and browse a wellness product store. The app is designed with a phone-like UI shell that renders within a max-width container to simulate a mobile experience on desktop.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side router)
- **State/Data Fetching**: TanStack React Query for server state management with a custom `apiRequest` helper for mutations
- **UI Components**: shadcn/ui component library (new-york style) built on Radix UI primitives
- **Styling**: Tailwind CSS v4 with CSS variables for theming. Custom green-themed color palette (`#6FCF97` primary). Font: DM Sans from Google Fonts
- **Build Tool**: Vite with React plugin, Tailwind CSS plugin, and custom Replit plugins
- **Layout**: Mobile-first design with a `MobileLayout` wrapper that provides a fixed header (KIKI branding + profile button) and bottom tab navigation (Home, Log, Explore, Experts, Store)

### Backend
- **Runtime**: Node.js with Express 5
- **Language**: TypeScript, executed via `tsx`
- **API Pattern**: RESTful JSON API under `/api/*` prefix
- **Key Endpoints**:
  - `GET/PATCH /api/user` - User profile management (hardcoded to user ID 1, no auth)
  - `GET/POST/DELETE /api/activities/:date` - Daily activity entries (food, exercise, water)
  - `GET/POST /api/measurements` - Body measurement tracking (weight, body fat)
  - `GET /api/summary/:date` - Daily summary with calorie calculations
- **Storage Layer**: `IStorage` interface implemented by `DatabaseStorage` class using Drizzle ORM directly against PostgreSQL

### Database
- **Database**: PostgreSQL (required, configured via `DATABASE_URL` environment variable)
- **ORM**: Drizzle ORM with `drizzle-zod` for schema validation
- **Schema** (in `shared/schema.ts`):
  - `users` - id, name, email, dailyCalorieGoal
  - `activity_entries` - id, userId, type (food/exercise/water), title, description, calories, time, date
  - `body_measurements` - id, userId, weight, bodyFat, date
- **Migrations**: Use `drizzle-kit push` (`npm run db:push`) to sync schema to database

### Shared Code
- The `shared/` directory contains the database schema and Zod validation schemas, shared between frontend and backend
- Path aliases: `@/*` → `client/src/*`, `@shared/*` → `shared/*`, `@assets` → `attached_assets/`

### Build & Development
- **Dev**: `npm run dev` starts the Express server with Vite middleware for HMR
- **Build**: `npm run build` runs a custom build script that builds the Vite client and bundles the server with esbuild
- **Production**: `npm start` serves the built assets from `dist/`
- **Database**: `npm run db:push` pushes schema changes to PostgreSQL

### Authentication
- There is no authentication system. The app is hardcoded to user ID 1. A default user is auto-created on first access.

## External Dependencies

- **PostgreSQL**: Required database, connected via `DATABASE_URL` environment variable. Uses `pg` (node-postgres) connection pool
- **Google Fonts**: DM Sans font loaded from `fonts.googleapis.com`
- **No other external APIs or third-party services** are currently integrated (Experts and Store pages are static/mock data)

## Recent Changes
- 2026-02-24: Converted from frontend-only prototype to full-stack app with PostgreSQL database
- 2026-02-24: Added Explore Category Hub with sub-pages (Recipes, Exercises, Diets) at /explore/*
- 2026-02-24: Home page now fetches real activities and daily summary from API
- 2026-02-24: Log page renders weight trend chart from real measurement data
- 2026-02-24: Users can add/delete timeline entries and log body measurements