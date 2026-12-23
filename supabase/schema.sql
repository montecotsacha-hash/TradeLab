-- ─────────────────────────────────────────────────────────────
-- TradeLab — Synchronisation cloud facultative (Supabase)
-- À exécuter dans l'éditeur SQL de votre projet Supabase.
-- ─────────────────────────────────────────────────────────────

create table if not exists public.tradelab_backups (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  schema_version integer not null default 1,
  updated_at timestamptz not null default now()
);

comment on table public.tradelab_backups is
  'Sauvegardes JSON de TradeLab, une ligne par utilisateur authentifié.';

-- Row Level Security : chaque utilisateur ne voit et ne modifie que sa propre sauvegarde.
alter table public.tradelab_backups enable row level security;

drop policy if exists "tradelab_backups_select_own" on public.tradelab_backups;
create policy "tradelab_backups_select_own"
  on public.tradelab_backups
  for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "tradelab_backups_insert_own" on public.tradelab_backups;
create policy "tradelab_backups_insert_own"
  on public.tradelab_backups
  for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "tradelab_backups_update_own" on public.tradelab_backups;
create policy "tradelab_backups_update_own"
  on public.tradelab_backups
  for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "tradelab_backups_delete_own" on public.tradelab_backups;
create policy "tradelab_backups_delete_own"
  on public.tradelab_backups
  for delete
  to authenticated
  using (user_id = auth.uid());

-- Aucun accès anonyme : les rôles anon et public n'ont pas de policy.
revoke all on public.tradelab_backups from anon;
grant select, insert, update, delete on public.tradelab_backups to authenticated;

-- Facultatif : limiter la taille d'une sauvegarde côté base (garde-fou).
alter table public.tradelab_backups
  drop constraint if exists tradelab_backups_data_size_check;
alter table public.tradelab_backups
  add constraint tradelab_backups_data_size_check
  check (octet_length(data::text) <= 5000000);

-- Remarque : le forfait gratuit Supabase peut mettre un projet en pause après
-- une période d'inactivité. TradeLab reste utilisable localement et affiche
-- l'erreur de synchronisation sans supprimer les données de l'appareil.

-- Configuration Auth recommandée :
--   Authentication > Providers > Email : activer « Email OTP / Magic Link ».
--   Authentication > URL Configuration > Redirect URLs : ajouter l'URL de
--   l'application (ex. http://localhost:5173/ et https://votre-domaine/#/home).
