-- ============================================================================
-- RadarPNCP — Migração v2 (UX Upgrade: Municípios + Mini-CRM de Editais)
-- Execute este SQL no SQL Editor do Supabase (é 100% seguro rodar mais de 1 vez)
-- ============================================================================

-- 1. Adiciona filtro opcional por municípios nas regras de alerta
alter table public.alert_rules
  add column if not exists municipios text[] not null default '{}';

-- 2. Adiciona status de triagem nos editais capturados (new / saved / dismissed)
alter table public.alert_deliveries
  add column if not exists status text not null default 'new'
  check (status in ('new', 'saved', 'dismissed'));

-- 3. Permite que o usuário salve/descarte os próprios editais no Mini-CRM
drop policy if exists "alert_deliveries_update_own" on public.alert_deliveries;
create policy "alert_deliveries_update_own"
  on public.alert_deliveries for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
