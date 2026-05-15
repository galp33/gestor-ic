"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, Clock, TrendingDown, Receipt, CheckCheck } from "lucide-react";
import type { AlertType, Severity } from "@/types";

const TYPE_CONFIG: Record<AlertType, { label: string; icon: typeof AlertTriangle }> = {
  TASK_DELAYED:       { label: "Tarea vencida",       icon: Clock          },
  ACTIVITY_DELAYED:   { label: "Actividad retrasada",  icon: AlertTriangle  },
  PROGRESS_DEVIATION: { label: "Desvío de avance",    icon: TrendingDown   },
  INVOICE_OVERDUE:    { label: "Factura vencida",      icon: Receipt        },
  PROJECT_AT_RISK:    { label: "Proyecto en riesgo",   icon: AlertTriangle  },
};

const SEVERITY_STYLE: Record<Severity, string> = {
  LOW:      "border-[#E2E8F0] bg-white",
  MEDIUM:   "border-[#FCD34D] bg-[#FFFBEB]",
  HIGH:     "border-[#FCA5A5] bg-[#FEF2F2]",
  CRITICAL: "border-[#EF4444] bg-[#FEF2F2]",
};

const SEVERITY_DOT: Record<Severity, string> = {
  LOW:      "bg-[#64748B]",
  MEDIUM:   "bg-[#D97706]",
  HIGH:     "bg-[#DC2626]",
  CRITICAL: "bg-[#991B1B]",
};

type Alert = {
  id: string;
  type: AlertType;
  severity: Severity;
  message: string;
  isRead: boolean;
  createdAt: string;
  project: { id: string; name: string; code: string } | null;
};

type Props = {
  alert: Alert;
  onRead: (id: string) => void;
};

export function AlertCard({ alert, onRead }: Props) {
  const [marking, setMarking] = useState(false);
  const config = TYPE_CONFIG[alert.type];
  const Icon = config.icon;

  const markRead = async () => {
    setMarking(true);
    await fetch(`/api/alertas/${alert.id}/leer`, { method: "PATCH" });
    setMarking(false);
    onRead(alert.id);
  };

  return (
    <div className={`rounded-lg border p-4 ${SEVERITY_STYLE[alert.severity]} ${alert.isRead ? "opacity-60" : ""}`}>
      <div className="flex items-start gap-3">
        <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${SEVERITY_DOT[alert.severity]}`} />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <Icon className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
            <span className="text-xs font-semibold text-[#64748B] uppercase tracking-wide">
              {config.label}
            </span>
            {alert.project && (
              <Link
                href={`/proyectos/${alert.project.id}`}
                className="text-xs font-mono text-[#1E40AF] hover:underline"
              >
                {alert.project.code}
              </Link>
            )}
          </div>

          <p className="text-sm text-[#0F172A]">{alert.message}</p>

          {alert.project && (
            <p className="text-xs text-[#64748B] mt-0.5 truncate">{alert.project.name}</p>
          )}

          <p className="text-[10px] text-[#94A3B8] mt-1.5">
            {new Date(alert.createdAt).toLocaleString("es-AR", {
              day: "2-digit", month: "2-digit", year: "2-digit",
              hour: "2-digit", minute: "2-digit",
            })}
          </p>
        </div>

        {!alert.isRead && (
          <button
            onClick={markRead}
            disabled={marking}
            title="Marcar como leída"
            className="text-[#64748B] hover:text-[#1E40AF] disabled:opacity-40 shrink-0 p-1"
          >
            <CheckCheck className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
