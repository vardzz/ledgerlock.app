-- LedgerLock Tamper-Detection Demo (Defense Script Step 7)
-- Run in the Supabase SQL Editor as project owner ONLY during the live tamper demo.

-- 1. Inspect the latest audit_logs entries to pick a target seq (e.g. seq = 1)
select seq, transaction_id, action, prev_hash, hash
from public.audit_logs
order by seq asc
limit 10;

-- 2. Temporarily disable the immutability trigger so the project owner can simulate
--    unauthorized direct database tampering (bypassing the app & RLS).
alter table public.audit_logs disable trigger audit_logs_prevent_update_delete;

-- 3. Tamper with new_value on entry #1 without updating its SHA-256 hash
update public.audit_logs
set new_value = jsonb_set(new_value, '{amount}', '100'::jsonb)
where seq = 1;

-- 4. Re-enable the immutability trigger
alter table public.audit_logs enable trigger audit_logs_prevent_update_delete;

-- 5. Now open /audit as Admin and click "Verify chain":
--    It will report: "Tampering detected at entry #1."

-- 6. (Optional) To restore after the demo, check your original snapshot or re-seed.
