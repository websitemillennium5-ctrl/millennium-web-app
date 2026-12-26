-- Identity numbers on the admission form, printed on the sheet for the student's file. Like the rest of the
-- table they are readable by staff only (RLS from 0032) and are never put in the notification email.
alter table public.admissions
  add column aadhaar_no text check (aadhaar_no ~ '^\d{12}$'),
  add column pan_no     text check (pan_no ~ '^[A-Z]{5}\d{4}[A-Z]$');
