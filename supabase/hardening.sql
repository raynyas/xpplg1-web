
alter table public.profiles enable row level security;
alter table public.tasks enable row level security;
alter table public.kas_mutations enable row level security;
alter table public.kas_payments enable row level security;
alter table public.attendance enable row level security;
alter table public.gallery_albums enable row level security;
alter table public.gallery_items enable row level security;
alter table public.materials enable row level security;
alter table public.reset_requests enable row level security;

revoke all on table public.profiles from anon;

do $$
begin
  if exists (select 1 from pg_views where schemaname = 'public' and viewname = 'students_public') then
    execute 'revoke all on public.students_public from anon';
    execute 'grant select on public.students_public to authenticated';
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'reset_requests_message_len') then
    alter table public.reset_requests
      add constraint reset_requests_message_len check (char_length(message) <= 500);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_nisn_format') then
    alter table public.profiles
      add constraint profiles_nisn_format check (nisn ~ '^[0-9]{10}$');
  end if;
end $$;

do $$
begin
  if exists (select 1 from pg_tables where schemaname = 'public' and tablename = 'login_sessions') then
    execute 'revoke all on public.login_sessions from anon';
  end if;
end $$;

drop view if exists public.students_public;

