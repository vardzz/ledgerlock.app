# LedgerLock

**Development of a Digital Audit Trail and Transaction Monitoring System for Small Businesses**

LedgerLock is a Next.js + Supabase web application where financial records are never silently overwritten. Every create, edit, and soft delete is recorded by PostgreSQL triggers into an append-only, SHA-256 hash-chained `audit_logs` table, and a rule-based TypeScript detector scores suspicious changes for admin review.

---

## Core Capabilities

- **Role-Based Access Control (UI + Server Actions + RLS):**
  - **Employee:** View transactions, add transactions, edit/soft-delete own transactions, view individual transaction change history.
  - **Admin:** Full access to `/dashboard`, `/transactions`, `/audit`, `/flags`, `/reports`, and `/users`.
- **Database-Level Audit Trail (`supabase/migrations/003_audit_triggers.sql`):**
  - `AFTER INSERT` and `AFTER UPDATE` triggers on `transactions` log `create`, `update`, and `delete` snapshots.
  - `BEFORE INSERT` trigger on `audit_logs` computes a SHA-256 hash chain using `pgcrypto` and `pg_advisory_xact_lock`.
  - `BEFORE UPDATE OR DELETE` trigger + `REVOKE` statements enforce immutability.
- **Chain Verification (`supabase/migrations/004_verify_chain.sql`):**
  - Admin-only `verify_audit_chain()` RPC recomputes every hash in `seq` order and pinpoints the first broken entry if tampered.
- **Rule-Based Change Detector (`src/lib/detector.ts`):**
  - Scores amount spikes (>50% / >200%), soft deletes, repeated edits (3+), off-hours edits (outside 8 AM–6 PM `Asia/Manila`), unusually large entries (>₱20,000), round-number inflation, and edits by a different user.
  - Maps scores to `Low` (25–49), `Medium` (50–79), and `High` (80+) review flags.
- **Reporting & Exports (`/reports`):**
  - Date-range filtering, RFC-4180 CSV export, and a light-mode print stylesheet.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router) + TypeScript + Tailwind CSS v4
- **Database & Auth:** Supabase (PostgreSQL, Row Level Security, `@supabase/ssr`)
- **Validation:** Zod
- **Testing:** Vitest

---

## Local Setup

1. **Install dependencies:**
   ```powershell
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your Supabase project keys from **Project Settings → API**:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
   SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
   ```

3. **Link Supabase & push migrations:**
   ```powershell
   npx supabase login
   npx supabase link --project-ref <your-project-ref>
   npx supabase db push
   ```

4. **Seed users and demo transactions:**
   ```powershell
   npm run seed:users
   npm run seed:demo
   ```
   Default seeded accounts (password `Password123!`):
   - `admin@ledgerlock.local` (Admin)
   - `employee1@ledgerlock.local` (Employee A)
   - `employee2@ledgerlock.local` (Employee B)

   After seeding, sign in as Admin, open `/flags`, and click **Re-scan** to generate flags for the seeded entries.

5. **Run the dev server:**
   ```powershell
   npm run dev
   ```

---

## Scripts

- `npm run dev` — Start Next.js development server
- `npm run build` — Production build
- `npm run typecheck` — Run `tsc --noEmit`
- `npm run lint` — Run ESLint
- `npm test` — Run Vitest unit tests (`tests/*.test.ts`)
- `npm run db:types` — Regenerate `src/types/database.ts` from linked Supabase project
- `npm run seed:users` — Create admin and employee accounts
- `npm run seed:demo` — Seed realistic demo transactions

---

## Deploying to Vercel

1. Push the repository to GitHub and import it into Vercel.
2. Add the three environment variables in **Vercel Project Settings → Environment Variables**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
3. Deploy the project.
4. In **Supabase Dashboard → Authentication → URL Configuration**, set **Site URL** to your Vercel URL (`https://<your-app>.vercel.app`) and add `https://<your-app>.vercel.app/**` to **Redirect URLs**.
