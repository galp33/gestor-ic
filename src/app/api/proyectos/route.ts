import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { logAction } from "@/lib/audit";
import { checkPermission } from "@/lib/permissions";
import { getRole } from "@/lib/auth";
import type { Role } from "@/types";

const createSchema = z.object({
  code:          z.string().min(1),
  name:          z.string().min(1),
  description:   z.string().optional(),
  clientId:      z.string().min(1),
  status:        z.enum(["LEAD","PROPOSAL","NEGOTIATION","CONTRACT_REVIEW","KICKOFF","EXECUTION","DELIVERY","CLOSED","LOST"]).default("LEAD"),
  startDate:     z.string().optional(),
  endDate:       z.string().optional(),
  contractValue: z.string().optional(),
  managerId:     z.string().optional(),
});

export async function GET(req: Request) {
  const { sessionClaims } = await auth();
  const role = await getRole();
  if (!role || role === "CLIENTE") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const page   = parseInt(searchParams.get("page")   ?? "1");
  const limit  = parseInt(searchParams.get("limit")  ?? "20");
  const status = searchParams.get("status") ?? undefined;
  const search = searchParams.get("search") ?? undefined;

  const where = {
    ...(status && { status: status as never }),
    ...(search && {
      OR: [
        { name:  { contains: search, mode: "insensitive" as const } },
        { code:  { contains: search, mode: "insensitive" as const } },
      ],
    }),
  };

  const [projects, total] = await Promise.all([
    db.project.findMany({
      where,
      include: { client: true, manager: { select: { name: true } } },
      orderBy: { updatedAt: "desc" },
      take: limit,
      skip: (page - 1) * limit,
    }),
    db.project.count({ where }),
  ]);

  return NextResponse.json({ projects, total, page, limit });
}

export async function POST(req: Request) {
  const { sessionClaims, userId } = await auth();
  const role = await getRole();
  if (!role || !checkPermission(role, "proyectos", "create")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const data = parsed.data;

  const project = await db.project.create({
    data: {
      code:          data.code,
      name:          data.name,
      description:   data.description,
      clientId:      data.clientId,
      status:        data.status,
      startDate:     data.startDate ? new Date(data.startDate) : undefined,
      endDate:       data.endDate   ? new Date(data.endDate)   : undefined,
      contractValue: data.contractValue ? parseFloat(data.contractValue) : undefined,
      managerId:     data.managerId || undefined,
    },
    include: { client: true },
  });

  await logAction({ clerkId: userId, projectId: project.id, entity: "Project", entityId: project.id, action: "CREATE" });

  return NextResponse.json(project, { status: 201 });
}
