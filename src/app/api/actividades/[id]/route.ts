import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { logAction } from "@/lib/audit";
import { checkPermission } from "@/lib/permissions";
import { getRole } from "@/lib/auth";

const patchSchema = z.object({
  name:            z.string().min(1).optional(),
  description:     z.string().optional(),
  status:          z.enum(["PENDING","IN_PROGRESS","COMPLETED","DELAYED","BLOCKED"]).optional(),
  progressPercent: z.number().int().min(0).max(100).optional(),
  assignedToId:    z.string().nullable().optional(),
  dueDate:         z.string().nullable().optional(),
  startDate:       z.string().nullable().optional(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { userId } = await auth();
  const role = await getRole();
  if (!role || !checkPermission(role, "actividades", "edit")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const prev = await db.activity.findUnique({ where: { id } });
  if (!prev) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const data = parsed.data;
  const isNowComplete = data.status === "COMPLETED" || data.progressPercent === 100;

  const activity = await db.activity.update({
    where: { id },
    data: {
      ...(data.name            !== undefined && { name: data.name }),
      ...(data.description     !== undefined && { description: data.description }),
      ...(data.status          !== undefined && { status: data.status }),
      ...(data.progressPercent !== undefined && { progressPercent: data.progressPercent }),
      ...(data.assignedToId    !== undefined && { assignedToId: data.assignedToId }),
      ...(data.dueDate         !== undefined && { dueDate: data.dueDate ? new Date(data.dueDate) : null }),
      ...(data.startDate       !== undefined && { startDate: data.startDate ? new Date(data.startDate) : null }),
      ...(isNowComplete && { status: "COMPLETED", completedAt: new Date() }),
    },
    include: {
      assignedTo: { select: { id: true, name: true } },
      tasks: {
        include: { assignedTo: { select: { id: true, name: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  await logAction({
    clerkId:   userId,
    projectId: activity.projectId,
    entity:    "Activity",
    entityId:  id,
    action:    data.status && data.status !== prev.status ? "STATUS_CHANGE" : "UPDATE",
    changes:   {
      before: { status: prev.status, progressPercent: prev.progressPercent },
      after:  { status: activity.status, progressPercent: activity.progressPercent },
    },
  });

  return NextResponse.json(activity);
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const role = await getRole();
  if (!role || !checkPermission(role, "actividades", "delete")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const activity = await db.activity.findUnique({ where: { id } });
  if (!activity) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await db.activity.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
