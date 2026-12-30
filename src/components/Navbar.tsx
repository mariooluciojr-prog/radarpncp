import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

interface NavbarProps {
  isAuthenticated?: boolean;
  variant?: "light" | "dark";
}

export function Navbar({ isAuthenticated = false, variant = "light" }: NavbarProps) {
  const isDark = variant === "dark";

  return (
    <header
      className={`sticky top-0 z-40 backdrop-blur-xl transition-colors ${
        isDark
          ? "border-b border-white/10 bg-[#070B14]/80"
          : "border-b border-slate-200/80 bg-white/90"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="focus:outline-none">
          <BrandLogo theme={isDark ? "dark" : "light"} />
        </Link>

        <nav
          className={`hidden items-center gap-7 text-sm font-medium md:flex ${
            isDark ? "text-slate-300" : "text-slate-600"
          }`}
        >
          <Link
            href="/licitacoes"
            className={`transition ${isDark ? "hover:text-white" : "hover:text-slate-900"}`}
          >
            Buscar Editais
          </Link>
          <Link
            href="/#recursos"
            className={`transition ${isDark ? "hover:text-white" : "hover:text-slate-900"}`}
          >
            Recursos
          </Link>
          <Link
            href="/#comparativo"
            className={`transition ${isDark ? "hover:text-white" : "hover:text-slate-900"}`}
          >
            Comparativo
          </Link>
          <Link
            href="/#precos"
            className={`transition ${isDark ? "hover:text-white" : "hover:text-slate-900"}`}
          >
            Preços
          </Link>
          <Link
            href="/#faq"
            className={`transition ${isDark ? "hover:text-white" : "hover:text-slate-900"}`}
          >
            Dúvidas
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 shadow-sm shadow-emerald-500/20 transition hover:bg-emerald-400"
            >
              Meu Painel
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isDark
                    ? "text-slate-300 hover:bg-white/5 hover:text-white"
                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                Entrar
              </Link>
              <Link
                href="/login?mode=signup"
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  isDark
                    ? "bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400"
                    : "bg-slate-900 text-white shadow-sm hover:bg-slate-800"
                }`}
              >
                Começar Grátis
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
