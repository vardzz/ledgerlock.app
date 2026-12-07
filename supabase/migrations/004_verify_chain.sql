-- 004_verify_chain.sql: Admin-only hash chain verification function

create or replace function public.verify_audit_chain()
returns table (
  intact boolean,
  total_entries bigint,
  broken_seq bigint,
  reason text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row record;
  v_expected_prev text := 'GENESIS';
  v_expected_hash text;
  v_count bigint := 0;
begin
  if not public.is_admin() then
    raise exception 'Admin access required to verify audit chain';
  end if;

  for v_row in
    select
      al.seq,
      al.transaction_id,
      al.action,
      al.user_id,
      al.old_value,
      al.new_value,
      al.prev_hash,
      al.hash,
      al.created_at
    from public.audit_logs al
    order by al.seq asc
  loop
    v_count := v_count + 1;

    if v_row.prev_hash is distinct from v_expected_prev then
      intact := false;
      total_entries := v_count;
      broken_seq := v_row.seq;
      reason := 'prev_hash mismatch';
      return next;
      return;
    end if;

    v_expected_hash := public.compute_audit_hash(
      v_row.prev_hash,
      v_row.transaction_id,
      v_row.action,
      v_row.user_id,
      v_row.old_value,
      v_row.new_value,
      v_row.created_at
    );

    if v_row.hash is distinct from v_expected_hash then
      intact := false;
      total_entries := v_count;
      broken_seq := v_row.seq;
      reason := 'hash mismatch';
      return next;
      return;
    end if;

    v_expected_prev := v_row.hash;
  end loop;

  intact := true;
  total_entries := v_count;
  broken_seq := null;
  reason := null;
  return next;
end;
$$;
