import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { logAction } from "@/lib/audit";
import { checkPermission } from "@/lib/permissions";
import { getRole } from "@/lib/auth";

const createSchema = z.object({
  name:         z.string().min(1),
  description:  z.string().optional(),
  assignedToId: z.string().optional(),
  dueDate:      z.string().optional(),
});

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const role = await getRole();
  if (!role || !checkPermission(role, "tareas", "view")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id: activityId } = await params;
  const tasks = await db.task.findMany({
    where: { activityId },
    include: { assignedTo: { select: { id: true, name: true } } },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(tasks);
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { userId } = await auth();
  const role = await getRole();
  if (!role || !checkPermission(role, "tareas", "create")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id: activityId } = await params;
  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const activity = await db.activity.findUnique({ where: { id: activityId } });
  if (!activity) return NextResponse.json({ error: "Activity not found" }, { status: 404 });

  const data = parsed.data;
  const task = await db.task.create({
    data: {
      activityId,
      name:         data.name,
      description:  data.description,
      assignedToId: data.assignedToId || null,
      dueDate:      data.dueDate ? new Date(data.dueDate) : null,
    },
    include: { assignedTo: { select: { id: true, name: true } } },
  });

  await logAction({ clerkId: userId, projectId: activity.projectId, entity: "Task", entityId: task.id, action: "CREATE", changes: { name: task.name } });

  return NextResponse.json(task, { status: 201 });
}
