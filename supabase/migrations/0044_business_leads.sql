-- "Are you a business?" enquiries from the website pop-up. The owner is emailed each one; the row is the
-- record if email fails. Only the server (service role) reads or writes it.
create table if not exists public.business_leads (
  id bigserial primary key,
  name text not null check (char_length(name) between 2 and 80),
  business text not null check (char_length(business) between 2 and 120),
  kind text not null check (kind in ('HOTEL', 'LAUNDRY', 'PG', 'OTHER')),
  phone text not null,
  email text,
  city text,
  message text,
  created_at timestamptz not null default now()
);
alter table public.business_leads enable row level security; -- no policies: clients get nothing
revoke all on public.business_leads from anon, authenticated;

-- the owner switches the website pop-up on and off from the owner dashboard
alter table public.platform_settings add column if not exists leads_popup boolean not null default true;
