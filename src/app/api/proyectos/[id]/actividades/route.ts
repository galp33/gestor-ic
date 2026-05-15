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
  phaseId:      z.string().optional(),
  assignedToId: z.string().optional(),
  startDate:    z.string().optional(),
  dueDate:      z.string().optional(),
});

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const role = await getRole();
  if (!role || !checkPermission(role, "actividades", "view")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id: projectId } = await params;
  const activities = await db.activity.findMany({
    where: { projectId },
    include: {
      assignedTo: { select: { id: true, name: true } },
      tasks: {
        include: { assignedTo: { select: { id: true, name: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(activities);
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { userId } = await auth();
  const role = await getRole();
  if (!role || !checkPermission(role, "actividades", "create")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id: projectId } = await params;
  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const data = parsed.data;
  const activity = await db.activity.create({
    data: {
      projectId,
      name:         data.name,
      description:  data.description,
      phaseId:      data.phaseId    || null,
      assignedToId: data.assignedToId || null,
      startDate:    data.startDate  ? new Date(data.startDate) : null,
      dueDate:      data.dueDate    ? new Date(data.dueDate)   : null,
    },
    include: {
      assignedTo: { select: { id: true, name: true } },
      tasks: true,
    },
  });

  await logAction({ clerkId: userId, projectId, entity: "Activity", entityId: activity.id, action: "CREATE", changes: { name: activity.name } });

  return NextResponse.json(activity, { status: 201 });
}
