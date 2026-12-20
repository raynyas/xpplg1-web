
create table if not exists public.login_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  device_label text not null,
  user_agent text,
  last_seen timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (user_id, device_label)
);

create index if not exists login_sessions_user_idx
  on public.login_sessions (user_id, last_seen desc);

alter table public.login_sessions enable row level security;

create policy "login_sessions: user baca sendiri"
  on public.login_sessions for select to authenticated
  using (user_id = auth.uid());

create policy "login_sessions: user catat sendiri"
  on public.login_sessions for insert to authenticated
  with check (user_id = auth.uid());

create policy "login_sessions: user perbarui sendiri"
  on public.login_sessions for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "login_sessions: admin baca semua"
  on public.login_sessions for select to authenticated
  using (public.is_admin());

create policy "login_sessions: admin hapus"
  on public.login_sessions for delete to authenticated
  using (public.is_admin());


