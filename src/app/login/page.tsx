"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Loader2, Mail } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialMode = searchParams.get("mode") === "signup" ? "signup" : "login";

  const [mode, setMode] = useState<"login" | "signup" | "forgot">(initialMode);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const supabase = createClient();

      if (mode === "forgot") {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
        });

        if (resetError) throw resetError;

        setMessage(
          "Enviamos um link de recuperação para o seu e-mail. Confira também a pasta de spam e clique no link para criar uma nova senha."
        );
      } else if (mode === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });

        if (signUpError) throw signUpError;

        if (data.session) {
          router.push("/dashboard");
          router.refresh();
        } else {
          setMessage(
            "Conta criada! Verifique seu e-mail para confirmar o cadastro e acessar seu painel."
          );
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) throw signInError;

        const nextPath = searchParams.get("next") || "/dashboard";
        router.push(nextPath);
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao autenticar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-lg border border-[#D8D5CB] bg-white p-7 shadow-[0_2px_16px_rgba(17,19,21,0.04)] sm:p-8">
      <div className="mb-6">
        <div className="lg:hidden">
          <Link href="/" className="inline-flex">
            <BrandLogo theme="light" />
          </Link>
        </div>
        <h1 className="font-editorial mt-3 text-3xl font-medium tracking-tight text-[#111315] lg:mt-0">
          {mode === "signup"
            ? "Crie sua conta gratuita"
            : mode === "forgot"
              ? "Recuperar senha"
              : "Acessar painel"}
        </h1>
        <p className="mt-1.5 text-sm text-[#525961]">
          {mode === "signup"
            ? "Configure seu primeiro alerta do PNCP em menos de um minuto."
            : mode === "forgot"
              ? "Informe seu e-mail cadastrado para receber o link de redefinição."
              : "Entre para gerenciar suas regras de alerta e editais capturados."}
        </p>
      </div>

      {/* Seletor Entrar / Criar Conta */}
      {mode !== "forgot" && (
        <div className="mb-6 grid grid-cols-2 rounded-md border border-[#E2E0D8] bg-[#F6F5F0] p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
              setMessage(null);
            }}
            className={`rounded py-2 transition-colors ${
              mode === "login"
                ? "bg-[#111315] text-white"
                : "text-[#525961] hover:text-[#111315]"
            }`}
          >
            Entrar
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError(null);
              setMessage(null);
            }}
            className={`rounded py-2 transition-colors ${
              mode === "signup"
                ? "bg-[#111315] text-white"
                : "text-[#525961] hover:text-[#111315]"
            }`}
          >
            Criar conta
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === "signup" && (
          <div>
            <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#525961]">
              Nome ou Empresa
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ex: Silva Informática ME"
              className="w-full rounded-md border border-[#D8D5CB] bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#111315] placeholder:text-[#8A9199] focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
            />
          </div>
        )}

        <div>
          <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#525961]">
            E-mail
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@empresa.com.br"
            className="w-full rounded-md border border-[#D8D5CB] bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#111315] placeholder:text-[#8A9199] focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
          />
        </div>

        {mode !== "forgot" && (
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#525961]">
                Senha
              </label>
              {mode === "login" && (
                <button
                  type="button"
                  onClick={() => {
                    setMode("forgot");
                    setError(null);
                    setMessage(null);
                  }}
                  className="text-xs font-semibold text-[#0B3B2E] underline-offset-4 hover:underline"
                >
                  Esqueci minha senha
                </button>
              )}
            </div>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="w-full rounded-md border border-[#D8D5CB] bg-[#FAFAF7] py-2.5 pl-3.5 pr-10 text-sm text-[#111315] placeholder:text-[#8A9199] focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-2.5 text-[#7A828A] transition-colors hover:text-[#111315]"
                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#991B1B]">
            {error}
          </div>
        )}

        {message && (
          <div className="flex items-start gap-2 rounded border border-[#C6DFD4] bg-[#EFF7F3] px-3.5 py-2.5 text-xs text-[#0B3B2E]">
            <Mail className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-md bg-[#0B3B2E] py-3 text-sm font-semibold text-[#FAFAF7] transition-colors hover:bg-[#0E4F3D] disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {mode === "signup"
            ? "Criar conta gratuita"
            : mode === "forgot"
              ? "Enviar link de recuperação"
              : "Entrar no painel"}
        </button>

        {mode === "forgot" && (
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
              setMessage(null);
            }}
            className="w-full py-1 text-center text-xs font-medium text-[#525961] transition-colors hover:text-[#111315]"
          >
            ← Voltar para Entrar
          </button>
        )}
      </form>

      <div className="mt-6 border-t border-[#ECEAE2] pt-4 text-center font-mono text-[11px] text-[#7A828A]">
        Sem cartão de crédito • Dados oficiais PNCP (gov.br)
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#F6F5F0] lg:grid-cols-12">
      {/* Coluna Esquerda Fotográfica (Desktop) */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#0B3B2E] p-10 text-[#FAFAF7] lg:col-span-5 lg:flex">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/editorial-civic.jpg"
          alt="Arquitetura institucional brasileira"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25 mix-blend-luminosity"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07291F] via-[#0B3B2E]/80 to-[#0B3B2E]/70"
        />

        <div className="relative z-10">
          <Link href="/" className="inline-flex">
            <BrandLogo theme="dark" />
          </Link>
        </div>

        <div className="relative z-10 max-w-md">
          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8CE0BF]">
            PNCP • Lei 14.133/2021
          </div>
          <p className="font-editorial mt-3 text-3xl font-normal leading-snug text-white">
            Monitoramento contínuo de licitações públicas para empresas que disputam editais com
            previsibilidade.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/15 pt-5 font-mono text-xs text-[#D3E5DD]">
            <div>27 Estados + DF</div>
            <div>Alertas via Telegram</div>
          </div>
        </div>
      </aside>

      {/* Coluna Direita — Formulário em Papel Quente */}
      <div className="flex flex-col lg:col-span-7">
        <header className="flex items-center justify-between border-b border-[#E2E0D8] bg-[#FAFAF7] px-5 py-4 sm:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#111315] transition-colors hover:text-[#0B3B2E]"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para a página inicial
          </Link>
          <Link
            href="/licitacoes"
            className="text-xs font-medium text-[#525961] transition-colors hover:text-[#111315]"
          >
            Editais abertos →
          </Link>
        </header>

        <main className="flex flex-1 flex-col items-center justify-center px-4 py-12">
          <Suspense
            fallback={<div className="text-sm text-[#525961]">Carregando autenticação...</div>}
          >
            <LoginForm />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
