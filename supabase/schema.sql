-- ============================================================================
-- RadarPNCP — Schema completo para Supabase (PostgreSQL)
-- Execute este arquivo no SQL Editor do Supabase (plano gratuito)
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Perfis de usuários (sincronizado automaticamente com auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  plan text not null default 'free' check (plan in ('free', 'pro')),
  plan_expires_at timestamptz,
  renewal_reminder_sent_for timestamptz,
  telegram_chat_id text,
  telegram_username text,
  telegram_link_token text unique,
  telegram_link_expires_at timestamptz,
  email_alerts_enabled boolean not null default true,
  telegram_alerts_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Regras de alerta configuradas por cada usuário
create table if not exists public.alert_rules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  keywords text[] not null default '{}',
  negative_keywords text[] not null default '{}',
  ufs text[] not null default '{}',
  municipios text[] not null default '{}',
  modalidades integer[] not null default '{6,8}', -- 6 = Pregão Eletrônico, 8 = Dispensa
  min_value numeric(14, 2),
  max_value numeric(14, 2),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_alert_rules_user_active
  on public.alert_rules (user_id, is_active);

-- 3. Cache/histórico de editais coletados da API oficial do PNCP
create table if not exists public.editais (
  numero_controle_pncp text primary key,
  orgao_cnpj text not null,
  orgao_nome text not null,
  unidade_nome text,
  uf text not null,
  municipio text,
  objeto_compra text not null,
  modalidade_id integer not null,
  modalidade_nome text not null,
  valor_estimado numeric(16, 2),
  data_publicacao timestamptz not null,
  data_abertura_proposta timestamptz,
  data_encerramento_proposta timestamptz,
  link_pncp text not null,
  link_sistema_origem text,
  raw_payload jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_editais_uf_pub
  on public.editais (uf, data_publicacao desc);

create index if not exists idx_editais_pub
  on public.editais (data_publicacao desc);

create index if not exists idx_editais_objeto_fts
  on public.editais using gin (to_tsvector('portuguese', objeto_compra));

-- 4. Registro de notificações já enviadas (evita duplicidade por usuário + edital)
create table if not exists public.alert_deliveries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  rule_id uuid references public.alert_rules (id) on delete set null,
  numero_controle_pncp text not null references public.editais (numero_controle_pncp) on delete cascade,
  channel text not null check (channel in ('telegram', 'email', 'dashboard')),
  matched_keywords text[] not null default '{}',
  status text not null default 'new' check (status in ('new', 'saved', 'dismissed')),
  sent_at timestamptz not null default now(),
  unique (user_id, numero_controle_pncp, channel)
);

create index if not exists idx_alert_deliveries_user_sent
  on public.alert_deliveries (user_id, sent_at desc);

-- 5. Pagamentos registrados via Mercado Pago (Pix / Assinatura)
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  mp_payment_id text unique not null,
  plan_cycle text not null check (plan_cycle in ('monthly', 'yearly')),
  amount numeric(10, 2) not null,
  status text not null default 'pending',
  qr_code text,
  qr_code_base64 text,
  raw_payload jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_payments_user
  on public.payments (user_id, created_at desc);

-- ============================================================================
-- Triggers automáticos
-- ============================================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();

drop trigger if exists alert_rules_updated_at on public.alert_rules;
create trigger alert_rules_updated_at
  before update on public.alert_rules
  for each row execute procedure public.set_updated_at();

drop trigger if exists payments_updated_at on public.payments;
create trigger payments_updated_at
  before update on public.payments
  for each row execute procedure public.set_updated_at();

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.alert_rules enable row level security;
alter table public.editais enable row level security;
alter table public.alert_deliveries enable row level security;
alter table public.payments enable row level security;

-- Profiles: usuário lê e atualiza apenas o próprio perfil (sem alterar plan/plan_expires_at via client)
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Alert Rules: CRUD completo apenas das próprias regras
drop policy if exists "alert_rules_select_own" on public.alert_rules;
create policy "alert_rules_select_own"
  on public.alert_rules for select
  using (auth.uid() = user_id);

drop policy if exists "alert_rules_insert_own" on public.alert_rules;
create policy "alert_rules_insert_own"
  on public.alert_rules for insert
  with check (auth.uid() = user_id);

drop policy if exists "alert_rules_update_own" on public.alert_rules;
create policy "alert_rules_update_own"
  on public.alert_rules for update
  using (auth.uid() = user_id);

drop policy if exists "alert_rules_delete_own" on public.alert_rules;
create policy "alert_rules_delete_own"
  on public.alert_rules for delete
  using (auth.uid() = user_id);

-- Editais: dados públicos do governo (leitura pública para páginas de SEO e busca)
drop policy if exists "editais_public_read" on public.editais;
create policy "editais_public_read"
  on public.editais for select
  using (true);

-- Alert Deliveries: usuário visualiza apenas os próprios envios
drop policy if exists "alert_deliveries_select_own" on public.alert_deliveries;
create policy "alert_deliveries_select_own"
  on public.alert_deliveries for select
  using (auth.uid() = user_id);

drop policy if exists "alert_deliveries_update_own" on public.alert_deliveries;
create policy "alert_deliveries_update_own"
  on public.alert_deliveries for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Payments: usuário visualiza apenas os próprios pagamentos
drop policy if exists "payments_select_own" on public.payments;
create policy "payments_select_own"
  on public.payments for select
  using (auth.uid() = user_id);
