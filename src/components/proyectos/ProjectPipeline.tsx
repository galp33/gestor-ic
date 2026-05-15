"use client";

import { cn } from "@/lib/utils";
import type { ProjectStatus } from "@/types";

const STAGES: { status: ProjectStatus; label: string }[] = [
  { status: "LEAD",            label: "Lead" },
  { status: "PROPOSAL",        label: "Propuesta" },
  { status: "NEGOTIATION",     label: "Negociación" },
  { status: "CONTRACT_REVIEW", label: "Contrato" },
  { status: "KICKOFF",         label: "Kickoff" },
  { status: "EXECUTION",       label: "Ejecución" },
  { status: "DELIVERY",        label: "Entrega" },
  { status: "CLOSED",          label: "Cerrado" },
];

const ORDER = STAGES.map((s) => s.status);

export function ProjectPipeline({ currentStatus }: { currentStatus: ProjectStatus }) {
  const currentIndex = ORDER.indexOf(currentStatus);
  const isLost = currentStatus === "LOST";

  return (
    <div className="w-full">
      {isLost ? (
        <div className="flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-100 rounded-lg">
          <span className="text-sm font-medium text-red-700">Proyecto perdido</span>
        </div>
      ) : (
        <div className="flex items-center w-full overflow-x-auto pb-1">
          {STAGES.map((stage, idx) => {
            const isCompleted = idx < currentIndex;
            const isCurrent = idx === currentIndex;
            const isUpcoming = idx > currentIndex;

            return (
              <div key={stage.status} className="flex items-center flex-1 min-w-0">
                <div className="flex flex-col items-center flex-1 min-w-0">
                  <div
                    className={cn(
                      "w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 transition-colors",
                      isCompleted && "bg-[#1E40AF] text-white",
                      isCurrent  && "bg-[#1E40AF] text-white ring-2 ring-[#3B82F6] ring-offset-1",
                      isUpcoming && "bg-[#E2E8F0] text-[#64748B]"
                    )}
                  >
                    {isCompleted ? "✓" : idx + 1}
                  </div>
                  <span
                    className={cn(
                      "mt-1 text-[10px] font-medium text-center leading-tight truncate w-full px-1",
                      isCurrent  && "text-[#1E40AF]",
                      isCompleted && "text-[#1E40AF]",
                      isUpcoming && "text-[#94A3B8]"
                    )}
                  >
                    {stage.label}
                  </span>
                </div>
                {idx < STAGES.length - 1 && (
                  <div
                    className={cn(
                      "h-0.5 flex-1 mx-1 shrink-0",
                      idx < currentIndex ? "bg-[#1E40AF]" : "bg-[#E2E8F0]"
                    )}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
