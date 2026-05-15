import { auth, currentUser } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { ProjectStatusBadge } from "@/components/proyectos/ProjectStatusBadge";
import { ActivityStatusBadge } from "@/components/actividades/ActivityStatusBadge";
import { ArrowLeft, Calendar } from "lucide-react";

async function getClientId(userId: string): Promise<string | null> {
  const direct = await db.client.findUnique({ where: { clerkId: userId }, select: { id: true } });
  if (direct) return direct.id;

  const clerkUser = await currentUser();
  const email = clerkUser?.emailAddresses[0]?.emailAddress;
  if (!email) return null;

  const byEmail = await db.client.findFirst({ where: { contactEmail: email }, select: { id: true } });
  if (byEmail) {
    await db.client.update({ where: { id: byEmail.id }, data: { clerkId: userId } });
    return byEmail.id;
  }
  return null;
}

export default async function PortalProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { userId } = await auth();
  if (!userId) return null;

  const clientId = await getClientId(userId);
  if (!clientId) notFound();

  const project = await db.project.findUnique({
    where: { id },
    include: {
      activities: {
        include: { tasks: { select: { id: true, status: true } } },
        orderBy: { createdAt: "asc" },
      },
      phases: { orderBy: { order: "asc" } },
    },
  });

  // Ensure project belongs to this client
  if (!project || project.clientId !== clientId) notFound();

  const totalProgress =
    project.activities.length > 0
      ? Math.round(
          project.activities.reduce((s, a) => s + a.progressPercent, 0) /
            project.activities.length
        )
      : 0;

  const fmt = (d: Date | null) =>
    d
      ? d.toLocaleDateString("es-AR", { day: "2-digit", month: "long", year: "numeric" })
      : "—";

  return (
    <div className="space-y-6">
      {/* Back */}
      <Link href="/portal" className="inline-flex items-center gap-1.5 text-sm text-[#64748B] hover:text-[#1E40AF]">
        <ArrowLeft className="w-4 h-4" /> Volver a mis proyectos
      </Link>

      {/* Header */}
      <div className="bg-white rounded-lg border border-[#E2E8F0] p-5">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <span className="font-mono text-xs text-[#64748B]">{project.code}</span>
            <h1 className="text-xl font-bold text-[#0F172A] mt-0.5">{project.name}</h1>
            {project.description && (
              <p className="text-sm text-[#64748B] mt-1">{project.description}</p>
            )}
          </div>
          <ProjectStatusBadge status={project.status} />
        </div>

        {/* Dates */}
        {(project.startDate || project.endDate) && (
          <div className="flex items-center gap-4 text-xs text-[#64748B] mb-4">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              Inicio: {fmt(project.startDate)}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              Fin estimado: {fmt(project.endDate)}
            </span>
          </div>
        )}

        {/* Overall progress */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-sm font-medium text-[#0F172A]">Avance general</span>
            <span className="text-lg font-bold tabular-nums text-[#1E40AF]">{totalProgress}%</span>
          </div>
          <div className="w-full h-3 bg-[#E2E8F0] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${totalProgress}%`,
                backgroundColor:
                  totalProgress >= 80 ? "#16A34A" : totalProgress >= 40 ? "#1E40AF" : "#F59E0B",
              }}
            />
          </div>
          <p className="text-xs text-[#64748B] mt-1">
            {project.activities.length} actividad{project.activities.length !== 1 ? "es" : ""}
          </p>
        </div>
      </div>

      {/* Activities */}
      {project.activities.length > 0 && (
        <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
          <div className="px-5 py-3 border-b border-[#E2E8F0] bg-[#F8FAFC]">
            <h2 className="text-sm font-semibold text-[#64748B] uppercase tracking-wide">
              Actividades
            </h2>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {project.activities.map((a) => {
              const completedTasks = a.tasks.filter((t) => t.status === "COMPLETED").length;
              return (
                <div key={a.id} className="px-5 py-4">
                  <div className="flex items-center justify-between gap-3 mb-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-medium text-sm text-[#0F172A] truncate">{a.name}</span>
                      <ActivityStatusBadge status={a.status} />
                    </div>
                    <span className="text-sm font-bold tabular-nums text-[#1E40AF] shrink-0">
                      {a.progressPercent}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-[#E2E8F0] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#1E40AF] rounded-full"
                      style={{ width: `${a.progressPercent}%` }}
                    />
                  </div>
                  {a.tasks.length > 0 && (
                    <p className="text-xs text-[#94A3B8] mt-1">
                      {completedTasks}/{a.tasks.length} tareas completadas
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
