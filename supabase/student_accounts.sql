
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check
  check (role in ('admin', 'sekretaris', 'bendahara', 'siswa'));

alter table public.profiles add column if not exists full_name text;
alter table public.profiles add column if not exists absen integer;
alter table public.profiles add column if not exists gender text check (gender in ('L', 'P'));
alter table public.profiles add column if not exists contact_email text;
alter table public.profiles add column if not exists bio text;
alter table public.profiles add column if not exists instagram text;
alter table public.profiles add column if not exists github text;

