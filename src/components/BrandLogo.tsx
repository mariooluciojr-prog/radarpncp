interface BrandLogoProps {
  theme?: "light" | "dark";
}

export function BrandLogo({ theme = "light" }: BrandLogoProps) {
  const isDark = theme === "dark";

  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
          isDark
            ? "border-[#D7D4C8]/30 bg-[#F6F5F0] text-[#0B3B2E]"
            : "border-[#0B3B2E] bg-[#0B3B2E] text-[#F6F5F0]"
        }`}
      >
        <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.4" />
          <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.75" />
          <path d="M12 12L17.8 6.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
          <circle cx="12" cy="12" r="1.6" fill="currentColor" />
        </svg>
      </span>
      <span className="flex items-baseline gap-0.5 tracking-tight">
        <span
          className={`font-editorial text-[21px] font-semibold leading-none ${
            isDark ? "text-[#FAFAF7]" : "text-[#111315]"
          }`}
        >
          Radar
        </span>
        <span
          className={`font-mono text-[13px] font-semibold uppercase tracking-wider ${
            isDark ? "text-[#8CE0BF]" : "text-[#0B3B2E]"
          }`}
        >
          PNCP
        </span>
      </span>
    </span>
  );
}
