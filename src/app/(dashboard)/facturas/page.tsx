import { auth } from "@clerk/nextjs/server";
import { getRole } from "@/lib/auth";
import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { checkPermission } from "@/lib/permissions";
import { InvoiceStatusBadge } from "@/components/facturas/InvoiceStatusBadge";
import type { Role, InvoiceStatus } from "@/types";

const STATUSES: { value: InvoiceStatus | ""; label: string }[] = [
  { value: "",         label: "Todos"     },
  { value: "PENDING",  label: "Pendiente" },
  { value: "SENT",     label: "Enviada"   },
  { value: "OVERDUE",  label: "Vencida"   },
  { value: "PAID",     label: "Pagada"    },
  { value: "PARTIAL",  label: "Parcial"   },
];

const VALID_STATUSES: InvoiceStatus[] = ["PENDING", "SENT", "OVERDUE", "PAID", "PARTIAL"];

export default async function FacturasPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; projectId?: string; page?: string }>;
}) {
  const { sessionClaims } = await auth();
  const role = await getRole();
  if (!role || !checkPermission(role, "facturas", "view")) notFound();

  const sp = await searchParams;
  const statusFilter = sp.status && VALID_STATUSES.includes(sp.status as InvoiceStatus)
    ? (sp.status as InvoiceStatus)
    : undefined;
  const projectFilter = sp.projectId ?? undefined;
  const page = Math.max(1, parseInt(sp.page ?? "1", 10));
  const take = 25;

  const where = {
    ...(statusFilter  && { status: statusFilter }),
    ...(projectFilter && { projectId: projectFilter }),
  };

  const [invoices, total, projects, summary] = await Promise.all([
    db.invoice.findMany({
      where,
      include: { project: { select: { id: true, name: true, code: true } } },
      orderBy: { dueDate: "asc" },
      take,
      skip: (page - 1) * take,
    }),
    db.invoice.count({ where }),
    db.project.findMany({ select: { id: true, name: true, code: true }, orderBy: { name: "asc" } }),
    db.invoice.aggregate({
      _sum:   { amount: true },
      _count: { id: true },
    }),
  ]);

  const paidSum = await db.invoice.aggregate({
    where: { status: "PAID" },
    _sum: { amount: true },
  });
  const pendingSum = await db.invoice.aggregate({
    where: { status: { in: ["SENT", "OVERDUE", "PARTIAL", "PENDING"] } },
    _sum: { amount: true },
  });

  const fmt = (n: number | null | undefined) =>
    (n ?? 0).toLocaleString("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });

  const pages = Math.ceil(total / take);

  const buildUrl = (params: Record<string, string>) => {
    const merged = { ...(statusFilter ? { status: statusFilter } : {}), ...(projectFilter ? { projectId: projectFilter } : {}), page: String(page), ...params };
    const qs = new URLSearchParams(Object.fromEntries(Object.entries(merged).filter(([, v]) => v)));
    return `/facturas?${qs}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Cobranzas</h1>
        <p className="text-sm text-[#64748B] mt-0.5">{total} factura{total !== 1 ? "s" : ""}</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-lg border border-[#E2E8F0] p-4">
          <p className="text-xs text-[#64748B] mb-1">Total cobrado</p>
          <p className="text-2xl font-bold text-[#16A34A]">{fmt(Number(paidSum._sum.amount))}</p>
        </div>
        <div className="bg-white rounded-lg border border-[#E2E8F0] p-4">
          <p className="text-xs text-[#64748B] mb-1">Por cobrar</p>
          <p className="text-2xl font-bold text-[#DC2626]">{fmt(Number(pendingSum._sum.amount))}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-[#E2E8F0] p-4 flex flex-wrap gap-3 items-center">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-[#64748B]">Estado:</span>
          <div className="flex gap-1 flex-wrap">
            {STATUSES.map((s) => (
              <Link
                key={s.value}
                href={buildUrl({ status: s.value, page: "1" })}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  (statusFilter ?? "") === s.value
                    ? "bg-[#1E40AF] text-white"
                    : "bg-[#F1F5F9] text-[#64748B] hover:bg-[#E2E8F0]"
                }`}
              >
                {s.label}
              </Link>
            ))}
          </div>
        </div>

        {projectFilter && (
          <Link href="/facturas" className="text-xs text-[#DC2626] hover:underline ml-auto">
            × Limpiar filtros
          </Link>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
        {invoices.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#64748B]">Sin facturas para los filtros seleccionados.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                <th className="text-left px-4 py-3 font-medium text-[#64748B]">Número</th>
                <th className="text-left px-4 py-3 font-medium text-[#64748B] hidden sm:table-cell">Proyecto</th>
                <th className="text-left px-4 py-3 font-medium text-[#64748B] hidden md:table-cell">Descripción</th>
                <th className="text-right px-4 py-3 font-medium text-[#64748B]">Monto</th>
                <th className="text-left px-4 py-3 font-medium text-[#64748B] hidden lg:table-cell">Vencimiento</th>
                <th className="text-left px-4 py-3 font-medium text-[#64748B]">Estado</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv, i) => (
                <tr
                  key={inv.id}
                  className={`hover:bg-[#F8FAFC] transition-colors ${i < invoices.length - 1 ? "border-b border-[#E2E8F0]" : ""}`}
                >
                  <td className="px-4 py-3 font-mono text-xs text-[#64748B]">{inv.invoiceNumber}</td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    {inv.project && (
                      <Link href={`/proyectos/${inv.project.id}`} className="text-[#1E40AF] hover:underline text-xs font-mono">
                        {inv.project.code}
                      </Link>
                    )}
                  </td>
                  <td className="px-4 py-3 text-[#64748B] hidden md:table-cell">{inv.description ?? "—"}</td>
                  <td className="px-4 py-3 text-right font-medium tabular-nums">
                    {Number(inv.amount).toLocaleString("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 })}
                  </td>
                  <td className="px-4 py-3 text-[#64748B] hidden lg:table-cell">
                    {inv.dueDate.toLocaleDateString("es-AR")}
                  </td>
                  <td className="px-4 py-3">
                    <InvoiceStatusBadge status={inv.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {page > 1 && (
            <Link href={buildUrl({ page: String(page - 1) })} className="px-3 py-1.5 text-sm border border-[#E2E8F0] rounded-md hover:bg-[#F8FAFC]">
              ← Anterior
            </Link>
          )}
          <span className="text-sm text-[#64748B]">Página {page} de {pages}</span>
          {page < pages && (
            <Link href={buildUrl({ page: String(page + 1) })} className="px-3 py-1.5 text-sm border border-[#E2E8F0] rounded-md hover:bg-[#F8FAFC]">
              Siguiente →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
