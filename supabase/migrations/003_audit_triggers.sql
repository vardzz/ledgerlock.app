-- 003_audit_triggers.sql: Database-level audit trail, SHA-256 hash chain, and immutability

create extension if not exists pgcrypto with schema extensions;

-- Canonical hash computation shared by the insert trigger and verify_audit_chain()
create or replace function public.compute_audit_hash(
  p_prev_hash text,
  p_transaction_id uuid,
  p_action public.audit_action,
  p_user_id uuid,
  p_old_value jsonb,
  p_new_value jsonb,
  p_created_at timestamptz
)
returns text
language sql
immutable
set search_path = public, extensions
as $$
  select encode(
    extensions.digest(
      convert_to(
        concat_ws(
          '|',
          p_prev_hash,
          p_transaction_id::text,
          p_action::text,
          p_user_id::text,
          coalesce(p_old_value::text, 'NULL'),
          coalesce(p_new_value::text, 'NULL'),
          to_char(p_created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')
        ),
        'UTF8'
      ),
      'sha256'
    ),
    'hex'
  );
$$;

-- Bump version, updated_at, and updated_by before any update on transactions
create or replace function public.transactions_before_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.version := old.version + 1;
  new.updated_at := now();
  new.updated_by := coalesce(auth.uid(), new.updated_by, old.updated_by, old.created_by);
  return new;
end;
$$;

create trigger transactions_before_update_trigger
  before update on public.transactions
  for each row
  execute function public.transactions_before_update();

-- Record create, update, and soft-delete events in audit_logs
create or replace function public.log_transaction_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_action public.audit_action;
  v_user_id uuid;
  v_old_value jsonb;
  v_new_value jsonb;
begin
  if (tg_op = 'INSERT') then
    v_action := 'create';
    v_user_id := coalesce(auth.uid(), new.created_by);
    v_old_value := null;
    v_new_value := to_jsonb(new);
  elsif (tg_op = 'UPDATE') then
    if (old.is_deleted = false and new.is_deleted = true) then
      v_action := 'delete';
    else
      v_action := 'update';
    end if;
    v_user_id := coalesce(auth.uid(), new.updated_by, old.created_by);
    v_old_value := to_jsonb(old);
    v_new_value := to_jsonb(new);
  else
    return null;
  end if;

  insert into public.audit_logs (
    transaction_id,
    action,
    user_id,
    old_value,
    new_value,
    prev_hash,
    hash
  )
  values (
    new.id,
    v_action,
    v_user_id,
    v_old_value,
    v_new_value,
    '',
    ''
  );

  return new;
end;
$$;

create trigger transactions_audit_insert
  after insert on public.transactions
  for each row
  execute function public.log_transaction_change();

create trigger transactions_audit_update
  after update on public.transactions
  for each row
  execute function public.log_transaction_change();

-- Populate prev_hash and SHA-256 hash atomically on audit_logs insert
create or replace function public.audit_logs_set_hash()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_prev_hash text;
begin
  perform pg_advisory_xact_lock(hashtext('public.audit_logs_hash_chain'));

  select al.hash
  into v_prev_hash
  from public.audit_logs al
  order by al.seq desc
  limit 1;

  v_prev_hash := coalesce(v_prev_hash, 'GENESIS');
  new.created_at := coalesce(new.created_at, now());
  new.prev_hash := v_prev_hash;
  new.hash := public.compute_audit_hash(
    v_prev_hash,
    new.transaction_id,
    new.action,
    new.user_id,
    new.old_value,
    new.new_value,
    new.created_at
  );

  return new;
end;
$$;

create trigger audit_logs_before_insert_hash
  before insert on public.audit_logs
  for each row
  execute function public.audit_logs_set_hash();

-- Enforce immutability: nobody can update or delete audit_logs rows
create or replace function public.prevent_audit_log_mutation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  raise exception 'audit_logs is immutable and cannot be updated or deleted';
end;
$$;

create trigger audit_logs_prevent_update_delete
  before update or delete on public.audit_logs
  for each row
  execute function public.prevent_audit_log_mutation();

revoke insert, update, delete, truncate on public.audit_logs from anon, authenticated;
