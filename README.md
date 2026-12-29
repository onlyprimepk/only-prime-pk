# ONLY PRIME PK — Your Private Digital Vault

Premium dark Liquid Glass cloud vault built strictly with the required full-stack architecture:

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript (`strict`), Tailwind CSS, Framer Motion, Lucide React, CSS Variables
- **Backend & Database:** Supabase (PostgreSQL, Auth, Private Storage Buckets, Row Level Security, Edge Functions)

## Project Structure

- `app/` — Landing page, Auth routes (`/login`, `/signup`, `/forgot-password`, `/reset-password`), OAuth callback (`/auth/callback`), Dashboard, File Manager, Settings, Help, and `/api/files/signed-url`
- `components/ui/` — Reusable Liquid Glass UI kit (`BrandLogo`, `Button`, `GlassCard`, `Input`, `Modal`, `Toast`, `ProgressBar`, `StorageGauge`, `Badge`)
- `components/layout/` — `CosmicBackground`, `Navbar`, `Sidebar`, `Topbar`, `MobileNav` (floating mobile glass bottom bar with Upload FAB)
- `components/auth/`, `components/landing/`, `components/dashboard/`, `components/files/`, `components/settings/`
- `services/` — Separated auth, files, and storage upload services (with XHR byte-level progress tracking)
- `hooks/` — `useAuth`, `useFiles`, `useUpload`, `usePreferences`
- `lib/` — `constants`, `env`, `utils`, `validation`, and `lib/supabase/` (browser, server, middleware clients)
- `types/` — Strict TypeScript database and domain types
- `public/images/` — Custom 3D Liquid Glass cloud vault hero & orbit visuals
- `supabase/` — `config.toml`, PostgreSQL migration with RLS & private bucket policies, and `signed-url` Edge Function

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your Supabase project credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```
   > Never add `SUPABASE_SERVICE_ROLE_KEY` with a `NEXT_PUBLIC_` prefix or commit `.env.local`.

3. **Apply Database Migration, RLS & Storage Buckets:**
   Run `supabase/migrations/20261229000000_init_only_prime_pk.sql` in the **Supabase SQL Editor** (or via `supabase db push`).
   This creates:
   - `profiles`, `folders`, `files`, and `activity_logs` tables
   - `handle_new_user` trigger (auto-creates profile + default folders)
   - `get_storage_summary()` RPC function (`security invoker`)
   - Strict RLS policies (`auth.uid() = user_id`)
   - Private `vault-files` (500 MB/file) & `avatars` (5 MB/file) buckets with per-user folder RLS

4. **Enable OAuth Providers in Supabase Auth:**
   In **Supabase Dashboard → Authentication → Providers**, enable:
   - Google
   - GitHub
   - Facebook
   And add `http://localhost:3000/auth/callback` (and your production URL) to **Redirect URLs**.

5. **Deploy Edge Function (optional server-side signing):**
   ```bash
   supabase functions deploy signed-url
   ```

6. **Run & Verify:**
   ```bash
   npm run typecheck
   npm run lint
   npm run build
   npm run dev
   ```
