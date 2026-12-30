-- ============================================================================
-- RadarPNCP — Migração v3 (Retenção: Lembrete automático de renovação Pro)
-- Execute este SQL no SQL Editor do Supabase (idempotente / seguro rodar >1x)
-- ============================================================================

alter table public.profiles
  add column if not exists renewal_reminder_sent_for timestamptz;
