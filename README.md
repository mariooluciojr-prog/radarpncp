# RadarPNCP — Monitor Automático de Licitações Públicas (Micro-SaaS)

Micro-SaaS completo em **Next.js 15 (App Router) + TypeScript + Tailwind CSS + Supabase** que monitora a API pública oficial do **PNCP** (Portal Nacional de Contratações Públicas), envia alertas filtrados no **Telegram** e **E-mail**, gera **216 páginas de SEO programático** e cobra assinatura via **Pix (Mercado Pago)** com custo inicial **R$ 0,00**.

---

## Arquitetura (Custo Inicial R$ 0)

| Camada | Serviço | Plano |
| :--- | :--- | :--- |
| Frontend + API | Vercel (Next.js 15) | Hobby (Grátis) |
| Banco + Auth | Supabase (PostgreSQL + RLS) | Free Tier (Grátis) |
| Dados de Editais | API Pública Oficial do PNCP (`pncp.gov.br`) | Pública / Grátis |
| Robô Agendado (Cron) | GitHub Actions (`.github/workflows/sync-pncp.yml`) | Grátis |
| Alertas Mobile | Telegram Bot API (`@BotFather`) | Grátis |
| Alertas E-mail | Resend | Grátis (3.000 e-mails/mês) |
| Pagamentos Pix | Mercado Pago API v1 | R$ 0 fixo (~0,99% por Pix recebido) |

---

## Como Rodar Localmente

```bash
npm install
cp .env.example .env.local
# Preencha as chaves no .env.local
npm run dev
```

Acesse `http://localhost:3000`. A busca ao vivo na página inicial (`/`) e em `/licitacoes` já funciona imediatamente contra a API oficial do PNCP, mesmo antes de configurar o Supabase!

---

## Passo a Passo para Colocar no Ar (Deploy Gratuito)

### 1. Supabase (Banco de Dados e Autenticação)
1. Crie um projeto gratuito em [supabase.com](https://supabase.com).
2. Abra **SQL Editor** → **New query** → cole todo o conteúdo de `supabase/schema.sql` e clique em **Run**.
3. Em **Project Settings → API**, copie:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. Em **Authentication → URL Configuration**, adicione `https://SEU_APP.vercel.app/auth/callback` em *Redirect URLs*.

### 2. Deploy na Vercel
1. Suba esta pasta para um repositório no GitHub.
2. Importe o repositório na [vercel.com](https://vercel.com) (plano gratuito).
3. Cadastre todas as variáveis listadas em `.env.example` nas **Environment Variables** da Vercel (defina `NEXT_PUBLIC_APP_URL` com a URL final da Vercel).

### 3. Bot do Telegram (Grátis)
1. Fale com `@BotFather` no Telegram → `/newbot` → copie o token (`TELEGRAM_BOT_TOKEN`) e o username sem `@` (`NEXT_PUBLIC_TELEGRAM_BOT_USERNAME`).
2. Após o deploy na Vercel, registre o webhook executando no navegador ou `curl`:
   ```bash
   curl -X POST "https://api.telegram.org/botSEU_TOKEN/setWebhook" \
     -H "Content-Type: application/json" \
     -d '{"url":"https://SEU_APP.vercel.app/api/telegram/webhook","secret_token":"SEU_TELEGRAM_WEBHOOK_SECRET"}'
   ```

### 4. Mercado Pago (Pix + Ativação Automática do Plano Pro)
1. Acesse [mercadopago.com.br/developers](https://www.mercadopago.com.br/developers) → **Suas integrações** → crie uma aplicação.
2. Copie o **Access Token de Produção** para `MERCADO_PAGO_ACCESS_TOKEN`.
3. Em **Webhooks**, aponte a URL para `https://SEU_APP.vercel.app/api/billing/webhook` marcando o evento **Pagamentos (`payment`)**.

### 5. Resend (E-mail — Opcional)
1. Crie uma conta gratuita em [resend.com](https://resend.com) e gere uma API Key (`RESEND_API_KEY`).

### 6. Robô Automático no GitHub Actions (Cron Grátis)
1. No repositório do GitHub, vá em **Settings → Secrets and variables → Actions**.
2. Crie dois secrets:
   - `APP_URL`: `https://SEU_APP.vercel.app`
   - `CRON_SECRET`: exatamente a mesma string definida na Vercel.
3. O workflow `.github/workflows/sync-pncp.yml` rodará automaticamente a cada 4 horas (e também pode ser disparado manualmente na aba **Actions**).
