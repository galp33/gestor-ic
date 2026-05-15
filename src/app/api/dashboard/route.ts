import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getRole } from "@/lib/auth";
import type { Role } from "@/types";

export async function GET() {
  const { sessionClaims } = await auth();
  const role = await getRole();
  if (!role || role === "CLIENTE") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const now = new Date();
  const canViewFinancials = ["GERENTE_GENERAL", "GERENTE_PROYECTO", "CONTABILIDAD"].includes(role);

  const [proyectosActivos, tareasVencidas, facturasVencidas, invoiceSum, executionProjects] =
    await Promise.all([
      db.project.count({ where: { status: { in: ["KICKOFF", "EXECUTION", "DELIVERY"] } } }),
      db.task.count({ where: { status: { not: "COMPLETED" }, dueDate: { lt: now } } }),
      db.invoice.count({ where: { status: "OVERDUE" } }),
      canViewFinancials
        ? db.invoice.aggregate({ where: { status: { in: ["SENT", "OVERDUE"] } }, _sum: { amount: true } })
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
    ]);

  const projectsWithProgress = executionProjects.map((p) => ({
    id:       p.id,
    name:     p.name,
    code:     p.code,
    progress: p.activities.length > 0
      ? Math.round(p.activities.reduce((s, a) => s + a.progressPercent, 0) / p.activities.length)
      : 0,
  }));

  const avancePromedio =
    projectsWithProgress.length > 0
      ? Math.round(
          projectsWithProgress.reduce((s, p) => s + p.progress, 0) / projectsWithProgress.length
        )
      : 0;

  return NextResponse.json({
    stats: {
      proyectosActivos,
      tareasVencidas,
      facturasVencidas,
      avancePromedio,
      valorPorCobrar: invoiceSum?._sum?.amount ?? null,
    },
    projectsWithProgress,
  });
}
