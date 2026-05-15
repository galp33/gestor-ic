import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { logAction } from "@/lib/audit";
import { checkPermission } from "@/lib/permissions";
import { getRole } from "@/lib/auth";

const patchSchema = z.object({
  name:         z.string().min(1).optional(),
  description:  z.string().optional(),
  status:       z.enum(["PENDING","IN_PROGRESS","COMPLETED","DELAYED"]).optional(),
  assignedToId: z.string().nullable().optional(),
  dueDate:      z.string().nullable().optional(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { userId } = await auth();
  const role = await getRole();
  if (!role || !checkPermission(role, "tareas", "edit")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const data = parsed.data;
  const task = await db.task.update({
    where: { id },
    data: {
      ...(data.name         !== undefined && { name: data.name }),
      ...(data.description  !== undefined && { description: data.description }),
      ...(data.status       !== undefined && { status: data.status }),
      ...(data.assignedToId !== undefined && { assignedToId: data.assignedToId }),
      ...(data.dueDate      !== undefined && { dueDate: data.dueDate ? new Date(data.dueDate) : null }),
      ...(data.status === "COMPLETED" && { completedAt: new Date() }),
      ...(data.status && data.status !== "COMPLETED" && { completedAt: null }),
    },
    include: {
      assignedTo: { select: { id: true, name: true } },
      activity:   { select: { projectId: true } },
    },
  });

  await logAction({ clerkId: userId, projectId: task.activity.projectId, entity: "Task", entityId: id, action: "STATUS_CHANGE", changes: { status: data.status } });

  return NextResponse.json(task);
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const role = await getRole();
  if (!role || !checkPermission(role, "tareas", "delete")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  await db.task.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
