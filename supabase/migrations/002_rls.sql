-- 002_rls.sql: Row Level Security policies, is_admin() helper, and role protection

-- Enable RLS on every table
alter table public.profiles enable row level security;
alter table public.transactions enable row level security;
alter table public.audit_logs enable row level security;
alter table public.flags enable row level security;

-- Helper function so policies stay concise and avoid recursive RLS lookups
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- Revoke direct delete on transactions and audit_logs from client roles
revoke delete on public.transactions from anon, authenticated;
revoke insert, update, delete, truncate on public.audit_logs from anon, authenticated;

-- Prevent clients from changing profile roles via PostgREST
create or replace function public.prevent_profile_role_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     and coalesce(current_setting('request.jwt.claim.role', true), '') in ('anon', 'authenticated') then
    raise exception 'Changing role from client is not permitted';
  end if;
  return new;
end;
$$;

create trigger profiles_prevent_role_change
  before update on public.profiles
  for each row
  execute function public.prevent_profile_role_change();

-- ============================================================
-- profiles policies
-- ============================================================
create policy "Users can view own profile or admins view all"
  on public.profiles
  for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

create policy "Users can update own full_name"
  on public.profiles
  for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- ============================================================
-- transactions policies
-- ============================================================
create policy "Authenticated users can view transactions"
  on public.transactions
  for select
  to authenticated
  using (true);

create policy "Authenticated users can insert own transactions"
  on public.transactions
  for insert
  to authenticated
  with check (created_by = auth.uid());

create policy "Creators or admins can update transactions"
  on public.transactions
  for update
  to authenticated
  using (created_by = auth.uid() or public.is_admin())
  with check (created_by = auth.uid() or public.is_admin());

-- ============================================================
-- audit_logs policies (select for admins only; triggers write)
-- ============================================================
create policy "Admins can view audit logs"
  on public.audit_logs
  for select
  to authenticated
  using (public.is_admin());

-- ============================================================
-- flags policies (select and update for admins only; service role inserts)
-- ============================================================
create policy "Admins can view flags"
  on public.flags
  for select
  to authenticated
  using (public.is_admin());

create policy "Admins can update flags"
  on public.flags
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
