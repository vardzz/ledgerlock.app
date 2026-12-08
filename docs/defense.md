# LedgerLock — Defense Talking Points & Demo Script

## Statement of Originality

> LedgerLock is an affordable, explainable audit trail system for small businesses that cannot afford enterprise accounting software. Unlike standard logging, it records changes at the database level, protects them with a tamper-evident hash chain, and uses a rule-based detector that scores suspicious activity and explains each flag in plain language.

---

## Mapping to BSAIS Concepts

| LedgerLock Feature | BSAIS / Internal Control Concept |
| --- | --- |
| Append-only `audit_logs` | Audit trail and documentary evidence |
| RLS + role-based Server Actions | Authorization and access control |
| Employee vs. Admin separation | Segregation of duties |
| Rule-based Change Detector | Detective controls and exception reporting |
| SHA-256 hash-chained log | Data integrity and non-repudiation |
| PostgreSQL triggers writing the log | Preventive/detective controls that cannot be bypassed by app users |
| Flag review workflow (`Open` → `Reviewed` / `Dismissed`) | Management review and internal control |

---

## Live Demo Script (7 Steps)

1. **Create entry as Employee A:**
   Sign in as `employee1@ledgerlock.local` and add *Office Supplies* for `₱5,000.00`.
2. **Modify entry as Employee B:**
   Sign in as `employee2@ledgerlock.local` (or Admin) and edit *Office Supplies* to `₱8,000.00` (if done outside 8 AM–6 PM `Asia/Manila`, off-hours also triggers).
3. **Inspect flag as Admin:**
   Sign in as `admin@ledgerlock.local`. Open `/dashboard` and `/flags` to show the plain-language flag reason and score.
4. **Side-by-side diff:**
   Open the *Office Supplies* transaction detail page (`/transactions/[id]`) to show Original (`₱5,000.00`) vs. Modified (`₱8,000.00`) side by side.
5. **Soft delete preservation:**
   Soft-delete a transaction as Employee A and show it remains visible in `/transactions` (marked `Deleted`) and in `/audit`.
6. **Immutability enforcement:**
   Point out that `audit_logs` has no update/delete UI, no client RLS policies, `REVOKE UPDATE, DELETE, TRUNCATE`, and a `BEFORE UPDATE OR DELETE` trigger blocking mutations.
7. **Tamper detection (`docs/tamper-demo.sql`):**
   In the Supabase SQL Editor, temporarily disable `audit_logs_prevent_update_delete`, modify one `audit_logs` row, re-enable the trigger, then click **Verify chain** on `/audit` to show LedgerLock pinpointing `"Tampering detected at entry #N."`
