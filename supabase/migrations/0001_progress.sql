-- Ohmnia v1.1 : sauvegarde en ligne du profil et de la progression.
-- Une ligne par utilisateur ; chacun ne peut lire et écrire que la sienne.

create table if not exists public.progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.progress enable row level security;

drop policy if exists "Lire sa progression" on public.progress;
create policy "Lire sa progression" on public.progress
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Créer sa progression" on public.progress;
create policy "Créer sa progression" on public.progress
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Modifier sa progression" on public.progress;
create policy "Modifier sa progression" on public.progress
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on public.progress from anon;
grant select, insert, update on public.progress to authenticated;
