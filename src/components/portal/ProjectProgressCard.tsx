import Link from "next/link";
import { ProjectStatusBadge } from "@/components/proyectos/ProjectStatusBadge";
import type { ProjectStatus } from "@/types";

type Props = {
  id:          string;
  code:        string;
  name:        string;
  status:      ProjectStatus;
  progress:    number;
  activities:  number;
  updatedAt:   string;
};

export function ProjectProgressCard({ id, code, name, status, progress, activities, updatedAt }: Props) {
  return (
    <Link
      href={`/portal/${id}`}
      className="block bg-white rounded-lg border border-[#E2E8F0] p-5 hover:border-[#3B82F6] hover:shadow-sm transition-all group"
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <span className="font-mono text-xs text-[#64748B]">{code}</span>
          <h3 className="font-semibold text-[#0F172A] group-hover:text-[#1E40AF] transition-colors mt-0.5">
            {name}
          </h3>
        </div>
        <ProjectStatusBadge status={status} />
      </div>

      {/* Progress bar */}
      <div className="mb-2">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-[#64748B]">Avance general</span>
          <span className="text-sm font-bold tabular-nums text-[#1E40AF]">{progress}%</span>
        </div>
        <div className="w-full h-2 bg-[#E2E8F0] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${progress}%`,
              backgroundColor:
                progress >= 80 ? "#16A34A" : progress >= 40 ? "#1E40AF" : "#F59E0B",
            }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-[#94A3B8] mt-3">
        <span>{activities} actividad{activities !== 1 ? "es" : ""}</span>
        <span>
          Actualizado{" "}
          {new Date(updatedAt).toLocaleDateString("es-AR", {
            day: "2-digit", month: "short", year: "numeric",
          })}
        </span>
      </div>
    </Link>
  );
}
