-- Run once in Supabase: SQL Editor > New query > paste > Run.
create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  paid_until timestamptz not null
);
create table if not exists public.payments (
  reference text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  amount_kobo integer not null,
  created_at timestamptz not null default now()
);
alter table public.subscriptions enable row level security;
alter table public.payments enable row level security;

-- Students may only READ their own rows. Only the payment function can write.
drop policy if exists "read own subscription" on public.subscriptions;
create policy "read own subscription" on public.subscriptions for select using (auth.uid() = user_id);
drop policy if exists "read own payments" on public.payments;
create policy "read own payments" on public.payments for select using (auth.uid() = user_id);

-- Adds 3 months once per payment reference, even if Paystack reports it twice.
create or replace function public.grant_access(p_reference text, p_user uuid, p_amount integer)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into payments(reference, user_id, amount_kobo) values (p_reference, p_user, p_amount)
  on conflict (reference) do nothing;
  if not found then return; end if;
  insert into subscriptions(user_id, paid_until) values (p_user, now() + interval '3 months')
  on conflict (user_id) do update
    set paid_until = greatest(subscriptions.paid_until, now()) + interval '3 months';
end $$;
revoke all on function public.grant_access(text, uuid, integer) from public, anon, authenticated;
grant execute on function public.grant_access(text, uuid, integer) to service_role;
