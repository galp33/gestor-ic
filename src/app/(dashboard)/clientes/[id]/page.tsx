import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { ProjectStatusBadge } from "@/components/proyectos/ProjectStatusBadge";
import { Building2, Mail, Phone, FileText, Pencil } from "lucide-react";

export default async function ClienteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const client = await db.client.findUnique({
    where: { id },
    include: {
      projects: {
        orderBy: { updatedAt: "desc" },
        include: { manager: { select: { name: true } } },
      },
    },
  });

  if (!client) notFound();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-[#EFF6FF] rounded-xl flex items-center justify-center shrink-0">
            <Building2 className="w-6 h-6 text-[#1E40AF]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A]">{client.name}</h1>
            {client.ruc && <p className="text-sm text-[#64748B]">RUC: {client.ruc}</p>}
          </div>
        </div>
        <Link
          href={`/clientes/${id}/editar`}
          className="flex items-center gap-2 px-3 py-2 text-sm border border-[#E2E8F0] rounded-md hover:bg-[#F8FAFC] text-[#64748B]"
        >
          <Pencil className="w-4 h-4" /> Editar
        </Link>
      </div>

      {/* Contacto */}
      <div className="bg-white rounded-lg border border-[#E2E8F0] p-5">
        <h2 className="text-sm font-semibold text-[#64748B] uppercase tracking-wide mb-4">Contacto</h2>
        <div className="space-y-2">
          <div className="flex items-center gap-3 text-sm">
            <Building2 className="w-4 h-4 text-[#64748B] shrink-0" />
            <span className="text-[#0F172A] font-medium">{client.contactName}</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Mail className="w-4 h-4 text-[#64748B] shrink-0" />
            <a href={`mailto:${client.contactEmail}`} className="text-[#1E40AF] hover:underline">
              {client.contactEmail}
            </a>
          </div>
          {client.contactPhone && (
            <div className="flex items-center gap-3 text-sm">
              <Phone className="w-4 h-4 text-[#64748B] shrink-0" />
              <span className="text-[#0F172A]">{client.contactPhone}</span>
            </div>
          )}
        </div>
      </div>

      {/* Proyectos */}
      <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0]">
          <h2 className="text-sm font-semibold text-[#64748B] uppercase tracking-wide">
            Proyectos ({client.projects.length})
          </h2>
          <Link
            href={`/proyectos/nuevo`}
            className="text-xs text-[#1E40AF] hover:underline flex items-center gap-1"
          >
            <FileText className="w-3 h-3" /> Nuevo proyecto
          </Link>
        </div>

        {client.projects.length === 0 ? (
          <div className="py-10 text-center text-sm text-[#64748B]">Sin proyectos aún</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                <th className="text-left px-5 py-3 font-medium text-[#64748B]">Código</th>
                <th className="text-left px-5 py-3 font-medium text-[#64748B]">Nombre</th>
                <th className="text-left px-5 py-3 font-medium text-[#64748B]">Estado</th>
                <th className="text-left px-5 py-3 font-medium text-[#64748B]">Gerente</th>
              </tr>
            </thead>
            <tbody>
              {client.projects.map((p, i) => (
                <tr
                  key={p.id}
                  className={`hover:bg-[#F8FAFC] transition-colors ${i < client.projects.length - 1 ? "border-b border-[#E2E8F0]" : ""}`}
                >
                  <td className="px-5 py-3 font-mono text-xs text-[#64748B]">{p.code}</td>
                  <td className="px-5 py-3">
                    <Link href={`/proyectos/${p.id}`} className="font-medium text-[#0F172A] hover:text-[#1E40AF]">
                      {p.name}
                    </Link>
                  </td>
                  <td className="px-5 py-3"><ProjectStatusBadge status={p.status} /></td>
                  <td className="px-5 py-3 text-[#64748B]">{p.manager?.name ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
