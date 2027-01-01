-- Run once in Supabase: SQL Editor > New query > paste > Run.
create table if not exists public.preploom_subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  paid_until timestamptz not null
);
create table if not exists public.preploom_payments (
  reference text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  amount_kobo integer not null,
  created_at timestamptz not null default now()
);
alter table public.preploom_subscriptions enable row level security;
alter table public.preploom_payments enable row level security;

-- Students may only READ their own rows. Only the payment function can write.
drop policy if exists "read own subscription" on public.preploom_subscriptions;
create policy "read own subscription" on public.preploom_subscriptions for select using (auth.uid() = user_id);
drop policy if exists "read own payments" on public.preploom_payments;
create policy "read own payments" on public.preploom_payments for select using (auth.uid() = user_id);

-- Adds 3 months once per payment reference, even if Paystack reports it twice.
create or replace function public.grant_preploom_access(p_reference text, p_user uuid, p_amount integer)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into preploom_payments(reference, user_id, amount_kobo) values (p_reference, p_user, p_amount)
  on conflict (reference) do nothing;
  if not found then return; end if;
  insert into preploom_subscriptions(user_id, paid_until) values (p_user, now() + interval '3 months')
  on conflict (user_id) do update
    set paid_until = greatest(preploom_subscriptions.paid_until, now()) + interval '3 months';
end $$;
revoke all on function public.grant_preploom_access(text, uuid, integer) from public, anon, authenticated;
grant execute on function public.grant_preploom_access(text, uuid, integer) to service_role;
