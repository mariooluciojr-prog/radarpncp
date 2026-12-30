interface BrandLogoProps {
  theme?: "light" | "dark";
}

export function BrandLogo({ theme = "light" }: BrandLogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-md shadow-emerald-500/25 ring-1 ring-white/15">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-5 w-5 text-white"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" strokeOpacity="0.35" />
          <circle cx="12" cy="12" r="5.5" stroke="currentColor" strokeWidth="1.6" strokeOpacity="0.65" />
          <path
            d="M12 12L18.2 6.8"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="12" cy="12" r="2" fill="currentColor" />
          <circle cx="18.2" cy="6.8" r="1.4" fill="#A7F3D0" />
        </svg>
      </span>
      <span
        className={`font-display text-lg font-extrabold tracking-tight ${
          theme === "dark" ? "text-white" : "text-slate-900"
        }`}
      >
        Radar<span className="text-emerald-500">PNCP</span>
      </span>
    </span>
  );
}
