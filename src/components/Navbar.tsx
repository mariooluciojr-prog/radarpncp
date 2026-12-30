import Link from "next/link";
import { Radio } from "lucide-react";

interface NavbarProps {
  isAuthenticated?: boolean;
}

export function Navbar({ isAuthenticated = false }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-bold text-slate-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-sm">
            <Radio className="h-5 w-5" />
          </span>
          <span className="text-lg tracking-tight">
            Radar<span className="text-emerald-600">PNCP</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
          <Link href="/licitacoes" className="transition hover:text-slate-900">
            Buscar Editais
          </Link>
          <Link href="/#comparativo" className="transition hover:text-slate-900">
            Comparativo
          </Link>
          <Link href="/#precos" className="transition hover:text-slate-900">
            Preços
          </Link>
          <Link href="/#faq" className="transition hover:text-slate-900">
            Dúvidas
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            >
              Meu Painel
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-medium text-slate-700 transition hover:text-slate-900"
              >
                Entrar
              </Link>
              <Link
                href="/login?mode=signup"
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
              >
                Criar Conta Grátis
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
