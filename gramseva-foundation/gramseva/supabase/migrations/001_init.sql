-- GramSeva core schema. Run in Supabase SQL editor or `supabase db push`.
create type app_role as enum ('citizen','admin','superadmin');
create table profiles(
  id uuid primary key references auth.users on delete cascade,
  full_name text check (char_length(full_name) <= 100),
  mobile text check (mobile ~ '^[6-9][0-9]{9}$'),
  role app_role not null default 'citizen',
  created_at timestamptz not null default now());
create function is_staff() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from profiles where id=auth.uid() and role in ('admin','superadmin')) $$;
create function handle_new_user() returns trigger language plpgsql security definer set search_path=public as
$$ begin insert into profiles(id) values(new.id); return new; end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();
create table government_schemes(
  id bigint generated always as identity primary key, slug text unique not null,
  name_en text not null, name_hi text, name_mr text,
  summary_en text not null, summary_hi text, summary_mr text,
  eligibility text, documents text, how_to_apply text, official_url text,
  verified boolean not null default false, is_published boolean not null default true,
  created_at timestamptz not null default now());
create table scholarships(
  id bigint generated always as identity primary key, name text not null, provider text, details text,
  eligibility text, deadline date, official_url text, is_published boolean not null default true,
  created_at timestamptz not null default now());
create table announcements(
  id bigint generated always as identity primary key, title text not null, body text not null,
  is_published boolean not null default true, created_at timestamptz not null default now());
create sequence complaint_seq;
create table complaints(
  id bigint generated always as identity primary key,
  ref text unique not null default ('GS-' || to_char(now(),'YYYY') || '-' || lpad(nextval('complaint_seq')::text,5,'0')),
  user_id uuid references profiles(id) on delete set null,
  name text not null, mobile text not null check (mobile ~ '^[6-9][0-9]{9}$'),
  category text not null, description text not null check (char_length(description) between 10 and 1000),
  status text not null default 'pending' check (status in ('pending','in_progress','resolved','rejected')),
  remark text, created_at timestamptz not null default now());
create index on complaints(user_id); create index on complaints(status);
create table service_applications(
  id bigint generated always as identity primary key, user_id uuid not null references profiles(id) on delete cascade,
  service text not null, details jsonb not null default '{}', status text not null default 'pending'
  check (status in ('pending','approved','rejected')), remark text, created_at timestamptz not null default now());
create table audit_logs(id bigint generated always as identity primary key, actor uuid, action text not null, at timestamptz not null default now());
alter table profiles enable row level security; alter table government_schemes enable row level security;
alter table scholarships enable row level security; alter table announcements enable row level security;
alter table complaints enable row level security; alter table service_applications enable row level security;
alter table audit_logs enable row level security;
-- Citizens may edit only name and mobile (never role).
revoke update on profiles from authenticated; grant update(full_name, mobile) on profiles to authenticated;
create policy "own profile read" on profiles for select using (id = auth.uid() or is_staff());
create policy "own profile update" on profiles for update using (id = auth.uid());
create policy "public read schemes" on government_schemes for select using (is_published or is_staff());
create policy "staff write schemes" on government_schemes for all using (is_staff()) with check (is_staff());
create policy "public read scholarships" on scholarships for select using (is_published or is_staff());
create policy "staff write scholarships" on scholarships for all using (is_staff()) with check (is_staff());
create policy "public read announcements" on announcements for select using (is_published or is_staff());
create policy "staff write announcements" on announcements for all using (is_staff()) with check (is_staff());
create policy "own complaints" on complaints for select using (user_id = auth.uid() or is_staff());
create policy "staff update complaints" on complaints for update using (is_staff());
create policy "own applications" on service_applications for select using (user_id = auth.uid() or is_staff());
create policy "citizen apply" on service_applications for insert with check (user_id = auth.uid());
create policy "staff update applications" on service_applications for update using (is_staff());
create policy "staff read audit" on audit_logs for select using (is_staff());
-- SAMPLE data (not verified). Admin must check each scheme on the official portal before verifying.
insert into government_schemes(slug,name_en,name_hi,name_mr,summary_en,summary_hi,summary_mr,official_url) values
('pm-kisan','PM-KISAN','पीएम-किसान','पीएम-किसान','Income support for farmer families.','किसान परिवारों के लिए आय सहायता।','शेतकरी कुटुंबांसाठी उत्पन्न मदत.','https://pmkisan.gov.in'),
('mgnrega','MGNREGA','मनरेगा','मनरेगा','Wage employment guarantee for rural households.','ग्रामीण परिवारों के लिए मजदूरी रोजगार गारंटी।','ग्रामीण कुटुंबांसाठी मजुरी रोजगार हमी.','https://nrega.nic.in'),
('pmjay','Ayushman Bharat (PM-JAY)','आयुष्मान भारत','आयुष्मान भारत','Health cover for eligible families.','पात्र परिवारों के लिए स्वास्थ्य बीमा।','पात्र कुटुंबांसाठी आरोग्य विमा.','https://pmjay.gov.in');
