# GramSeva (foundation build)
Next.js 14 + TypeScript + Tailwind + Supabase (PostgreSQL with Row Level Security).

## Setup
1. Create a project at supabase.com. Copy URL, anon key and service_role key (Project Settings > API) into `.env.local` (see `.env.example`).
2. Run `supabase/migrations/001_init.sql` in the Supabase SQL editor.
3. `npm install && npm run dev`
4. First admin: `SUPERADMIN_EMAIL=you@x.com SUPERADMIN_PASSWORD=<12+ chars> npm run create-superadmin` (refuses if one exists; no hardcoded credentials).
5. Deploy: push to GitHub, import in Vercel, add the same env vars, deploy.

## API
GET /api/schemes?q=&page= (public) | POST /api/schemes (admin, Bearer token) | POST /api/complaints | GET /api/complaints/track?ref=
Seed schemes are samples (verified=false). Verify on official portals before publishing.
Status: not yet built or tested. See the build report.
