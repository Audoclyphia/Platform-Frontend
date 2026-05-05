# Audoclyphia Frontend – Comprehensive PRD & System Design

## Version 1.0  
**Date:** May 2026  
**Status:** Blueprint (aligned with Backend API v1.0.0 but not sure about the chatbot API yet)

---

## Table of Contents

1. [Introduction](#1-introduction)  
   - 1.1 Product Vision  
   - 1.2 Document Scope  
   - 1.3 Key Business Objectives  
2. [User Personas & Roles](#2-user-personas--roles)  
3. [Functional Requirements](#3-functional-requirements)  
   - 3.1 Authentication & Account Management  
   - 3.2 Onboarding & GitHub App Integration  
   - 3.3 Projects  
   - 3.4 Repositories  
   - 3.5 Documentation  
   - 3.6 Project Members  
   - 3.7 Chatbot (Phase 2 placeholder)  
   - 3.8 Public Documentation  
   - 3.9 Universal Search  
4. [Detailed Page Specifications](#4-detailed-page-specifications)  
   - 4.1 Landing Page `/`  
   - 4.2 Authentication Pages `/login`, `/signup`  
   - 4.3 Dashboard Shell  
   - 4.4 Project List `/projects`  
   - 4.5 Project Create `/projects/new`  
   - 4.6 Project Overview `/projects/[projectId]`  
   - 4.7 Repositories `/projects/[projectId]/repositories`  
   - 4.8 Repository Configuration  
   - 4.9 Documents List `/projects/[projectId]/documents`  
   - 4.10 Document Viewer `/projects/[projectId]/documents/[docId]`  
   - 4.11 Project Members `/projects/[projectId]/members`  
   - 4.12 Project Settings `/projects/[projectId]/settings`  
   - 4.13 User Settings `/settings`  
   - 4.14 Chatbot `/projects/[projectId]/chatbot` (Phase 2)  
   - 4.15 Public Docs `/docs/[projectSlug]/...` (Phase 2)  
5. [Technology Stack](#5-technology-stack)  
6. [System Architecture](#6-system-architecture)  
   - 6.1 Project Structure  
   - 6.2 Component Tree  
   - 6.3 Routing & Navigation  
   - 6.4 Server vs Client Components  
7. [Design System](#7-design-system)  
8. [API Integration](#8-api-integration)  
   - 8.1 API Proxy & Security  
   - 8.2 TanStack Query Hooks  
   - 8.3 Real‑time Updates (SSE)  
   - 8.4 Error & Rate‑Limit Handling  
9. [State Management](#9-state-management)  
10. [Accessibility & Internationalization](#10-accessibility--internationalization)  
11. [Performance Optimizations](#11-performance-optimizations)  
12. [Testing Strategy](#12-testing-strategy)  
13. [Implementation Roadmap](#13-implementation-roadmap)  
14. [Appendix: Database‑to‑Frontend Mapping](#14-appendix-database-to-frontend-mapping)

---

## 1. Introduction

### 1.1 Product Vision
Audoclyphia is an AI‑powered platform that automates cross‑repository software documentation. Users connect their GitHub repositories, the platform’s multi‑agent system ingests codebases, builds a cross‑repository knowledge graph, and generates structured, human‑readable documentation. A contextual chatbot assistant enables natural‑language exploration of the entire documentation corpus.

The frontend is the sole user interface for:
- Signing up / logging in via email or OAuth (Google, GitHub)
- Installing the Audoclyphia GitHub App to grant repository access
- Managing multi‑repo projects, their members, and documentation generation
- Viewing and searching generated docs
- Interacting with the AI chatbot (future)

### 1.2 Document Scope
This PRD and System Design specifies **all** functional requirements, page behaviours, component breakdown, technical architecture, and development standards for the Audoclyphia frontend. It is the single source of truth for the UI engineering team.

### 1.3 Key Business Objectives
- **User Acquisition**: frictionless sign‑up via Google/GitHub OAuth, clear value proposition on landing page.
- **Engagement**: quick project setup, beautiful documentation browsing, collaborative member management.
- **Trust & Professionalism**: WCAG 2.1 AA compliance, dark‑first B2B aesthetics, robust error handling, and consistent 60fps performance.

---

## 2. User Personas & Roles

| Persona | Description | Core Needs |
|---------|-------------|------------|
| **Individual Developer** | Solo open‑source maintainer | Connect personal repos, generate README/API docs quickly, view docs. |
| **Team Lead / Dev Manager** | Manages a multi‑repo project with a team | Manage project, invite members, control doc generation across repos, monitor status. |
| **Organization Admin** | Manages GitHub organization integration | Install GitHub App for organization, select allowed repos, manage team access. |
| **Collaborator (Member)** | A developer added to a project | View docs, search, maybe run doc generation (if admin), interact with chatbot. |
| **Public Viewer** | Anyone with a shared public link | Read the documentation without authentication. |

Roles within a project:
- **Owner** – creator of the project, full control.
- **Admin** – can manage repos, docs, members, and settings.
- **Member** – read‑only access to docs and chatbot (future).

All users are authenticated via Auth.js; unauthenticated users only see landing page, login/signup, and public docs.

---

## 3. Functional Requirements

### 3.1 Authentication & Account Management

- **Signup with Email/Password:**  
  Form collects email, password, optional display name.  
  `POST /auth/signup` → on success, auto‑login and redirect to onboarding.

- **Login with Email/Password:**  
  `POST /auth/signin` → JWT tokens stored in secure cookie via Auth.js.

- **OAuth Login/Signup:**  
  Google and GitHub OAuth flows. Backend returns tokens; Auth.js session persists.

- **Token Refresh:**  
  Auth.js automatically refreshes access token before expiry using `POST /auth/refresh`.

- **Logout:**  
  Server‑side logout invalidates refresh token; Auth.js clears session.

- **Profile Management:**  
  `GET /auth/me` loads current user; `PATCH /auth/me` allows updating display name and avatar URL.

### 3.2 Onboarding & GitHub App Integration

- After signup, user is prompted to install the Audoclyphia GitHub App (via GitHub’s installation flow).
- On return, the installation ID is recorded in the backend (not directly visible in frontend API spec, but the backend manages it).
- Available repositories are fetched via `GET /repositories/available?installationId=<id>`.
- User selects repos to add to their first project (or skips and creates an empty project).

### 3.3 Projects

- Create project (`POST /projects`) with name, optional description, visibility, and optionally a list of repositories.
- List all projects (`GET /projects`) visible to the user (owned or member).
- View project details (`GET /projects/{projectId}`), including metadata.
- Update project settings (`PATCH /projects/{projectId}`).
- Delete project (`DELETE /projects/{projectId}`) with confirmation – cascades to all related data.

### 3.4 Repositories

- Add repository to project (`POST /projects/{projectId}/repos`) from available repos or via manual entry.
- List repositories in a project (`GET /projects/{projectId}/repos`) with statuses: `pending`, `indexing`, `indexed`, `error`, `suspended`.
- View repository details (`GET /projects/{projectId}/repos/{repoId}`).
- Remove repository from project (`DELETE /projects/{projectId}/repos/{repoId}`).
- Configure documentation settings per repository via `GET/PUT /projects/{projectId}/repos/{repoId}/config`.

### 3.5 Documentation

- List generated documents (`GET /projects/{projectId}/repos/{repoId}/documents`) with filters: `doc_type`, `limit`, `offset`.
- Get a single document (`GET /projects/{projectId}/repos/{repoId}/documents/{documentId}`).
- Document types as defined by backend (e.g., `api`, `readme`, `architecture`). Content object to be rendered as rich text.

### 3.6 Project Members

- View members (`GET /projects/{projectId}/members`) – shows user details and role.
- Invite member by email (`POST /projects/{projectId}/members`) with optional role (default `member`).
- Change member role (`PATCH /projects/{projectId}/members/{userId}`).
- Remove member (`DELETE /projects/{projectId}/members/{userId}`).

### 3.7 Chatbot (Phase 2 – endpoints not yet available)

- Placeholder UI: session list, chat messages, streaming support.
- Integration points with pending chatbot service (will use SSE or WebSockets).

### 3.8 Public Documentation

- Accessible via a public URL `/docs/[projectSlug]/...`.
- No authentication required; reads from a future endpoint (`GET /public/docs/{projectSlug}`). Phase 2.

### 3.9 Universal Search (⌘K)
- Search across projects, repositories, and documents.
- Results grouped by type, navigable via keyboard.
- Implemented using `cmdk` (Command component) with fuzzy filtering.

---

## 4. Detailed Page Specifications

Each page is described with its route, purpose, components, data dependencies, and states (loading, empty, error, edge cases).

### 4.1 Landing Page `/`
- **Type:** Static (ISR).
- **Sections:** Hero, Features, How It Works, Pricing, Footer.
- **CTAs:** "Get Started" → `/signup`, "GitHub OAuth" button.
- **States:** Static.

### 4.2 Authentication Pages

**Login `/login`**
- **Components:** Card with email/password fields, Google/GitHub OAuth buttons, forgot password link, signup link.
- **API:** `POST /auth/signin` (or social login callbacks).
- **States:** Idle, loading (spinner on button), error (inline alert), success redirect.

**Signup `/signup`**
- **Components:** Name, email, password, confirm password (client‑side validation), OAuth buttons, login link.
- **API:** `POST /auth/signup` (or social signup).
- **States:** Idle, validation errors, duplicate email error, success redirect to onboarding.

### 4.3 Dashboard Shell
- **Persistent layout** for all `/projects/*` routes.
- **Sidebar:** Project list fetched via `GET /projects`; collapsed icons on mobile; active project highlighted.
- **Header:** Breadcrumb, ⌘K search trigger, user avatar dropdown (profile, logout), theme toggle.
- **Mobile:** Bottom tab bar (Projects, Documents, Chatbot), sidebar as drawer.

### 4.4 Project List `/projects`
- **API:** `GET /projects` (TanStack Query).
- **UI:** Grid of `<ProjectCard>` components: project name, description, repo count, member avatars, last updated.
- **Empty state:** "No projects yet" with create button.
- **Loading:** 4 skeleton cards.
- **Error:** Retry button.

### 4.5 Create Project (`/projects/new` or dialog)
- **Form fields:** name (required), description, public toggle, public URL slug (auto‑generated from name), optional repository selection (from `GET /repositories/available`).
- **API:** `POST /projects`.
- **Validation:** client‑side with Zod; server errors shown inline.
- **On success:** redirect to project overview.

### 4.6 Project Overview `/projects/[projectId]`
- **API:** `GET /projects/{projectId}`, `GET /projects/{projectId}/repos`, `GET /projects/{projectId}/members` (all server‑fetched or parallel queries).
- **Components:** Stats cards (repo count, doc count? if available, member count), repository list with status badges, recent activity (placeholder), quick action buttons (Add Repository, Generate Docs (future), Manage Members).
- **States:** Loading skeleton, empty (no repos – prompt to add), error.

### 4.7 Repositories `/projects/[projectId]/repositories`
- **API:** `GET /projects/{projectId}/repos`.
- **Data table:** columns – name, status badge, default branch, last synced, actions (configure, remove). Filter by status via tabs.
- **Add Repository:** opens a dialog showing `GET /repositories/available?installationId=...` multi‑select. On submit, calls `POST /projects/{projectId}/repos` for each selected repo.
- **Remove:** confirmation dialog → `DELETE /projects/{projectId}/repos/{repoId}`.
- **States:** Loading table, empty (no repos), error, success feedback.

### 4.8 Repository Configuration
- **Route:** `/projects/[projectId]/repositories/[repoId]/config` (or drawer).
- **API:** `GET /projects/{projectId}/repos/{repoId}/config`, `PUT` to update.
- **Form:** The `config` JSON object presented as a friendly UI (toggles for common settings) with an advanced JSON editor mode.
- **Validation:** basic JSON validity; server errors displayed.

### 4.9 Documents List `/projects/[projectId]/documents`
- **API:** `GET /projects/{projectId}/repos/{repoId}/documents` – requires a repo context? The API spec requires repoId. We can implement a “documents” page that aggregates all documents across repos? The API doesn’t have a project‑level document list. We’ll create a **Documents Dashboard** that lists repos first, then documents per repo via dynamic sections or tabs.
- Alternatively, a page that allows selecting a repo to view its documents. The design choice: provide a master list with filtering by repo.
- **UI:** left panel with repo list; right panel with document cards/table for selected repo. Pagination (offset/limit).
- **Document Card:** doc type, format, generated date, open button.
- **Empty:** "No documents yet."
- **Loading:** skeleton cards.

### 4.10 Document Viewer `/projects/[projectId]/documents/[docId]`
- **API:** `GET /projects/{projectId}/repos/{repoId}/documents/{documentId}` – we need repoId. URL must include both projectId and repoId, or we extract document and fetch its repoId from the document object.
- **UI:** Rendered Markdown (from `content` field), sticky table of contents, download/print button, metadata bar (generated date, commit SHA).
- **States:** Loading, error (document not found), data.

### 4.11 Project Members `/projects/[projectId]/members`
- **API:** `GET /projects/{projectId}/members`.
- **Table:** avatar, name, email, role badge, actions (change role dropdown, remove button).
- **Invite Member:** dialog with email field and role selector → `POST /projects/{projectId}/members`.
- **Role update:** inline dropdown → `PATCH /projects/{projectId}/members/{userId}`.
- **Remove:** confirmation → `DELETE`.
- **Empty:** "No members yet."
- **Error:** adequate messages.

### 4.12 Project Settings `/projects/[projectId]/settings`
- **Form pre‑filled with project data:** `GET /projects/{projectId}`.
- **Editable fields:** name, description, isPublic, publicUrlSlug.
- **Save:** `PATCH /projects/{projectId}`.
- **Danger Zone:** Delete project button → confirmation → `DELETE` → redirect to `/projects`.

### 4.13 User Settings `/settings`
- **Sections:**
  - Profile: display name, avatar URL (editable, `PATCH /auth/me`).
  - Connected accounts: list OAuth providers (read‑only for now).
  - GitHub Installations: list of installations (future – might need a new endpoint).
  - Appearance: theme toggle (light/dark/system).
  - Danger Zone: delete account (future).

### 4.14 Chatbot `/projects/[projectId]/chatbot` (Phase 2)
- **Placeholder UI:** session sidebar (mock `GET /chatbot/sessions`), chat message list, input box.
- **Streaming:** will implement SSE when backend ready.
- **Assumption:** chatbot UI uses `assistant-ui` library for streaming and rendering.

### 4.15 Public Docs `/docs/[projectSlug]/...` (Phase 2)
- **Placeholder:** a simple document viewer similar to the authenticated one, but without chrome. No authentication.

---

## 5. Technology Stack

| Layer | Choice | Rationale |
|-------|--------|-----------|
| Framework | Next.js 15+ (App Router) | SSR, RSC, routing, API proxy; outperforms plain React for B2B SaaS. |
| Language | TypeScript 5.x (strict mode) | Type safety, better DX. |
| Styling | Tailwind CSS v4 | Utility‑first, fast styling, perfect with shadcn/ui. |
| Component Library | shadcn/ui (Radix UI) | Accessible, customizable, source‑owned. |
| Icons | Lucide React + Heroicons | Consistent, tree‑shakable. |
| Server State | TanStack Query v5 | Caching, refetching, optimistic updates. |
| Client State | Zustand | Lightweight UI state (sidebar, theme, modals). |
| Forms | React Hook Form + Zod | Performant, type‑safe validation. |
| Auth | Auth.js v5 (NextAuth) | OAuth, JWT, session management. |
| Chatbot UI | assistant‑ui | Ready for streaming (Phase 2). |
| Search | cmdk (Command) | Accessible ⌘K palette. |
| Testing | Vitest + RTL + Playwright | Comprehensive coverage. |

---

## 6. System Architecture

### 6.1 Project Structure

```
src/
├── app/
│   ├── (marketing)/           # Landing, public docs
│   │   ├── page.tsx           # /
│   │   └── docs/[...slug]/
│   ├── (auth)/                # Login, signup layouts
│   │   ├── login/page.tsx
│   │   ├── signup/page.tsx
│   │   └── layout.tsx
│   ├── (dashboard)/           # Authenticated routes
│   │   ├── layout.tsx         # Dashboard shell (sidebar, header)
│   │   ├── projects/
│   │   │   ├── page.tsx       # Project list
│   │   │   ├── new/page.tsx   # Create project
│   │   │   └── [projectId]/
│   │   │       ├── page.tsx   # Overview
│   │   │       ├── repositories/
│   │   │       │   ├── page.tsx
│   │   │       │   └── [repoId]/config/page.tsx
│   │   │       ├── documents/
│   │   │       │   ├── page.tsx  # Documents list
│   │   │       │   └── [docId]/page.tsx
│   │   │       ├── members/page.tsx
│   │   │       ├── settings/page.tsx
│   │   │       └── chatbot/page.tsx
│   │   └── settings/page.tsx    # User settings
│   ├── api/                    # Next.js Route Handlers (proxy)
│   │   └── [...path]/route.ts
│   └── layout.tsx             # Root layout (providers)
├── components/                # Shared UI
├── features/                  # Feature‑specific components & logic
├── lib/                       # API client, utils, auth
├── stores/                    # Zustand stores
├── types/                     # TS type definitions
└── styles/                    # Global styles
```

### 6.2 Component Tree (simplified)

```
<RootLayout> → Providers (QueryClient, Theme, Auth)
  ├── (Marketing) → <LandingPage>
  ├── (Auth) → <AuthLayout> (card centered)
  └── (Dashboard) → <DashboardShell>
        ├── <Sidebar> (project list, nav)
        ├── <Header> (breadcrumb, search, user menu)
        └── <main>
              ├── ProjectList → ProjectCard
              ├── ProjectOverview → Stats, RepoList, MemberList
              ├── RepoPage → RepoTable, RepoConfigDrawer
              ├── DocumentsPage → RepoList + DocumentList, DocumentViewer
              ├── MembersPage → MemberTable, InviteDialog
              ├── SettingsPage → ProjectForm, UserProfileForm
              └── ChatbotPage → Chatbot interface (placeholder)
```

### 6.3 Routing & Navigation

- All authenticated routes are grouped under `(dashboard)` with a shared layout that checks auth.
- Next.js middleware protects `/projects/*` routes; redirects to login if no session.
- Breadcrumbs generated from the URL path.
- Project ID is accessible via `params.projectId` in server components.

### 6.4 Server vs Client Components

- **Server Components**: all page components that fetch data directly (using server‑side fetch with auth token). They pass data as props to client components.
- **Client Components**: interactive UI (buttons, forms, dialogs, tables) where state, effects, or event handlers are needed. TanStack Query hooks run in client components.
- **Streaming**: loading skeletons via `loading.tsx` boundaries; suspense for asynchronous renders.

---

## 7. Design System

Audoclyphia’s visual identity is not a static colour palette. It is a **living
design language** generated from the same principles that drive the platform:
knowledge graphs, cross‑repository connections, and the fusion of ancient
Egyptian logic with modern software intelligence. Instead of hard‑coded hex
values, the system relies on a **Design Token Engine** that produces a complete
set of semantic tokens from a small set of brand parameters. This ensures the
interface never falls into the “AI‑slop” trap—it feels crafted, warm, and
human‑centric.

### 7.1 Brand Core (The Seed)

The engine takes these immutable brand traits as input:

- **Rosetta Stone logic**: every visual element must convey translation,
  connection, and layered meaning.
- **Egyptian abstraction**: geometry, symmetry‑breaking, carved line‑work,
  papyrus‑like texture.
- **Modern engineering**: high contrast, crisp typography, dark‑first B2B
  readiness.
- **Living asset**: the UI should feel like it is continuously being written—like a
  document that breathes.

### 7.2 Design Token Engine

The engine algorithmically generates a **full token sheet** (CSS custom
properties) from three controllable parameters:

| Parameter | Role |
|-----------|------|
| **Base warmth** | How sun‑baked the overall atmosphere feels. Affects background tints and accent saturation. |
| **Contrast profile** | High‑contrast (developer default) or softer (reading mode). Alters foreground/background ratios. |
| **Graph accent** | The secondary accent colour used for knowledge‑graph nodes and edges. Drawn from earth‑mineral hues (teal, lapis, copper, ember). |

The engine outputs:

- `--color-background`, `--color-foreground`
- `--color-primary`, `--color-primary-foreground`
- `--color-secondary`, `--color-accent`
- `--color-muted`, `--color-muted-foreground`
- `--color-border`, `--color-ring`
- Typography family assignments for headings, body, and code (from a curated set
  of heritage‑modern typefaces)

A default configuration—**Obsidian & Ember**—is shipped with the application. It
produces a vibrant, high‑contrast dark theme with a warm cream background in
light mode. **This is not a fixed palette; it is the engine’s current snapshot.**
Future versions may allow per‑project theming, user‑customizable keyboards, or
dynamic adaptation based on the knowledge graph’s “mood” (e.g., a cooler accent
when documenting a Python repo, a warmer one for Rust).

### 7.3 Default Generated Token Set (Obsidian & Ember)

*The following values are an example output; they are not hard‑coded but derived
from the engine. Every token is fully overridable by re‑running the generator
with different parameters.*

| Token | Value (example) |
|-------|------------------|
| Background (dark) | `#1A1817` |
| Foreground (dark) | `#FFFAF2` |
| Primary | `#0ABEB4` (vibrant teal) |
| Accent | `#E8A84C` (golden ember) |
| Muted foreground | `#BFAD93` |
| Border | `rgba(191,173,147,0.3)` |
| Font – headings | Instrument Serif (or system‑equivalent inscribed serif) |
| Font – body | Outfit (or a humanist sans with clear legibility) |
| Font – code | JetBrains Mono (or any crisp programming font) |

These tokens are stored in a central `tokens.css` file generated at build time.
They are then consumed by Tailwind CSS and shadcn/ui via standard CSS variable
mapping.

### 7.4 Typography Principles

Instead of locking specific fonts, the engine selects a typeface pairing that
satisfies:

- **Display face**: a serif with visible ink‑traps or slight irregularity,
  evoking stone‑carved inscriptions. (Default: Instrument Serif)
- **Body face**: a humanist sans‑serif with open apertures and friendly
  proportions, good for long-form reading. (Default: Outfit)
- **Monospace face**: highly legible at small sizes, with distinguishable
  l/1/O/0. (Default: JetBrains Mono)

All fonts are loaded via `next/font`. The engine only chooses from a pre‑vetted
catalogue of open‑source typefaces to ensure performance and licensing.

### 7.5 Spatial & Component Language

- **Grid**: asymmetric, 4px base unit. Margins and paddings are uneven to avoid
  algorithmic perfect symmetry (e.g., `py-8 px-6`).
- **Elevation**: flat by default. Maximum shadow depth is `2px` with zero blur;
  modals use a subtle `backdrop-blur-sm` and a 4px blur for separation.
- **Icons**: Lucide for system actions; custom geometric SVG icons for
  knowledge‑graph nodes, ankh‑connectors, and scarab‑loading states.
- **Interactive elements**: underline‑style inputs, solid colour buttons, focus
  rings using the primary token. No glassmorphism, no neon.

### 7.6 Motion & States

- Micro‑interactions: 150ms
- Panel transitions: 200 – 300ms
- Easing: `cubic-bezier(0.4, 0, 0.2, 1)`
- Respect `prefers-reduced-motion` by disabling all movements except opacity
  fades.

### 7.7 Accessibility & Dynamic Contrast

The engine guarantees WCAG 2.1 AA compliance by running a contrast‑analysis
step. It adjusts saturation and lightness values until all text/background pairs
achieve ≥ 4.5:1. Focus indicators are always `ring-2` with a visible offset.

### 7.8 Implementation in the Codebase

- A Node script (`scripts/generate-tokens.ts`) reads `brand‑config.json` and
  writes `tokens.css` and `tailwind‑tokens.js`.
- `brand‑config.json` contains the three high‑level parameters (warmth,
  contrast, graph accent).
- CI/CD regenerates tokens on config change; developers never manually edit
  colour values.
- The generated tokens are mapped to shadcn/ui’s CSS variables in
  `globals.css`.

---

## 8. API Integration

### 8.1 API Proxy & Security

- Next.js Route Handlers at `app/api/[...path]/route.ts` forward requests to the backend API, attaching the JWT from Auth.js session.
- This avoids exposing access tokens to the browser and standardizes error handling.
- For server components, direct backend calls are made using a server‑side API client that reads the token from cookies.

### 8.2 TanStack Query Hooks

All data access is encapsulated in custom hooks:

```ts
useProjects()
useProject(projectId)
useRepositories(projectId)
useRepository(projectId, repoId)
useDocs(projectId, repoId, filters)
useDoc(projectId, repoId, docId)
useMembers(projectId)
useAvailableRepos(installationId)
// mutations: useCreateProject, useUpdateProject, useAddRepo, etc.
```

Each hook defines proper query keys and stale times (e.g., projects: 5min, repos: 30s).

Mutations include:
- **Optimistic updates** for immediate UI feedback (e.g., removing a repo).
- **Invalidation** of affected queries after success.

### 8.3 Real‑time Updates (SSE)

- Repository indexing status changes and document generation progress will be pushed via Server‑Sent Events (SSE).
- The frontend subscribes to an event stream endpoint (to be provided by backend) and updates the affected TanStack Query caches.
- For now, we implement polling (every 5s) for status changes as a fallback.

### 8.4 Error & Rate‑Limit Handling

- Global `ErrorBoundary` catches React render errors and shows a fallback UI.
- TanStack Query’s `onError` callbacks show toast notifications with `sonner`.
- HTTP 429 responses trigger a “Rate limit exceeded” toast and pause further requests until `Retry-After`.
- Form validation errors from the backend (field‑level arrays) are mapped to React Hook Form’s `setError`.

---

## 9. State Management

| Category | Tool | Stores/Keys |
|----------|------|-------------|
| Server data | TanStack Query | Projects, repos, docs, members – all cached and synced. |
| UI state | Zustand | `useUIStore`: sidebarOpen, theme, activeModal, searchOpen. |
| Chatbot streaming | Zustand (until SSE) | `useChatbotStore`: currentSessionId, messageBuffer. |
| URL state | Next.js useSearchParams | Pagination, filters (doc type), selected repo. |

No global Redux – Zustand’s small footprint suffices.

---

## 10. Accessibility & Internationalization

- **WCAG 2.1 AA** mandatory: color contrast, keyboard navigation, focus indicators, semantic HTML, ARIA labels.
- **Screen readers:** `aria-live` regions for dynamic content, proper heading hierarchy.
- **Touch:** 44px min touch targets, no hover‑only interactions.
- **i18n:** Not required initially; all strings hardcoded in English. If needed later, integrate `next-intl`.

---

## 11. Performance Optimizations

- **Server components** for data‑heavy pages.
- **Streaming** with React Suspense and `loading.tsx`.
- **Image optimization** via `next/image`.
- **Font optimization** with `next/font` (Inter, JetBrains Mono).
- **Code splitting**: dynamic imports for heavy components (chatbot UI).
- **Virtualization** for long lists (documents, repos) using `@tanstack/react-virtual`.
- **Caching**: stale‑time configuration, ISR for landing page.
- **Bundle analysis** enforced in CI.

---

## 12. Testing Strategy

| Level | Tool | Scope |
|-------|------|-------|
| Unit | Vitest | Utils, hooks, small components. |
| Component | Vitest + RTL | Shared components, forms, error states. |
| Integration | MSW (Mock Service Worker) | Full user flows (login → create project → add repo). |
| E2E | Playwright | Critical paths: auth, project CRUD, member invite, doc viewing. |
| Accessibility | axe‑core in Playwright | Automated scans on all pages. |
| Visual | (Optional) Chromatic | Regressions on component library. |

---

## 13. Implementation Roadmap

### Phase 1 – Foundation (Weeks 1‑3)
- Next.js project setup, Tailwind, shadcn/ui, Auth.js integration.
- Authentication pages (login, signup, OAuth).
- Dashboard shell with sidebar/header.
- Project list and create project.

### Phase 2 – Core Entities (Weeks 4‑6)
- Repository management (add, list, config).
- Documentation list and viewer.
- Member management (invite, roles, remove).
- Project settings and user profile.

### Phase 3 – Real‑time & Polish (Weeks 7‑8)
- SSE integration for repo status updates.
- Advanced search (⌘K).
- Comprehensive loading/error/empty states.
- Responsive testing and accessibility audit.

### Phase 4 – Chatbot & Public Docs (Weeks 9‑12)
- Chatbot UI (once endpoints available).
- Public documentation pages.
- Final performance optimization and E2E test suite.

---

## 14. Appendix: Database‑to‑Frontend Mapping

| PostgreSQL Table | Frontend Feature |
|------------------|------------------|
| `users` | User profile, member list avatars |
| `projects` | Project CRUD, public docs |
| `project_members` | Members management |
| `repositories` | Repository list, config |
| `github_installations` | Available repos, GitHub app flow |
| `generated_documents` | Documents list, viewer |
| `documentation_configs` | Repository configuration |
| `chatbot_sessions`, `chatbot_messages` | Chatbot UI (Phase 2) |
| `oauth_providers` | Connected accounts display |

---

*This document is the definitive specification for the Audoclyphia frontend. All development must adhere to these requirements and designs.*