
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

create or replace view public.students_public as
select id, full_name, absen, role, bio, instagram, github
from public.profiles
where full_name is not null and role <> 'admin';

revoke all on public.students_public from anon;
grant select on public.students_public to authenticated;

