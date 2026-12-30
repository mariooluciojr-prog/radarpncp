import { Clock } from "lucide-react";
import { getDeadlineInfo } from "@/lib/constants";

interface DeadlineBadgeProps {
  isoDate: string | null | undefined;
}

const TONE_STYLES = {
  urgent: "border-red-200 bg-red-50 text-red-700",
  soon: "border-amber-200 bg-amber-50 text-amber-800",
  open: "border-emerald-200 bg-emerald-50 text-emerald-700",
  closed: "border-slate-200 bg-slate-100 text-slate-500 line-through",
  unknown: "border-slate-200 bg-slate-50 text-slate-500",
} as const;

export function DeadlineBadge({ isoDate }: DeadlineBadgeProps) {
  const info = getDeadlineInfo(isoDate);

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${TONE_STYLES[info.tone]}`}
    >
      <Clock className="h-3 w-3" />
      {info.label}
    </span>
  );
}
