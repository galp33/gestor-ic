import type { InvoiceStatus } from "@/types";

const MAP: Record<InvoiceStatus, { label: string; className: string }> = {
  PENDING:  { label: "Pendiente", className: "bg-slate-100 text-slate-600"    },
  SENT:     { label: "Enviada",   className: "bg-blue-100 text-blue-700"      },
  OVERDUE:  { label: "Vencida",   className: "bg-red-100 text-red-700"        },
  PAID:     { label: "Pagada",    className: "bg-green-100 text-green-700"    },
  PARTIAL:  { label: "Parcial",   className: "bg-orange-100 text-orange-700"  },
};

export function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  const { label, className } = MAP[status];
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${className}`}>
      {label}
    </span>
  );
}
