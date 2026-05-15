import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { logAction } from "@/lib/audit";
import { checkPermission } from "@/lib/permissions";
import { getRole } from "@/lib/auth";

const createSchema = z.object({
  invoiceNumber: z.string().min(1),
  description:   z.string().optional(),
  amount:        z.number().positive(),
  issueDate:     z.string(),
  dueDate:       z.string(),
});

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const role = await getRole();
  if (!role || !checkPermission(role, "facturas", "view")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id: projectId } = await params;
  const invoices = await db.invoice.findMany({
    where: { projectId },
    orderBy: { dueDate: "asc" },
  });

  return NextResponse.json(invoices);
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { userId } = await auth();
  const role = await getRole();
  if (!role || !checkPermission(role, "facturas", "create")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id: projectId } = await params;
  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const data = parsed.data;
  const invoice = await db.invoice.create({
    data: {
      projectId,
      invoiceNumber: data.invoiceNumber,
      description:   data.description,
      amount:        data.amount,
      issueDate:     new Date(data.issueDate),
      dueDate:       new Date(data.dueDate),
    },
  });

  await logAction({ clerkId: userId, projectId, entity: "Invoice", entityId: invoice.id, action: "CREATE", changes: { invoiceNumber: invoice.invoiceNumber, amount: invoice.amount.toString() } });

  return NextResponse.json(invoice, { status: 201 });
}
