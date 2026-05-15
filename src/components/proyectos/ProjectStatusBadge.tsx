import { cn } from "@/lib/utils";
import type { ProjectStatus } from "@/types";

const STATUS_CONFIG: Record<ProjectStatus, { label: string; className: string }> = {
  LEAD:             { label: "Lead",             className: "bg-slate-100 text-slate-600" },
  PROPOSAL:         { label: "Propuesta",        className: "bg-blue-50 text-blue-700" },
  NEGOTIATION:      { label: "Negociación",      className: "bg-amber-50 text-amber-700" },
  CONTRACT_REVIEW:  { label: "Revisión contrato",className: "bg-purple-50 text-purple-700" },
  KICKOFF:          { label: "Kickoff",          className: "bg-cyan-50 text-cyan-700" },
  EXECUTION:        { label: "Ejecución",        className: "bg-[#EFF6FF] text-[#1E40AF]" },
  DELIVERY:         { label: "Entrega",          className: "bg-green-50 text-green-700" },
  CLOSED:           { label: "Cerrado",          className: "bg-green-100 text-green-800" },
  LOST:             { label: "Perdido",          className: "bg-red-50 text-red-700" },
};

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const config = STATUS_CONFIG[status];
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded text-xs font-medium", config.className)}>
      {config.label}
    </span>
  );
}

export { STATUS_CONFIG };
