-- Admission forms filled in on the public site (/admissions/apply). Staff open each one on the admin Admissions
-- page and print it for the student's file, where the student and the academy sign it. Rows are written by a
-- Server Action with the service-role key, so there is no public insert policy; only staff can read or delete.

create table public.admissions (
  id              uuid primary key default gen_random_uuid(),
  form_no         bigint generated always as identity,   -- printed on the form as ADM-0001
  course          text not null,                         -- course title from src/lib/site.ts
  full_name       text not null,
  date_of_birth   date,
  gender          text check (gender in ('female', 'male', 'other')),
  phone           text not null,
  alt_phone       text,
  email           text,
  father_name     text,
  mother_name     text,
  guardian_phone  text,
  address         text,
  city            text,
  state           text,
  pincode         text,
  height_cm       numeric(4, 1),
  -- [{ "level": "10th" | "12th" | "Graduation", "board": text, "year": text, "marks": text }]
  education       jsonb not null default '[]'::jsonb,
  experience      text,
  heard_from      text,
  created_at      timestamptz not null default now()
);

create unique index admissions_form_no_idx on public.admissions (form_no);
create index admissions_created_idx on public.admissions (created_at desc);

alter table public.admissions enable row level security;

create policy "staff read admissions" on public.admissions for select to authenticated using ((select public.is_staff()));
create policy "staff delete admissions" on public.admissions for delete to authenticated using ((select public.is_staff()));
