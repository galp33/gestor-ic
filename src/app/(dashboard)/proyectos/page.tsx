import Link from "next/link";
import { db } from "@/lib/db";
import { ProjectStatusBadge } from "@/components/proyectos/ProjectStatusBadge";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default async function ProyectosPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string; search?: string }>;
}) {
  const sp     = await searchParams;
  const page   = parseInt(sp.page ?? "1");
  const status = sp.status;
  const search = sp.search;

  const where = {
    ...(status && { status: status as never }),
    ...(search && {
      OR: [
        { name: { contains: search, mode: "insensitive" as const } },
        { code: { contains: search, mode: "insensitive" as const } },
      ],
    }),
  };

  const [projects, total] = await Promise.all([
    db.project.findMany({
      where,
      include: { client: true, manager: { select: { name: true } } },
      orderBy: { updatedAt: "desc" },
      take: 20,
      skip: (page - 1) * 20,
    }),
    db.project.count({ where }),
  ]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Proyectos</h1>
          <p className="text-sm text-[#64748B] mt-0.5">{total} proyecto{total !== 1 ? "s" : ""} en total</p>
        </div>
        <Link href="/proyectos/nuevo">
          <Button className="bg-[#1E40AF] hover:bg-[#1e3a8a] gap-2">
            <Plus className="w-4 h-4" /> Nuevo proyecto
          </Button>
        </Link>
      </div>

      <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
        {projects.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-[#64748B] text-sm">No hay proyectos todavía.</p>
            <Link href="/proyectos/nuevo" className="mt-3 inline-block text-sm text-[#1E40AF] hover:underline">
              Crear el primero
            </Link>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
                <th className="text-left px-4 py-3 font-medium text-[#64748B]">Código</th>
                <th className="text-left px-4 py-3 font-medium text-[#64748B]">Nombre</th>
                <th className="text-left px-4 py-3 font-medium text-[#64748B]">Cliente</th>
                <th className="text-left px-4 py-3 font-medium text-[#64748B]">Estado</th>
                <th className="text-left px-4 py-3 font-medium text-[#64748B]">Gerente</th>
                <th className="text-left px-4 py-3 font-medium text-[#64748B]">Cierre</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p, i) => (
                <tr
                  key={p.id}
                  className={`border-b border-[#E2E8F0] hover:bg-[#F8FAFC] transition-colors ${i === projects.length - 1 ? "border-b-0" : ""}`}
                >
                  <td className="px-4 py-3 font-mono text-xs text-[#64748B]">{p.code}</td>
                  <td className="px-4 py-3">
                    <Link href={`/proyectos/${p.id}`} className="font-medium text-[#0F172A] hover:text-[#1E40AF]">
                      {p.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-[#64748B]">{p.client.name}</td>
                  <td className="px-4 py-3"><ProjectStatusBadge status={p.status} /></td>
                  <td className="px-4 py-3 text-[#64748B]">{p.manager?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-[#64748B]">
                    {p.endDate ? new Date(p.endDate).toLocaleDateString("es-AR") : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {total > 20 && (
        <div className="flex justify-between items-center mt-4 text-sm text-[#64748B]">
          <span>Mostrando {Math.min(page * 20, total)} de {total}</span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link href={`?page=${page - 1}`} className="px-3 py-1 border border-[#E2E8F0] rounded hover:bg-[#F8FAFC]">
                Anterior
              </Link>
            )}
            {page * 20 < total && (
              <Link href={`?page=${page + 1}`} className="px-3 py-1 border border-[#E2E8F0] rounded hover:bg-[#F8FAFC]">
                Siguiente
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
