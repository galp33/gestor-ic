import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { checkPermission } from "@/lib/permissions";
import { getRole } from "@/lib/auth";

const schema = z.object({
  role: z.enum(["GERENTE_GENERAL", "GERENTE_PROYECTO", "COORDINACION", "CONTABILIDAD", "ESPECIALISTA", "CLIENTE"]),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const role = await getRole();

  if (!role || !checkPermission(role, "usuarios", "manage")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid role" }, { status: 400 });

  const user = await db.user.findUnique({ where: { id }, select: { clerkId: true } });
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const clerk = await clerkClient();
  await clerk.users.updateUserMetadata(user.clerkId, {
    publicMetadata: { role: parsed.data.role },
  });

  await db.user.update({ where: { id }, data: { role: parsed.data.role } });

  return NextResponse.json({ ok: true });
}
