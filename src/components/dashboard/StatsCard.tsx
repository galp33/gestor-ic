import type { LucideIcon } from "lucide-react";

type Props = {
  label: string;
  value: string | number;
  icon: LucideIcon;
  iconColor: string;
  iconBg: string;
  trend?: "up" | "down" | "neutral";
  trendLabel?: string;
};

export function StatsCard({ label, value, icon: Icon, iconColor, iconBg, trend, trendLabel }: Props) {
  return (
    <div className="bg-white rounded-lg border border-[#E2E8F0] p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-[#64748B] uppercase tracking-wide mb-1">{label}</p>
          <p className="text-3xl font-bold text-[#0F172A] tabular-nums">{value}</p>
          {trendLabel && (
            <p className={`text-xs mt-1 font-medium ${
              trend === "up"   ? "text-[#16A34A]" :
              trend === "down" ? "text-[#DC2626]" :
                                 "text-[#64748B]"
            }`}>
              {trend === "up" ? "↑" : trend === "down" ? "↓" : ""} {trendLabel}
            </p>
          )}
        </div>
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${iconBg}`}>
          <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
      </div>
    </div>
  );
}
