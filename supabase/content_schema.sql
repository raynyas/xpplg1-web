
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Helper role dari profiles
create or replace function public.current_role()
returns text language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.has_any_role(roles text[])
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select role = any(roles) from public.profiles where id = auth.uid()), false);
$$;

revoke execute on function public.current_role() from public, anon;
revoke execute on function public.has_any_role(text[]) from public, anon;
grant execute on function public.current_role() to authenticated;
grant execute on function public.has_any_role(text[]) to authenticated;

-- Kategori keuangan pada mutasi kas
alter table public.kas_mutations add column if not exists category text not null default 'kas';
alter table public.kas_mutations drop constraint if exists kas_mutations_category_check;
alter table public.kas_mutations
  add constraint kas_mutations_category_check check (category in ('kas', 'poe-ibu', 'udunan'));

-- Pengaturan kelas (satu baris)
create table if not exists public.class_settings (
  id smallint primary key default 1 check (id = 1),
  instagram text not null default '',
  dues_per_month integer not null default 0 check (dues_per_month >= 0),
  poe_ibu_daily integer not null default 1000 check (poe_ibu_daily >= 0),
  wali_name text not null default '',
  wali_detail text not null default '',
  updated_at timestamptz not null default now()
);
insert into public.class_settings (id) values (1) on conflict (id) do nothing;
alter table public.class_settings enable row level security;
drop policy if exists "class_settings: baca" on public.class_settings;
create policy "class_settings: baca" on public.class_settings for select to anon, authenticated using (true);
drop policy if exists "class_settings: admin ubah" on public.class_settings;
create policy "class_settings: admin ubah" on public.class_settings for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop trigger if exists class_settings_touch on public.class_settings;
create trigger class_settings_touch before update on public.class_settings
  for each row execute function public.touch_updated_at();

-- Jadwal pelajaran
create table if not exists public.schedule_entries (
  id uuid primary key default gen_random_uuid(),
  day smallint not null check (day between 1 and 5),
  start_time time not null,
  end_time time not null,
  subject text not null,
  teacher text not null default '',
  room text not null default '',
  kind text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_time > start_time)
);
create index if not exists schedule_entries_day_idx on public.schedule_entries (day, start_time);
alter table public.schedule_entries enable row level security;
drop policy if exists "schedule: baca" on public.schedule_entries;
create policy "schedule: baca" on public.schedule_entries for select to anon, authenticated using (true);
drop policy if exists "schedule: pengurus kelola" on public.schedule_entries;
create policy "schedule: pengurus kelola" on public.schedule_entries for all to authenticated
  using (public.has_any_role(array['admin', 'sekretaris']))
  with check (public.has_any_role(array['admin', 'sekretaris']));
drop trigger if exists schedule_entries_touch on public.schedule_entries;
create trigger schedule_entries_touch before update on public.schedule_entries
  for each row execute function public.touch_updated_at();

-- Struktur kelas (jabatan inti dan seksi)
create table if not exists public.structure_roles (
  id uuid primary key default gen_random_uuid(),
  section text not null check (section in ('inti', 'seksi')),
  role text not null,
  absen integer,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.structure_roles enable row level security;
drop policy if exists "structure: baca" on public.structure_roles;
create policy "structure: baca" on public.structure_roles for select to anon, authenticated using (true);
drop policy if exists "structure: pengurus kelola" on public.structure_roles;
create policy "structure: pengurus kelola" on public.structure_roles for all to authenticated
  using (public.has_any_role(array['admin', 'sekretaris']))
  with check (public.has_any_role(array['admin', 'sekretaris']));

-- Pengumuman dan notifikasi
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'pengumuman' check (type in ('pengumuman', 'notifikasi')),
  title text not null,
  body text not null,
  date date not null default current_date,
  pinned boolean not null default false,
  active boolean not null default true,
  author text not null default 'Admin',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists announcements_date_idx on public.announcements (date desc);
alter table public.announcements enable row level security;
drop policy if exists "announcements: baca" on public.announcements;
create policy "announcements: baca" on public.announcements for select to anon, authenticated using (true);
drop policy if exists "announcements: pengurus kelola" on public.announcements;
create policy "announcements: pengurus kelola" on public.announcements for all to authenticated
  using (public.has_any_role(array['admin', 'sekretaris']))
  with check (public.has_any_role(array['admin', 'sekretaris']));
drop trigger if exists announcements_touch on public.announcements;
create trigger announcements_touch before update on public.announcements
  for each row execute function public.touch_updated_at();

-- Status selesai tugas per akun
create table if not exists public.task_completions (
  task_id uuid not null references public.tasks (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (task_id, user_id)
);
alter table public.task_completions enable row level security;
drop policy if exists "task_completions: sendiri" on public.task_completions;
create policy "task_completions: sendiri" on public.task_completions for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "task_completions: admin baca" on public.task_completions;
create policy "task_completions: admin baca" on public.task_completions for select to authenticated
  using (public.is_admin());

-- Menfess
create table if not exists public.menfess_messages (
  id uuid primary key default gen_random_uuid(),
  text text not null check (char_length(text) between 5 and 500),
  created_at timestamptz not null default now()
);
alter table public.menfess_messages enable row level security;
drop policy if exists "menfess: baca" on public.menfess_messages;
create policy "menfess: baca" on public.menfess_messages for select to anon, authenticated using (true);
drop policy if exists "menfess: kirim" on public.menfess_messages;
create policy "menfess: kirim" on public.menfess_messages for insert to authenticated with check (true);
drop policy if exists "menfess: admin hapus" on public.menfess_messages;
create policy "menfess: admin hapus" on public.menfess_messages for delete to authenticated
  using (public.is_admin());

-- Penulisan konten oleh pengurus (Sekretaris) pada tabel lama
drop policy if exists "tasks: admin kelola" on public.tasks;
create policy "tasks: pengurus kelola" on public.tasks for all to authenticated
  using (public.has_any_role(array['admin', 'sekretaris']))
  with check (public.has_any_role(array['admin', 'sekretaris']));

drop policy if exists "materials: admin kelola" on public.materials;
create policy "materials: pengurus kelola" on public.materials for all to authenticated
  using (public.has_any_role(array['admin', 'sekretaris']))
  with check (public.has_any_role(array['admin', 'sekretaris']));

drop policy if exists "attendance: admin kelola" on public.attendance;
create policy "attendance: pengurus kelola" on public.attendance for all to authenticated
  using (public.has_any_role(array['admin', 'sekretaris']))
  with check (public.has_any_role(array['admin', 'sekretaris']));

drop policy if exists "gallery_albums: admin kelola" on public.gallery_albums;
create policy "gallery_albums: pengurus kelola" on public.gallery_albums for all to authenticated
  using (public.has_any_role(array['admin', 'sekretaris']))
  with check (public.has_any_role(array['admin', 'sekretaris']));

drop policy if exists "gallery_items: admin kelola" on public.gallery_items;
create policy "gallery_items: pengurus kelola" on public.gallery_items for all to authenticated
  using (public.has_any_role(array['admin', 'sekretaris']))
  with check (public.has_any_role(array['admin', 'sekretaris']));

-- Kas dikelola admin dan bendahara
drop policy if exists "kas_mutations: admin kelola" on public.kas_mutations;
create policy "kas_mutations: bendahara kelola" on public.kas_mutations for all to authenticated
  using (public.has_any_role(array['admin', 'bendahara']))
  with check (public.has_any_role(array['admin', 'bendahara']));

drop policy if exists "kas_payments: admin kelola" on public.kas_payments;
create policy "kas_payments: bendahara kelola" on public.kas_payments for all to authenticated
  using (public.has_any_role(array['admin', 'bendahara']))
  with check (public.has_any_role(array['admin', 'bendahara']));

-- Verifikasi:
-- select tablename from pg_tables where schemaname = 'public' order by 1;
-- select role, count(*) from public.profiles group by role;
