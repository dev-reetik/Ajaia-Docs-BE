# Ajaia Docs — Collaborative Document Editor

A lightweight, Google-Docs-inspired collaborative document editor. Users can create,
rename, edit (rich text), upload/import files, share documents with other users, and
see a clear split between documents they own and documents shared with them.

- **Frontend:** React 19 + Vite (no Redux — plain component state)
- **Backend:** Express 5 (ES modules), layered `routes → controllers → services → models`
- **Data & storage:** Supabase (Postgres for data, Supabase Storage for uploaded files)

---

## Features

| Area | What it does |
|------|--------------|
| Documents | Create, rename, rich-text edit, auto-save, reopen after refresh |
| Rich text | Bold, italic, underline, H1/H2/Normal, bulleted & numbered lists |
| File upload | Import `.txt`, `.md`, `.docx` → a new editable document; the original file is stored in Supabase Storage and linked from the doc |
| Sharing | Owner shares by email; shared users can open & edit; owner can revoke |
| Ownership | Sidebar splits **My documents** vs **Shared with me** |
| Auth | Lightweight email login (find-or-create) + seeded demo users |
| Persistence | Everything stored in Supabase Postgres; survives refresh |

**Supported upload types:** `.txt`, `.md`, `.docx` (max 5 MB). Other types are rejected.

---

## Prerequisites

- Node.js 18+ (built and tested on Node 24)
- A free [Supabase](https://supabase.com) project

---

## 1. Supabase setup

1. Create a new project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run the contents of
   [`ajaia-ai-native-backend/supabase/schema.sql`](ajaia-ai-native-backend/supabase/schema.sql).
   This creates the `users`, `documents`, `document_shares` tables and a public
   `uploads` storage bucket.
3. Go to **Project Settings → API** and copy:
   - `Project URL` → `SUPABASE_URL`
   - `service_role` secret key → `SUPABASE_SERVICE_ROLE_KEY`

> The backend uses the `service_role` key server-side (never exposed to the browser),
> so row-level security is intentionally out of scope for this exercise.

---

## 2. Backend

```bash
cd ajaia-ai-native-backend
npm install
cp .env.example .env        # then fill in your Supabase values
npm run seed                # creates demo users + a sample shared doc
npm start                   # http://localhost:4000
```

`.env`:

```
PORT=4000
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_BUCKET=uploads
```

**Seeded demo users** (created by `npm run seed`):

- `alice@ajaia.test` — owns a sample document
- `bob@ajaia.test` — the sample document is shared with Bob

Log in with either email to demonstrate the sharing flow. Any new email creates a
fresh account automatically.

---

## 3. Frontend

```bash
cd ajaia-ai-native-frontend
npm install
npm run dev                 # http://localhost:5173
```

In local dev, Vite proxies `/api` to `http://localhost:4000`, so no config is needed.
For a deployed build, set `VITE_API_URL` to your backend URL (see `.env.example`).

---

## 4. Tests

```bash
cd ajaia-ai-native-backend
npm test
```

Covers the security-critical access-control rules (owner / shared / stranger) and the
file-import conversion (`.md` and `.txt` → HTML). Runs fully offline.

---

## Deployment (suggested path)

- **Supabase** — already hosted; run `schema.sql` in your project.
- **Backend** → Render / Railway as a Node web service.
  Start command `npm start`; add the four env vars above.
- **Frontend** → Vercel / Netlify as a static site.
  Build `npm run build`, output `dist`, and set `VITE_API_URL=https://<your-backend>/api`.

---

## Project structure

```
ajaia-ai-native-backend/
  src/
    app.js            express app + error backstop
    server.js         entry point
    supabase.js       supabase client (service role)
    routes/           route definitions
    controllers/      thin req/res handlers (try/catch)
    services/         business logic + authorization
    models/           supabase data access (repositories)
    middleware/       header auth
    utils/            httpError helper
  supabase/schema.sql
  tests/

ajaia-ai-native-frontend/
  src/
    api.js            fetch wrapper
    App.jsx           app shell + state
    components/       Login, Sidebar, Editor, Toolbar, ShareModal
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for design decisions and tradeoffs, and
[AI_WORKFLOW.md](AI_WORKFLOW.md) for the AI-native workflow note.

---

## Status

**Working end to end:** login, create/rename/edit/delete, rich-text formatting,
auto-save, refresh persistence, file import + storage, share by email, revoke,
owned-vs-shared separation.

**Deprioritized (see ARCHITECTURE.md):** real-time multi-cursor editing, comments,
version history, and password-based auth.
