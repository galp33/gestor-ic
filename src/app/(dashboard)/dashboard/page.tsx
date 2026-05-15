import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { getRole } from "@/lib/auth";
import { FolderKanban, TrendingUp, AlertTriangle, Receipt, DollarSign } from "lucide-react";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { ProgressChart } from "@/components/dashboard/ProgressChart";
import { ProjectProgressList } from "@/components/dashboard/ProjectProgressList";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import type { Role } from "@/types";

export default async function DashboardPage() {
  const { sessionClaims } = await auth();
  const role = await getRole();
  const canViewFinancials =
    role && ["GERENTE_GENERAL", "GERENTE_PROYECTO", "CONTABILIDAD"].includes(role);

  const now = new Date();

  const [proyectosActivos, tareasVencidas, facturasVencidas, invoiceSum, executionProjects, recentLogs] =
    await Promise.all([
      db.project.count({ where: { status: { in: ["KICKOFF", "EXECUTION", "DELIVERY"] } } }),
      db.task.count({ where: { status: { not: "COMPLETED" }, dueDate: { lt: now } } }),
      db.invoice.count({ where: { status: "OVERDUE" } }),
      canViewFinancials
        ? db.invoice.aggregate({
            where: { status: { in: ["SENT", "OVERDUE"] } },
            _sum: { amount: true },
          })
        : null,
      db.project.findMany({
        where: { status: "EXECUTION" },
        select: {
          id: true, name: true, code: true,
          activities: { select: { progressPercent: true } },
        },
        orderBy: { updatedAt: "desc" },
        take: 10,
      }),
      db.auditLog.findMany({
        take: 8,
        orderBy: { createdAt: "desc" },
        include: {
          user:    { select: { name: true } },
          project: { select: { id: true, name: true, code: true } },
        },
      }),
    ]);

  const projectsWithProgress = executionProjects.map((p) => ({
    id:       p.id,
    name:     p.name,
    code:     p.code,
    progress:
      p.activities.length > 0
        ? Math.round(
            p.activities.reduce((s, a) => s + a.progressPercent, 0) / p.activities.length
          )
        : 0,
  }));

  const avancePromedio =
    projectsWithProgress.length > 0
      ? Math.round(
          projectsWithProgress.reduce((s, p) => s + p.progress, 0) / projectsWithProgress.length
        )
      : 0;

  const valorPorCobrar = invoiceSum?._sum?.amount
    ? Number(invoiceSum._sum.amount).toLocaleString("es-AR", {
        style: "currency",
        currency: "ARS",
        maximumFractionDigits: 0,
      })
    : null;

  const serializedLogs = recentLogs.map((l) => ({
    id:        l.id,
    action:    l.action,
    entity:    l.entity,
    createdAt: l.createdAt.toISOString(),
    user:      l.user,
    project:   l.project,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Dashboard</h1>
        <p className="text-sm text-[#64748B] mt-0.5">Resumen general de proyectos y alertas</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          label="Proyectos activos"
          value={proyectosActivos}
          icon={FolderKanban}
          iconBg="bg-[#EFF6FF]"
          iconColor="text-[#1E40AF]"
        />
        <StatsCard
          label="Avance promedio"
          value={`${avancePromedio}%`}
          icon={TrendingUp}
          iconBg="bg-[#F0FDF4]"
          iconColor="text-[#16A34A]"
          trend={avancePromedio >= 60 ? "up" : avancePromedio >= 30 ? "neutral" : "down"}
          trendLabel="en ejecución"
        />
        <StatsCard
          label="Tareas vencidas"
          value={tareasVencidas}
          icon={AlertTriangle}
          iconBg={tareasVencidas > 0 ? "bg-[#FFF7ED]" : "bg-[#F0FDF4]"}
          iconColor={tareasVencidas > 0 ? "text-[#D97706]" : "text-[#16A34A]"}
          trend={tareasVencidas > 0 ? "down" : "neutral"}
          trendLabel={tareasVencidas > 0 ? "requieren atención" : "todo al día"}
        />
        <StatsCard
          label="Facturas vencidas"
          value={facturasVencidas}
          icon={Receipt}
          iconBg={facturasVencidas > 0 ? "bg-[#FEF2F2]" : "bg-[#F0FDF4]"}
          iconColor={facturasVencidas > 0 ? "text-[#DC2626]" : "text-[#16A34A]"}
          trend={facturasVencidas > 0 ? "down" : "neutral"}
          trendLabel={facturasVencidas > 0 ? "overdue" : "al día"}
        />
      </div>

      {/* Financial stat — only for finance roles */}
      {canViewFinancials && valorPorCobrar && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatsCard
            label="Por cobrar (enviadas + vencidas)"
            value={valorPorCobrar}
            icon={DollarSign}
            iconBg="bg-[#EFF6FF]"
            iconColor="text-[#1E40AF]"
          />
        </div>
      )}

      {/* Chart + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Progress chart */}
          <div className="bg-white rounded-lg border border-[#E2E8F0] p-5">
            <h2 className="text-sm font-semibold text-[#64748B] uppercase tracking-wide mb-4">
              Avance por proyecto (en ejecución)
            </h2>
            <ProgressChart projects={projectsWithProgress} />
          </div>

          {/* Project progress list */}
          <div className="bg-white rounded-lg border border-[#E2E8F0] p-5">
            <h2 className="text-sm font-semibold text-[#64748B] uppercase tracking-wide mb-4">
              Detalle de avance
            </h2>
            <ProjectProgressList projects={projectsWithProgress} />
          </div>
        </div>

        {/* Recent activity */}
        <div className="bg-white rounded-lg border border-[#E2E8F0] p-5">
          <h2 className="text-sm font-semibold text-[#64748B] uppercase tracking-wide mb-2">
            Actividad reciente
          </h2>
          <RecentActivity logs={serializedLogs} />
        </div>
      </div>
    </div>
  );
}
