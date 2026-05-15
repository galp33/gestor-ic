import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { checkPermission } from "@/lib/permissions";
import { getRole } from "@/lib/auth";
import type { Role } from "@/types";

const schema = z.object({
  name:         z.string().min(1, "Requerido"),
  ruc:          z.string().optional(),
  contactName:  z.string().min(1, "Requerido"),
  contactEmail: z.string().email("Email inválido"),
  contactPhone: z.string().optional(),
});

export async function GET() {
  const { sessionClaims } = await auth();
  const role = await getRole();
  if (!role || role === "CLIENTE" || role === "ESPECIALISTA" || role === "CONTABILIDAD") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const clients = await db.client.findMany({ orderBy: { name: "asc" } });
  return NextResponse.json(clients);
}

export async function POST(req: Request) {
  const { sessionClaims } = await auth();
  const role = await getRole();
  if (!role || !checkPermission(role, "clientes", "create")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  try {
    const client = await db.client.create({ data: parsed.data });
    return NextResponse.json(client, { status: 201 });
  } catch (err) {
    console.error("[POST /api/clientes]", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
