import { notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { getRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { checkPermission } from "@/lib/permissions";
import { ProjectPipeline } from "@/components/proyectos/ProjectPipeline";
import { ProjectStatusBadge } from "@/components/proyectos/ProjectStatusBadge";
import { ActivityList } from "@/components/actividades/ActivityList";
import { InvoicePanel } from "@/components/facturas/InvoicePanel";
import { AuditLogTable } from "@/components/proyectos/AuditLogTable";
import { DocumentParser } from "@/components/proyectos/DocumentParser";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Pencil, FileDown } from "lucide-react";
import type { Role } from "@/types";

export default async function ProyectoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const role = await getRole();
  const canViewInvoices   = !!role && checkPermission(role, "facturas", "view");
  const canManageInvoices = !!role && checkPermission(role, "facturas", "create");
  const canExport         = !!role && checkPermission(role, "proyectos", "edit");

  const [project, users] = await Promise.all([
    db.project.findUnique({
      where: { id },
      include: {
        client:    true,
        manager:   { select: { name: true } },
        phases:    { orderBy: { order: "asc" } },
        activities: {
          include: {
            assignedTo: { select: { id: true, name: true } },
            tasks: {
              include: { assignedTo: { select: { id: true, name: true } } },
              orderBy: { createdAt: "asc" },
            },
          },
          orderBy: { createdAt: "asc" },
        },
        invoices:  { orderBy: { dueDate: "asc" } },
        alerts:    { orderBy: { createdAt: "desc" }, take: 20 },
        auditLogs: { include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 20 },
      },
    }),
    db.user.findMany({
      where: { role: { not: "CLIENTE" } },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  if (!project) notFound();

  const totalActivities = project.activities.length;
  const avgProgress = totalActivities > 0
    ? Math.round(project.activities.reduce((s, a) => s + a.progressPercent, 0) / totalActivities)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <span className="font-mono text-sm text-[#64748B]">{project.code}</span>
            <ProjectStatusBadge status={project.status} />
          </div>
          <h1 className="text-2xl font-bold text-[#0F172A]">{project.name}</h1>
          <div className="flex items-center gap-4 mt-1 text-sm text-[#64748B]">
            <span>Cliente: <span className="font-medium text-[#0F172A]">{project.client.name}</span></span>
            {project.manager && <span>Gerente: <span className="font-medium text-[#0F172A]">{project.manager.name}</span></span>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {canExport && (
            <a
              href={`/api/export/reporte/${id}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 px-3 py-2 text-sm border border-[#E2E8F0] rounded-md hover:bg-[#F8FAFC] text-[#64748B]"
            >
              <FileDown className="w-4 h-4" /> PDF
            </a>
          )}
          <Link
            href={`/proyectos/${id}/editar`}
            className="flex items-center gap-2 px-3 py-2 text-sm border border-[#E2E8F0] rounded-md hover:bg-[#F8FAFC] text-[#64748B]"
          >
            <Pencil className="w-4 h-4" /> Editar
          </Link>
        </div>
      </div>

      {/* Pipeline */}
      <div className="bg-white rounded-lg border border-[#E2E8F0] p-5">
        <h2 className="text-sm font-semibold text-[#64748B] mb-4 uppercase tracking-wide">Pipeline</h2>
        <ProjectPipeline currentStatus={project.status} />
      </div>

      {/* Progreso general */}
      <div className="bg-white rounded-lg border border-[#E2E8F0] p-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-[#0F172A]">Avance general</span>
          <span className="text-sm font-bold text-[#1E40AF]">{avgProgress}%</span>
        </div>
        <div className="w-full h-2 bg-[#E2E8F0] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#1E40AF] rounded-full transition-all"
            style={{ width: `${avgProgress}%` }}
          />
        </div>
        <p className="text-xs text-[#64748B] mt-1">{totalActivities} actividad{totalActivities !== 1 ? "es" : ""}</p>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="actividades">
        <TabsList className="border-b border-[#E2E8F0] bg-transparent w-full justify-start rounded-none p-0 h-auto">
          {["actividades", "cobranzas", "alertas", "documentos", "auditoria"].map((tab) => (
            <TabsTrigger
              key={tab}
              value={tab}
              className="capitalize rounded-none border-b-2 border-transparent data-[state=active]:border-[#1E40AF] data-[state=active]:text-[#1E40AF] data-[state=active]:shadow-none pb-3 px-4"
            >
              {tab === "auditoria" ? "Auditoría" : tab === "documentos" ? "Documentos" : tab.charAt(0).toUpperCase() + tab.slice(1)}
              {tab === "alertas" && project.alerts.length > 0 && (
                <span className="ml-1.5 bg-[#DC2626] text-white text-[10px] rounded-full px-1.5 py-0.5">
                  {project.alerts.length}
                </span>
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="actividades" className="mt-4">
          <ActivityList
            projectId={id}
            initialActivities={project.activities.map((a) => ({
              id:              a.id,
              name:            a.name,
              description:     a.description,
              status:          a.status,
              progressPercent: a.progressPercent,
              dueDate:         a.dueDate?.toISOString() ?? null,
              assignedTo:      a.assignedTo,
              tasks: a.tasks.map((t) => ({
                id:         t.id,
                name:       t.name,
                status:     t.status,
                dueDate:    t.dueDate?.toISOString() ?? null,
                assignedTo: t.assignedTo,
              })),
            }))}
            users={users}
          />
        </TabsContent>

        <TabsContent value="cobranzas" className="mt-4">
          {canViewInvoices ? (
            <InvoicePanel
              projectId={id}
              canManage={canManageInvoices}
              initialInvoices={project.invoices.map((inv) => ({
                id:            inv.id,
                invoiceNumber: inv.invoiceNumber,
                description:   inv.description,
                amount:        Number(inv.amount),
                issueDate:     inv.issueDate.toISOString(),
                dueDate:       inv.dueDate.toISOString(),
                paidDate:      inv.paidDate?.toISOString() ?? null,
                status:        inv.status,
              }))}
            />
          ) : (
            <p className="text-sm text-[#64748B] py-6 text-center">
              No tenés acceso a las cobranzas de este proyecto.
            </p>
          )}
        </TabsContent>

        <TabsContent value="alertas" className="mt-4">
          {project.alerts.length === 0 ? (
            <p className="text-sm text-[#64748B] py-6 text-center">Sin alertas activas.</p>
          ) : (
            <div className="space-y-2">
              {project.alerts.map((alert) => (
                <div key={alert.id} className="bg-[#FEF2F2] border border-red-100 rounded-lg p-3 text-sm text-red-700">
                  {alert.message}
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="documentos" className="mt-4">
          <DocumentParser />
        </TabsContent>

        <TabsContent value="auditoria" className="mt-4">
          <AuditLogTable
            logs={project.auditLogs.map((l) => ({
              id:        l.id,
              action:    l.action,
              entity:    l.entity,
              createdAt: l.createdAt.toISOString(),
              changes:   l.changes as Record<string, unknown> | null,
              user:      l.user,
            }))}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
