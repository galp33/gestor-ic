import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { logAction } from "@/lib/audit";
import { checkPermission } from "@/lib/permissions";
import { getRole } from "@/lib/auth";

const patchSchema = z.object({
  status:        z.enum(["PENDING","SENT","OVERDUE","PAID","PARTIAL"]).optional(),
  description:   z.string().optional(),
  amount:        z.number().positive().optional(),
  dueDate:       z.string().optional(),
  paidDate:      z.string().nullable().optional(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { userId } = await auth();
  const role = await getRole();
  if (!role || !checkPermission(role, "facturas", "edit")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const prev = await db.invoice.findUnique({ where: { id } });
  if (!prev) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const data = parsed.data;
  const invoice = await db.invoice.update({
    where: { id },
    data: {
      ...(data.status      !== undefined && { status: data.status }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.amount      !== undefined && { amount: data.amount }),
      ...(data.dueDate     !== undefined && { dueDate: new Date(data.dueDate) }),
      ...(data.paidDate    !== undefined && {
        paidDate: data.paidDate ? new Date(data.paidDate) : null,
      }),
      ...(data.status === "PAID" && !prev.paidDate && { paidDate: new Date() }),
    },
  });

  await logAction({
    clerkId:   userId,
    projectId: invoice.projectId,
    entity:    "Invoice",
    entityId:  id,
    action:    data.status && data.status !== prev.status ? "STATUS_CHANGE" : "UPDATE",
    changes:   { before: { status: prev.status }, after: { status: invoice.status } },
  });

  return NextResponse.json(invoice);
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const role = await getRole();
  if (!role || !checkPermission(role, "facturas", "delete")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  await db.invoice.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
