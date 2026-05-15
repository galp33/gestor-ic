import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getRole } from "@/lib/auth";

export async function PATCH(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const role = await getRole();
  if (!role || role === "CLIENTE") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const alert = await db.alert.update({ where: { id }, data: { isRead: true } });
  return NextResponse.json(alert);
}
