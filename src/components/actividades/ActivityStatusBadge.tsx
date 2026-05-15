import type { ActivityStatus } from "@/types";

const map: Record<ActivityStatus, { label: string; className: string }> = {
  PENDING:     { label: "Pendiente",  className: "bg-slate-100 text-slate-600" },
  IN_PROGRESS: { label: "En curso",   className: "bg-blue-100 text-blue-700"   },
  COMPLETED:   { label: "Completada", className: "bg-green-100 text-green-700" },
  DELAYED:     { label: "Atrasada",   className: "bg-orange-100 text-orange-700" },
  BLOCKED:     { label: "Bloqueada",  className: "bg-red-100 text-red-700"     },
};

export function ActivityStatusBadge({ status }: { status: ActivityStatus }) {
  const { label, className } = map[status];
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${className}`}>
      {label}
    </span>
  );
}
