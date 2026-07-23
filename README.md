# PlayBoard

A Kanban task board with a friendly, sporty personality, built with the
polish and rigor of Linear/Asana. Anonymous guest accounts, drag-and-drop
columns, a movable/resizable widget dashboard, five seasonal themes, and
seven advanced features (due-date badges, search & filtering, stats,
labels, team assignees, comments, and an activity log) — all backed by
Supabase Postgres with row-level security.

## Tech stack

- **Frontend:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS v4 + CSS custom properties for theming
- **Drag & drop:** [dnd-kit](https://dndkit.com/)
- **Widget layout:** [react-grid-layout](https://github.com/react-grid-layout/react-grid-layout)
- **Backend:** Supabase (Postgres + anonymous auth + Row Level Security)
- **Hosting target:** Vercel

## Getting started

### 1. Create a Supabase project

1. Create a free project at [supabase.com](https://supabase.com).
2. In **Authentication → Sign In / Up**, enable **Anonymous sign-ins**.
3. In the SQL editor, run the migration in
   [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql).
   It creates every table and enables Row Level Security with a
   `auth.uid() = user_id` policy on each one.
4. Grab your **Project URL** and **anon public key** from
   Project Settings → API.

### 2. Configure environment variables

```bash
cp .env.example .env
```

Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Never put the
`service_role` key here — only the public anon key belongs in the
frontend, and `.env` is gitignored so it never reaches the repo.

### 3. Install and run

```bash
npm install
npm run dev
```

Open the printed localhost URL. On first load the app silently signs you
in as an anonymous guest (see [Auth model](#auth-model) below) and your
board, preferences, and layout persist across reloads in the same browser.

### 4. Build & deploy

```bash
npm run build   # tsc -b && vite build
npm run preview # sanity-check the production build locally
```

Deploy the `dist/` output to Vercel (or any static host). All
configuration is read from `VITE_*` env vars — set the same two keys as
project environment variables in the Vercel dashboard. No server-side
code is required; Supabase is called directly from the browser.

## Auth model

There is **no login form** — the assessment calls for anonymous guest
sessions, so that's exactly what's implemented:

1. On load, the app calls `supabase.auth.getSession()`.
2. If a session exists, it's reused. If not, `supabase.auth.signInAnonymously()`
   is called **exactly once** — never unconditionally, since that would
   mint a fresh identity (and orphan existing data) on every visit.
3. Supabase persists the JWT in `localStorage` and auto-refreshes it, so
   returning to the same browser restores the same identity, tasks,
   layout, and preferences automatically. That's what "future logins"
   means in an anonymous-only app.
4. Every row in every table is stamped with `user_id = auth.uid()`, and
   RLS policies enforce `auth.uid() = user_id` on all reads/writes.

**Known limitation:** anonymous identity is per-browser. Clearing site
data, using a private/incognito window, or switching devices/browsers
loses access to the board — there's no account to recover it with. The
schema and code both leave room for the stretch "Save my board" upgrade
path (`supabase.auth.updateUser({ email })` to attach an email to the
existing anonymous identity via magic link, keeping the same `user_id`
and all data) but it isn't built in this pass.

## Database schema

See [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql)
for the full DDL. Summary:

| Table | Purpose |
|---|---|
| `tasks` | Core kanban cards — title, status, priority, category, due date, optional time block |
| `user_preferences` | One row per user: theme, widget visibility, widget grid layout |
| `team_members` | User-owned pseudo-teammates (not real accounts) for assignment |
| `task_assignees` | Many-to-many: tasks ↔ team_members |
| `labels` | User-created tags (name + color) |
| `task_labels` | Many-to-many: tasks ↔ labels |
| `comments` | Threaded comments per task |
| `activity_log` | Timeline of status changes, edits, assignments, comments per task |

Every table has RLS enabled with the same policy shape:
`using (auth.uid() = user_id) with check (auth.uid() = user_id)`. The two
join tables (`task_assignees`, `task_labels`) carry a redundant `user_id`
column specifically so that policy stays a flat equality check instead of
a subquery — intentional, not an oversight.

## Architecture notes

- **Data layer:** all Supabase reads/writes are centralized in
  `src/hooks/*` and shared app-wide through `BoardDataContext` /
  `PreferencesContext`, so the board, sidebar, and every widget read from
  one in-memory copy of the data instead of each firing independent
  queries. Mutations are optimistic (UI updates instantly, rolls back
  with a toast on failure) and preference writes are debounced 500ms.
- **Themes are data:** every color/radius/shadow token is a CSS custom
  property; switching themes just swaps `data-theme` on `<html>` in
  `src/styles/themes.css`. No component needs to know a theme changed.
- **One-page app:** everything lives on a single dashboard route — the
  board and every widget (Stats, Sports Corner, Upcoming, Team) are
  panels in a `react-grid-layout` grid, toggled and repositioned from the
  collapsible left sidebar, persisted to `user_preferences`.

## Known tradeoffs / what's simplified

- The "Sports Corner" widget's streak/score is derived client-side from
  current task counts, not a true historical streak — a proper streak
  would need daily completion snapshots, which felt like scope creep for
  the assessment window.
- Widget responsiveness collapses to a single stacked column below the
  `sm` breakpoint rather than a fully independent responsive layout per
  breakpoint; the kanban board itself handles mobile separately via
  horizontal column scrolling.
- Realtime multi-tab sync isn't wired up (no Supabase Realtime
  subscriptions) — two tabs open to the same anonymous session won't see
  each other's changes until a reload. Everything else (RLS, optimistic
  updates, persistence) works per-tab correctly.
