import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

interface NavbarProps {
  isAuthenticated?: boolean;
  variant?: "light" | "dark";
}

export function Navbar({ isAuthenticated = false, variant = "light" }: NavbarProps) {
  const isDark = variant === "dark";

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-md transition-colors ${
        isDark
          ? "border-white/10 bg-[#0B3B2E]/95 text-[#FAFAF7]"
          : "border-[#E2E0D8] bg-[#FAFAF7]/95 text-[#111315]"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="focus:outline-none">
          <BrandLogo theme={isDark ? "dark" : "light"} />
        </Link>

        <nav
          className={`hidden items-center gap-8 text-[13px] font-medium md:flex ${
            isDark ? "text-[#D3E5DD]" : "text-[#525961]"
          }`}
        >
          <Link
            href="/licitacoes"
            className={`transition-colors ${isDark ? "hover:text-white" : "hover:text-[#111315]"}`}
          >
            Editais Abertos
          </Link>
          <Link
            href="/#recursos"
            className={`transition-colors ${isDark ? "hover:text-white" : "hover:text-[#111315]"}`}
          >
            Metodologia
          </Link>
          <Link
            href="/#comparativo"
            className={`transition-colors ${isDark ? "hover:text-white" : "hover:text-[#111315]"}`}
          >
            Comparativo
          </Link>
          <Link
            href="/#precos"
            className={`transition-colors ${isDark ? "hover:text-white" : "hover:text-[#111315]"}`}
          >
            Planos
          </Link>
          <Link
            href="/#faq"
            className={`transition-colors ${isDark ? "hover:text-white" : "hover:text-[#111315]"}`}
          >
            Perguntas
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className={`inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-[13px] font-semibold transition-colors ${
                isDark
                  ? "bg-[#F6F5F0] text-[#0B3B2E] hover:bg-white"
                  : "bg-[#0B3B2E] text-[#FAFAF7] hover:bg-[#0E4F3D]"
              }`}
            >
              Painel
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className={`px-2.5 py-2 text-[13px] font-medium transition-colors ${
                  isDark
                    ? "text-[#D3E5DD] hover:text-white"
                    : "text-[#525961] hover:text-[#111315]"
                }`}
              >
                Entrar
              </Link>
              <Link
                href="/login?mode=signup"
                className={`inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-[13px] font-semibold transition-colors ${
                  isDark
                    ? "bg-[#F6F5F0] text-[#0B3B2E] hover:bg-white"
                    : "bg-[#0B3B2E] text-[#FAFAF7] hover:bg-[#0E4F3D]"
                }`}
              >
                Criar conta
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
