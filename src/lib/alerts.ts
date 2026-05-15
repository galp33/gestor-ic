import { db } from "@/lib/db";
import {
  sendTaskDelayedEmail,
  sendProgressDeviationEmail,
  sendInvoiceOverdueEmail,
} from "@/lib/email";
import type { Severity } from "@/types";

export async function generateAlerts(): Promise<{ created: number; skipped: number }> {
  const now = new Date();
  let created = 0;
  let skipped = 0;

  // ── 1. TASK_DELAYED ──────────────────────────────────────────────────────────
  const overdueByActivity = await db.task.groupBy({
    by: ["activityId"],
    where: { status: { not: "COMPLETED" }, dueDate: { lt: now } },
    _count: { id: true },
  });

  const activityIds = overdueByActivity.map((g) => g.activityId);
  const activities = await db.activity.findMany({
    where: { id: { in: activityIds } },
    select: { id: true, projectId: true },
  });
  const activityToProject = new Map(activities.map((a) => [a.id, a.projectId]));

  const overduePerProject = new Map<string, number>();
  for (const group of overdueByActivity) {
    const projectId = activityToProject.get(group.activityId);
    if (!projectId) continue;
    overduePerProject.set(projectId, (overduePerProject.get(projectId) ?? 0) + group._count.id);
  }

  for (const [projectId, count] of overduePerProject) {
    const exists = await db.alert.findFirst({
      where: { projectId, type: "TASK_DELAYED", isRead: false },
    });
    if (exists) { skipped++; continue; }

    const severity: Severity = count >= 4 ? "HIGH" : count >= 2 ? "MEDIUM" : "LOW";

    await db.alert.create({
      data: {
        projectId,
        type:    "TASK_DELAYED",
        severity,
        message: `${count} tarea${count !== 1 ? "s" : ""} vencida${count !== 1 ? "s" : ""} sin completar.`,
      },
    });
    created++;

    if (severity === "HIGH") {
      const project = await db.project.findUnique({
        where: { id: projectId },
        select: { name: true, code: true, manager: { select: { email: true } } },
      });
      if (project?.manager?.email) {
        await sendTaskDelayedEmail({
          projectName: project.name,
          projectCode: project.code,
          taskCount:   count,
          toEmails:    [project.manager.email],
        }).catch(() => {}); // never let email failure break the cron
      }
    }
  }

  // ── 2. PROGRESS_DEVIATION ────────────────────────────────────────────────────
  const executionProjects = await db.project.findMany({
    where: { status: "EXECUTION", startDate: { not: null }, endDate: { not: null } },
    select: {
      id:         true,
      name:       true,
      code:       true,
      startDate:  true,
      endDate:    true,
      manager:    { select: { email: true } },
      activities: { select: { progressPercent: true } },
    },
  });

  for (const project of executionProjects) {
    if (!project.startDate || !project.endDate) continue;
    if (project.endDate <= now) continue;

    const totalMs    = project.endDate.getTime() - project.startDate.getTime();
    const elapsedMs  = now.getTime() - project.startDate.getTime();
    const timeElapsed = Math.max(0, Math.min(100, Math.round((elapsedMs / totalMs) * 100)));

    const progress =
      project.activities.length > 0
        ? Math.round(
            project.activities.reduce((s, a) => s + a.progressPercent, 0) /
              project.activities.length
          )
        : 0;

    const deviation = timeElapsed - progress;
    if (deviation <= 15) continue;

    const exists = await db.alert.findFirst({
      where: { projectId: project.id, type: "PROGRESS_DEVIATION", isRead: false },
    });
    if (exists) { skipped++; continue; }

    const severity: Severity =
      deviation > 60 ? "CRITICAL" : deviation > 40 ? "HIGH" : deviation > 25 ? "MEDIUM" : "LOW";

    await db.alert.create({
      data: {
        projectId: project.id,
        type:      "PROGRESS_DEVIATION",
        severity,
        message:   `Desvío de avance: ${timeElapsed}% del tiempo transcurrido pero solo ${progress}% de avance (desvío ${deviation}%).`,
      },
    });
    created++;

    if ((severity === "HIGH" || severity === "CRITICAL") && project.manager?.email) {
      await sendProgressDeviationEmail({
        projectName: project.name,
        projectCode: project.code,
        deviation,
        timeElapsed,
        progress,
        toEmails: [project.manager.email],
      }).catch(() => {});
    }
  }

  // ── 3. INVOICE_OVERDUE ───────────────────────────────────────────────────────
  const overdueInvoices = await db.invoice.findMany({
    where: { status: { in: ["SENT", "OVERDUE"] }, dueDate: { lt: now } },
    select: { id: true, projectId: true, status: true },
  });

  const sentIds = overdueInvoices.filter((i) => i.status === "SENT").map((i) => i.id);
  if (sentIds.length > 0) {
    await db.invoice.updateMany({ where: { id: { in: sentIds } }, data: { status: "OVERDUE" } });
  }

  const overdueInvoicesByProject = new Map<string, number>();
  for (const inv of overdueInvoices) {
    if (!inv.projectId) continue;
    overdueInvoicesByProject.set(
      inv.projectId,
      (overdueInvoicesByProject.get(inv.projectId) ?? 0) + 1
    );
  }

  // Load finance recipients once (shared across all invoice alerts)
  const financeUsers =
    overdueInvoicesByProject.size > 0
      ? await db.user.findMany({
          where: { role: { in: ["CONTABILIDAD", "GERENTE_GENERAL"] } },
          select: { email: true },
        })
      : [];
  const financeEmails = financeUsers.map((u) => u.email);

  for (const [projectId, count] of overdueInvoicesByProject) {
    const exists = await db.alert.findFirst({
      where: { projectId, type: "INVOICE_OVERDUE", isRead: false },
    });
    if (exists) { skipped++; continue; }

    await db.alert.create({
      data: {
        projectId,
        type:     "INVOICE_OVERDUE",
        severity: "HIGH",
        message:  `${count} factura${count !== 1 ? "s" : ""} vencida${count !== 1 ? "s" : ""} sin cobrar.`,
      },
    });
    created++;

    if (financeEmails.length > 0) {
      const project = await db.project.findUnique({
        where:  { id: projectId },
        select: { name: true, code: true },
      });
      if (project) {
        await sendInvoiceOverdueEmail({
          projectName:  project.name,
          projectCode:  project.code,
          invoiceCount: count,
          toEmails:     financeEmails,
        }).catch(() => {});
      }
    }
  }

  return { created, skipped };
}
