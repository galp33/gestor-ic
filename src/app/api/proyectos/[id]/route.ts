import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { logAction } from "@/lib/audit";
import { checkPermission } from "@/lib/permissions";
import { getRole } from "@/lib/auth";

const patchSchema = z.object({
  name:          z.string().min(1).optional(),
  description:   z.string().optional(),
  status:        z.enum(["LEAD","PROPOSAL","NEGOTIATION","CONTRACT_REVIEW","KICKOFF","EXECUTION","DELIVERY","CLOSED","LOST"]).optional(),
  startDate:     z.string().optional(),
  endDate:       z.string().optional(),
  contractValue: z.string().optional(),
  managerId:     z.string().optional(),
});

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const role = await getRole();
  if (!role || role === "CLIENTE") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const project = await db.project.findUnique({
    where: { id },
    include: {
      client:     true,
      manager:    { select: { id: true, name: true } },
      phases:     { orderBy: { order: "asc" } },
      activities: { include: { assignedTo: { select: { id: true, name: true } }, tasks: true } },
      invoices:   true,
      alerts:     { where: { isRead: false }, orderBy: { createdAt: "desc" } },
      auditLogs:  { include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 20 },
    },
  });

  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(project);
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { userId } = await auth();
  const role = await getRole();
  if (!role || !checkPermission(role, "proyectos", "edit")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const prev = await db.project.findUnique({ where: { id } });
  if (!prev) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const data = parsed.data;
  const project = await db.project.update({
    where: { id },
    data: {
      ...(data.name        && { name: data.name }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.status      && { status: data.status }),
      ...(data.startDate   && { startDate: new Date(data.startDate) }),
      ...(data.endDate     && { endDate:   new Date(data.endDate) }),
      ...(data.contractValue && { contractValue: parseFloat(data.contractValue) }),
      ...(data.managerId   !== undefined && { managerId: data.managerId || null }),
    },
  });

  await logAction({
    clerkId:   userId,
    projectId: id,
    entity:    "Project",
    entityId:  id,
    action:    data.status && data.status !== prev.status ? "STATUS_CHANGE" : "UPDATE",
    changes:   { before: { status: prev.status }, after: { status: project.status } },
  });

  return NextResponse.json(project);
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const role = await getRole();
  if (!role || !checkPermission(role, "proyectos", "delete")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  await db.project.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
