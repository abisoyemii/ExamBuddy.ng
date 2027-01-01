-- Teacher referral codes. Run once in Supabase: SQL Editor > New query > paste > Run.
create table if not exists public.teachers (
  code text primary key default upper(substr(md5(gen_random_uuid()::text), 1, 6)) check (code = upper(code)),
  teacher_name text not null,
  school text not null,
  phone text,
  already_paid_naira integer not null default 0,
  created_at timestamptz not null default now()
);
-- No policies: students cannot read this table. You manage it in the Supabase dashboard.
alter table public.teachers enable row level security;

alter table public.payments add column if not exists ref_code text;

-- One line per teacher. A student counts once, on their first payment only.
create or replace view public.teacher_report with (security_invoker = true) as
with first_payment as (
  select distinct on (user_id) user_id, ref_code from public.payments order by user_id, created_at
)
select t.teacher_name, t.school, t.phone, t.code,
  'https://www.exambuddy.com.ng/upgrade/?ref=' || t.code as link,
  count(f.user_id) as paid_students,
  count(f.user_id) * 500 as earned_naira,
  count(f.user_id) * 500 - t.already_paid_naira as you_owe_naira
from public.teachers t
left join first_payment f on f.ref_code = t.code
group by t.code;
revoke all on public.teacher_report from anon, authenticated;
