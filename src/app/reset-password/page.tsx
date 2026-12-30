"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Eye, EyeOff, KeyRound, Loader2 } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError("A nova senha deve ter pelo menos 6 caracteres.");
      return;
    }

    if (password !== confirmPassword) {
      setError("As senhas não coincidem.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });

      if (updateError) {
        throw updateError;
      }

      setDone(true);
      setTimeout(() => {
        router.push("/dashboard");
        router.refresh();
      }, 1800);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Link expirado ou inválido. Solicite uma nova recuperação de senha."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F5F0] text-[#111315]">
      <header className="flex items-center justify-between border-b border-[#E2E0D8] bg-[#FAFAF7] px-5 py-4 sm:px-8">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#111315] transition-colors hover:text-[#0B3B2E]"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para o login
        </Link>
        <Link href="/">
          <BrandLogo theme="light" />
        </Link>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-lg border border-[#D8D5CB] bg-white p-7 shadow-[0_2px_16px_rgba(17,19,21,0.04)] sm:p-8">
          <h1 className="font-editorial text-3xl font-medium tracking-tight text-[#111315]">
            Definir nova senha
          </h1>
          <p className="mt-1.5 text-sm text-[#525961]">
            Escolha uma nova senha segura para acessar seu painel do EditaisJá.
          </p>

          {done ? (
            <div className="mt-6 rounded-md border border-[#C6DFD4] bg-[#EFF7F3] p-5 text-center">
              <CheckCircle2 className="mx-auto h-7 w-7 text-[#0B3B2E]" />
              <h2 className="mt-3 text-base font-semibold text-[#111315]">Senha atualizada</h2>
              <p className="mt-1 text-xs text-[#525961]">Redirecionando você para o painel...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#525961]">
                  Nova senha
                </label>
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
                    className="absolute right-3 top-2.5 text-[#7A828A] hover:text-[#111315]"
                    aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#525961]">
                  Confirmar nova senha
                </label>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repita a nova senha"
                  className="w-full rounded-md border border-[#D8D5CB] bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#111315] placeholder:text-[#8A9199] focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
                />
              </div>

              {error && (
                <div className="rounded border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#991B1B]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-[#0B3B2E] py-3 text-sm font-semibold text-[#FAFAF7] transition-colors hover:bg-[#0E4F3D] disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <KeyRound className="h-4 w-4" />
                )}
                Salvar nova senha
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
