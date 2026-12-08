-- Optional SQL seed for local `supabase db reset` (requires existing auth.users rows)
-- For hosted Supabase projects, use `npm run seed:users` and `npm run seed:demo`.

do $$
declare
  v_emp_a uuid;
  v_emp_b uuid;
  v_office_id uuid;
begin
  select id into v_emp_a from public.profiles where role = 'employee' order by created_at asc limit 1;
  select id into v_emp_b from public.profiles where role = 'employee' and id <> v_emp_a limit 1;

  if v_emp_a is null then
    raise notice 'No employee profiles found; skipping seed.sql';
    return;
  end if;

  if exists (select 1 from public.transactions limit 1) then
    raise notice 'Transactions already exist; skipping seed.sql';
    return;
  end if;

  insert into public.transactions (type, description, amount, category, tx_date, created_by)
  values
    ('income', 'Monthly Retainer — Client Alpha', 4500000, 'Client Revenue', '2026-12-01', v_emp_a),
    ('expense', 'Internet & Utilities', 320000, 'Utilities', '2026-12-02', v_emp_a);

  insert into public.transactions (type, description, amount, category, tx_date, created_by)
  values ('expense', 'Office Supplies', 500000, 'Operations', '2026-12-04', v_emp_a)
  returning id into v_office_id;

  update public.transactions
  set amount = 800000,
      updated_by = coalesce(v_emp_b, v_emp_a)
  where id = v_office_id;
end;
$$;
