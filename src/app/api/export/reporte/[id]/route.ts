import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { checkPermission } from "@/lib/permissions";
import { generateProjectReport } from "@/lib/pdf";
import { getRole } from "@/lib/auth";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const role = await getRole();

  if (!role || !checkPermission(role, "proyectos", "edit")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const project = await db.project.findUnique({
    where: { id },
    include: {
      client:  { select: { name: true } },
      manager: { select: { name: true } },
      activities: {
        include: { tasks: { select: { id: true, status: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const overallProgress =
    project.activities.length > 0
      ? Math.round(
          project.activities.reduce((s, a) => s + a.progressPercent, 0) /
            project.activities.length
        )
      : 0;

  const buffer = await generateProjectReport({
    code:         project.code,
    name:         project.name,
    description:  project.description,
    status:       project.status,
    startDate:    project.startDate,
    endDate:      project.endDate,
    clientName:   project.client.name,
    managerName:  project.manager?.name ?? null,
    overallProgress,
    activities: project.activities.map((a) => ({
      name:            a.name,
      status:          a.status,
      progressPercent: a.progressPercent,
      completedTasks:  a.tasks.filter((t) => t.status === "COMPLETED").length,
      totalTasks:      a.tasks.length,
    })),
  });

  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type":        "application/pdf",
      "Content-Disposition": `attachment; filename="reporte-${project.code}.pdf"`,
    },
  });
}
