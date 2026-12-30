import { getDeadlineInfo } from "@/lib/constants";

interface DeadlineBadgeProps {
  isoDate: string | null | undefined;
}

const TONE_STYLES = {
  urgent: "border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]",
  soon: "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]",
  open: "border-[#C6DFD4] bg-[#EFF7F3] text-[#0B3B2E]",
  closed: "border-[#E2E0D8] bg-[#F6F5F0] text-[#6B7280] line-through",
  unknown: "border-[#E2E0D8] bg-[#FAFAF7] text-[#525961]",
} as const;

export function DeadlineBadge({ isoDate }: DeadlineBadgeProps) {
  const info = getDeadlineInfo(isoDate);

  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 font-mono text-[11px] font-medium ${TONE_STYLES[info.tone]}`}
    >
      {info.label}
    </span>
  );
}
