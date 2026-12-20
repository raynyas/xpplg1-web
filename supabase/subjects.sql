-- Tab mata pelajaran untuk halaman Pembelajaran.
-- Jalankan di Supabase SQL Editor setelah content_schema.sql.

create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

alter table public.subjects enable row level security;

drop policy if exists "subjects: baca" on public.subjects;
create policy "subjects: baca" on public.subjects for select to anon, authenticated using (true);

drop policy if exists "subjects: pengurus kelola" on public.subjects;
create policy "subjects: pengurus kelola" on public.subjects for all to authenticated
  using (public.has_any_role(array['admin', 'sekretaris']))
  with check (public.has_any_role(array['admin', 'sekretaris']));
