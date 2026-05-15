import Link from "next/link";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Plus, Building2, Mail, Phone } from "lucide-react";

export default async function ClientesPage() {
  const clients = await db.client.findMany({
    include: { _count: { select: { projects: true } } },
    orderBy: { name: "asc" },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Clientes</h1>
          <p className="text-sm text-[#64748B] mt-0.5">{clients.length} cliente{clients.length !== 1 ? "s" : ""}</p>
        </div>
        <Link href="/clientes/nuevo">
          <Button className="bg-[#1E40AF] hover:bg-[#1e3a8a] gap-2">
            <Plus className="w-4 h-4" /> Nuevo cliente
          </Button>
        </Link>
      </div>

      {clients.length === 0 ? (
        <div className="bg-white rounded-lg border border-[#E2E8F0] py-16 text-center">
          <Building2 className="w-10 h-10 text-[#E2E8F0] mx-auto mb-3" />
          <p className="text-[#64748B] text-sm">No hay clientes todavía.</p>
          <Link href="/clientes/nuevo" className="mt-3 inline-block text-sm text-[#1E40AF] hover:underline">
            Crear el primero
          </Link>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {clients.map((c) => (
            <Link
              key={c.id}
              href={`/clientes/${c.id}`}
              className="bg-white rounded-lg border border-[#E2E8F0] p-4 hover:border-[#3B82F6] hover:shadow-sm transition-all group"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="w-9 h-9 bg-[#EFF6FF] rounded-lg flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5 text-[#1E40AF]" />
                </div>
                <span className="text-xs bg-slate-100 text-[#64748B] px-2 py-0.5 rounded-full">
                  {c._count.projects} proyecto{c._count.projects !== 1 ? "s" : ""}
                </span>
              </div>
              <h3 className="font-semibold text-[#0F172A] group-hover:text-[#1E40AF] transition-colors">
                {c.name}
              </h3>
              {c.ruc && <p className="text-xs text-[#64748B] mt-0.5">RUC: {c.ruc}</p>}
              <div className="mt-3 space-y-1">
                <div className="flex items-center gap-2 text-xs text-[#64748B]">
                  <Mail className="w-3 h-3 shrink-0" />
                  <span className="truncate">{c.contactEmail}</span>
                </div>
                {c.contactPhone && (
                  <div className="flex items-center gap-2 text-xs text-[#64748B]">
                    <Phone className="w-3 h-3 shrink-0" />
                    <span>{c.contactPhone}</span>
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
