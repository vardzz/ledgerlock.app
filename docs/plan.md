# LedgerLock — Build Plan (Next.js + Supabase)

**Title:** Development of a Digital Audit Trail and Transaction Monitoring System for Small Businesses

**One-liner:** A website where nothing is ever overwritten. Every add, edit, and delete is logged in a tamper-evident audit trail, and a rule-based detector flags suspicious activity for the admin.

---

## 1. Goals

- Record income and expense transactions.
- Preserve the full history of every change (who, what, when, old value, new value).
- Flag suspicious changes with a risk level and a plain-language reason.
- Make the audit log read-only for everyone and tamper-evident through hash chaining.
- Deploy as a real website that anyone on the panel can open.

**Non-goals:** payroll, tax computation, multi-company support, bank integrations, mobile app.

---

## 2. Tech Stack

| Layer      | Choice                                                           | Why                                                           |
| ---------- | ---------------------------------------------------------------- | ------------------------------------------------------------- |
| Framework  | Next.js (App Router) + TypeScript                                | Server Components and Server Actions keep logic on the server |
| Styling    | Tailwind CSS (+ shadcn/ui optional)                              | Fast, clean UI                                                |
| Database   | **Supabase (Postgres)**                                          | Familiar, hosted, supports triggers and Row Level Security    |
| Auth       | **Supabase Auth** (email + password) via `@supabase/ssr`         | No custom password handling or session code                   |
| DB access  | `@supabase/supabase-js` + generated types (`supabase gen types`) | No ORM needed                                                 |
| Migrations | Supabase CLI (`supabase/migrations/*.sql`)                       | Keeps schema, triggers, and policies in Git                   |
| Validation | Zod                                                              | Validate every form and action input                          |
| Testing    | Vitest (detector rules) + SQL checks for the hash chain          | These are the core logic                                      |
| Hosting    | **Vercel** (frontend) + Supabase (database)                      | Both free tiers work for a school project                     |

---

## 3. Roles and Permissions

| Action                   | Employee                       | Admin                     |
| ------------------------ | ------------------------------ | ------------------------- |
| Log in                   | Yes                            | Yes                       |
| View transactions        | Yes                            | Yes                       |
| Add transaction          | Yes                            | Yes                       |
| Edit transaction         | Own only (logged)              | Any (logged)              |
| Delete transaction       | Soft delete, own only (logged) | Soft delete, any (logged) |
| View audit trail         | No                             | Yes                       |
| View dashboard and flags | No                             | Yes                       |
| Review or resolve flags  | No                             | Yes                       |
| Create employee accounts | No                             | Yes                       |
| Edit or delete audit log | **Never**                      | **Never**                 |

Permissions are enforced in **three places**: the UI (hide buttons), the server (check role in every Server Action), and the database (Row Level Security). The database layer is the one that cannot be bypassed.

---

## 4. Database Schema (Supabase / Postgres)

Roles live in a `profiles` table, **not** in user metadata that a user could edit.

```sql
create type user_role   as enum ('admin', 'employee');
create type tx_type     as enum ('income', 'expense');
create type audit_action as enum ('create', 'update', 'delete');
create type risk_level  as enum ('low', 'medium', 'high');
create type flag_status as enum ('open', 'reviewed', 'dismissed');

create table profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  full_name  text not null,
  role       user_role not null default 'employee',
  created_at timestamptz not null default now()
);

create table transactions (
  id          uuid primary key default gen_random_uuid(),
  type        tx_type not null,
  description text not null,
  amount      bigint not null check (amount > 0),   -- centavos
  category    text,
  tx_date     date not null,
  created_by  uuid not null references profiles(id),
  updated_by  uuid references profiles(id),
  is_deleted  boolean not null default false,       -- soft delete only
  version     int not null default 1,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table audit_logs (
  seq            bigint generated always as identity primary key,
  transaction_id uuid not null,
  action         audit_action not null,
  user_id        uuid not null,
  old_value      jsonb,
  new_value      jsonb,
  prev_hash      text not null,
  hash           text not null,
  created_at     timestamptz not null default now()
);

create table flags (
  id             uuid primary key default gen_random_uuid(),
  audit_seq      bigint not null references audit_logs(seq),
  transaction_id uuid not null,
  risk           risk_level not null,
  score          int not null,
  reasons        jsonb not null,            -- array of plain-language strings
  status         flag_status not null default 'open',
  reviewed_by    uuid references profiles(id),
  review_note    text,
  created_at     timestamptz not null default now()
);
```

**Notes**

- Money is stored as **integer centavos**. Format as ₱ only on display.
- Transactions are never hard-deleted. "Delete" sets `is_deleted = true`, and no `DELETE` policy exists on the table.
- A trigger on `auth.users` creates the matching `profiles` row on signup.

---

## 5. Row Level Security (RLS)

Enable RLS on every table. Core policies:

| Table          | Policy                                                                                                                              |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `profiles`     | Users read their own row; admins read all. Nobody can update `role` from the client.                                                |
| `transactions` | Any signed-in user can `select`/`insert`. `update` allowed if `created_by = auth.uid()` or the user is admin. **No delete policy.** |
| `audit_logs`   | `select` for admins only. **No insert, update, or delete policy** for any client role. Only database triggers write to it.          |
| `flags`        | `select` and `update` (status, note) for admins only. Inserts come from the server using the service role.                          |

Use a helper `is_admin()` function (`security definer`) so policies stay short and readable.

---

## 6. Audit Log Done in the Database

The audit entry is written by a **trigger on `transactions`**, not by app code. That way nobody can change a transaction without leaving a record, even by calling Supabase directly and skipping the Next.js app.

1. `AFTER INSERT` on `transactions` → audit entry `create`.
2. `AFTER UPDATE` on `transactions` → audit entry `update`, or `delete` when `is_deleted` flips to true. Also bumps `version` and `updated_at`.
3. Each entry stores `old_value` and `new_value` as JSON snapshots and `user_id = auth.uid()`.

### Hash chain

A `BEFORE INSERT` trigger on `audit_logs` fills in `prev_hash` and `hash`:

```
hash = sha256( prev_hash || transaction_id || action || user_id || old_value || new_value || created_at_utc )
```

- First entry uses `prev_hash = 'GENESIS'`.
- Use `pgcrypto`'s `digest()` for SHA-256.
- Take `pg_advisory_xact_lock` before reading the previous hash so two simultaneous edits cannot fork the chain.
- Format `created_at` with `to_char(... at time zone 'UTC', ...)` so the hash never depends on a session timezone.

### Immutability

- `BEFORE UPDATE OR DELETE` trigger on `audit_logs` that raises an exception.
- `REVOKE UPDATE, DELETE, TRUNCATE ON audit_logs` from `anon` and `authenticated`.

### Verify Chain

A `verify_audit_chain()` SQL function (admin only) recomputes every hash in `seq` order and returns the first `seq` where the stored hash or `prev_hash` does not match. The admin UI shows "Chain intact" or "Tampering detected at entry #N".

---

## 7. Transaction Change Detector

Written as a **pure TypeScript function** (`detector.ts`), so it is easy to unit test and easy to explain. It runs on the server right after each transaction change, reads the newest audit entry plus that transaction's history, and inserts a `flags` row (using the service role key) when the score is high enough.

| Rule                       | Trigger                                                 | Points |
| -------------------------- | ------------------------------------------------------- | ------ |
| Large amount change        | Amount changed by more than 50%                         | 30     |
| Very large amount change   | Amount changed by more than 200%                        | 50     |
| Deleted transaction        | Any delete                                              | 40     |
| Repeated edits             | Same transaction edited 3 or more times                 | 30     |
| Off-hours activity         | Change made outside 8 AM to 6 PM (Asia/Manila)          | 20     |
| Unusually large entry      | Amount above a configurable threshold (default ₱20,000) | 25     |
| Round-number inflation     | Edited to a higher round number (e.g. ₱4,870 → ₱10,000) | 15     |
| Edited by a different user | Editor is not the original creator                      | 10     |

**Risk mapping:** 0–24 no flag · 25–49 Low · 50–79 Medium · 80+ High

**Output example:** "Employee B changed _Office Supplies_ from ₱5,000 to ₱8,000 on Dec 4, 9:42 PM. Reasons: amount up 60%, edited outside business hours."

Keep points and thresholds in `detector.config.ts`. Add an admin **Re-scan** button that runs the detector over existing audit entries, so a missed flag can be recovered.

---

## 8. Pages and Routes

| Route                | Access | Purpose                                                             |
| -------------------- | ------ | ------------------------------------------------------------------- |
| `/login`             | Public | Sign in                                                             |
| `/dashboard`         | Admin  | Totals, open flags, recent activity, risk breakdown                 |
| `/transactions`      | Both   | List, search, filter; add and edit                                  |
| `/transactions/[id]` | Both   | Detail plus that transaction's change history                       |
| `/audit`             | Admin  | Full audit trail with filters (user, action, date) and Verify Chain |
| `/flags`             | Admin  | Flagged items; review, dismiss, add note                            |
| `/reports`           | Admin  | Audit report summary; print or export CSV                           |
| `/users`             | Admin  | Create employee accounts                                            |

`middleware.ts` refreshes the Supabase session and redirects unauthenticated users. Each action re-checks the role.

---

## 9. Folder Structure

```
ledgerlock/
├─ supabase/
│  ├─ migrations/
│  │  ├─ 001_schema.sql          # tables and enums
│  │  ├─ 002_rls.sql             # policies and is_admin()
│  │  ├─ 003_audit_triggers.sql  # audit + hash chain + immutability
│  │  └─ 004_verify_chain.sql
│  └─ seed.sql                   # demo data
├─ src/
│  ├─ app/
│  │  ├─ (auth)/login/page.tsx
│  │  ├─ (app)/
│  │  │  ├─ dashboard/page.tsx
│  │  │  ├─ transactions/page.tsx
│  │  │  ├─ transactions/[id]/page.tsx
│  │  │  ├─ audit/page.tsx
│  │  │  ├─ flags/page.tsx
│  │  │  ├─ reports/page.tsx
│  │  │  └─ users/page.tsx
│  │  └─ layout.tsx
│  ├─ actions/                   # Server Actions: auth, transactions, flags, users
│  ├─ lib/
│  │  ├─ supabase/
│  │  │  ├─ server.ts            # server client (user session)
│  │  │  ├─ browser.ts           # browser client
│  │  │  └─ admin.ts             # service-role client (server only)
│  │  ├─ auth.ts                 # getUser(), requireRole()
│  │  ├─ detector.ts             # pure scoring function
│  │  ├─ detector.config.ts
│  │  ├─ money.ts                # centavos <-> ₱
│  │  └─ validators.ts           # Zod schemas
│  ├─ types/database.ts          # generated by supabase gen types
│  ├─ components/
│  └─ middleware.ts
├─ tests/
│  └─ detector.test.ts
├─ .env.local                    # never committed
└─ plan.md
```

---

## 10. Environment Variables

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=      # server only, never exposed to the browser
```

The service role key bypasses RLS. Use it **only** in `lib/supabase/admin.ts`, called from Server Actions (creating users, inserting flags). Never prefix it with `NEXT_PUBLIC_`.

---

## 11. Build Phases

### Phase 0 — Setup

- [ ] Create Supabase project; note URL and keys
- [x] `npx create-next-app@latest` (TypeScript, Tailwind, App Router, `src/`)
- [x] Install `@supabase/supabase-js`, `@supabase/ssr`, Zod, Vitest
- [x] Install Supabase CLI, `supabase init`, link to the project (CLI + `supabase init` done; `supabase link` pending project ref)
- [x] Set up `.env.local` and `.gitignore`

### Phase 1 — Schema, RLS, Auth

- [x] Migration 001: tables and enums
- [x] `profiles` auto-create trigger on `auth.users`
- [x] Migration 002: RLS policies and `is_admin()`
- [ ] Create admin and two employee users; set the admin's role (`scripts/seed-users.mjs` ready; run after `supabase db push`)
- [x] Login page, logout, `middleware.ts`, `requireRole()` (using Next.js 16 `src/proxy.ts` + `/signup` added)
- [x] Generate types with `supabase gen types` (`src/types/database.ts` defined; `npm run db:types` ready after link)

### Phase 2 — Transactions

- [x] Transaction list with search and filter
- [x] Add form (Zod validated, amount converted to centavos)
- [x] Edit form
- [x] Soft delete with confirmation

### Phase 3 — Audit Trail

- [x] Migration 003: audit triggers, hash chain, immutability, revokes
- [ ] Confirm every insert, update, and delete creates an entry (verify against live Supabase DB)
- [x] Transaction detail page with history (old vs. new highlighted)
- [x] `/audit` page with filters
- [x] Migration 004: `verify_audit_chain()` and the Verify Chain button

### Phase 4 — Change Detector

- [x] Build `detector.ts` plus config
- [x] Run it after each change and insert `flags`
- [x] Flags page: review, dismiss, add note
- [x] Re-scan button
- [x] Unit tests for every rule

### Phase 5 — Dashboard, Users, Reports

- [x] Dashboard cards: income, expenses, open flags, changes this week
- [x] Chart: flags by risk level; recent activity feed
- [x] Admin creates employee accounts via `supabase.auth.admin.createUser`
- [x] Audit report with print styles and CSV export

### Phase 6 — Deploy and Defense Prep

- [ ] Deploy to Vercel; add the three environment variables
- [ ] Set Supabase Auth site URL and redirect URLs to the Vercel domain
- [x] Seed realistic demo scenario (`scripts/seed-demo.mjs` and `supabase/seed.sql` ready)
- [ ] Test the tamper demo (see section 12 and `docs/tamper-demo.sql`)
- [x] README with screenshots; defense talking points (`README.md` + `docs/defense.md`)

---

## 12. Demo Script for Defense

1. Log in as **Employee A**, add _Office Supplies ₱5,000_.
2. Log in as **Employee B**, edit it to ₱8,000 late at night.
3. Log in as **Admin**: the dashboard shows a new flag with the reason in plain language.
4. Open the transaction: original and modified values side by side.
5. Delete a transaction as an employee; show it still appears in the audit trail.
6. Try to change an audit row from the app or Supabase's API: it is blocked.
7. As project owner, edit an `audit_logs` row directly in the Supabase SQL editor (temporarily disable the immutability trigger), then click **Verify Chain** and show it pinpointing the broken entry.

---

## 13. Security Checklist

- [ ] RLS enabled on every table
- [ ] No policy allows client inserts, updates, or deletes on `audit_logs`
- [ ] `role` cannot be changed from the client
- [ ] Service role key only on the server, never in client code or Git
- [ ] Role check inside every Server Action
- [ ] All inputs validated with Zod
- [ ] Supabase Auth redirect URLs limited to your real domains
- [ ] Test RLS by trying forbidden actions as an employee

---

## 14. Mapping to BSAIS Concepts

| LedgerLock feature                | Concept                                    |
| --------------------------------- | ------------------------------------------ |
| Audit trail                       | Audit trail and evidence                   |
| RLS and role-based permissions    | Authorization and access control           |
| Employee vs. admin separation     | Segregation of duties                      |
| Change Detector                   | Detective controls and exception reporting |
| Hash-chained log                  | Data integrity and non-repudiation         |
| Database triggers writing the log | Controls that cannot be bypassed by users  |
| Flag review workflow              | Management review and internal control     |

---

## 15. Statement of Originality (draft)

> LedgerLock is an affordable, explainable audit trail system for small businesses that cannot afford enterprise accounting software. Unlike standard logging, it records changes at the database level, protects them with a tamper-evident hash chain, and uses a rule-based detector that scores suspicious activity and explains each flag in plain language.

---

## 16. Risks and Mitigations

| Risk                                                      | Mitigation                                                                             |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Free Supabase projects pause after a period of inactivity | Open the project and wake it before the defense; keep a local demo recording as backup |
| RLS misconfiguration exposes data                         | Test every policy as each role; keep policies in migrations                            |
| Service role key leak                                     | Server-only usage, no `NEXT_PUBLIC_` prefix, never committed                           |
| Hash mismatch from timezone or JSON formatting            | Hash only fixed UTC strings and `jsonb::text`, and test verify on fresh data           |
| False positives from detector                             | Configurable rules; flags say "review," never "fraud"                                  |
| Scope creep                                               | Finish Phases 1–4 first; 5–6 are bonus                                                 |

---

## 17. Definition of Done

- [ ] Admin and Employee log in with correct permissions, enforced by RLS
- [ ] Every create, edit, and delete produces an audit entry, even via direct API calls
- [ ] Original and modified values are visible in the history
- [ ] Detector flags the core scenarios with plain-language reasons
- [ ] Audit log cannot be edited or deleted through the app or the API
- [ ] Verify Chain detects a manually tampered entry
- [ ] Detector unit tests pass
- [ ] Deployed on Vercel with working Supabase Auth
- [ ] README and demo data ready
