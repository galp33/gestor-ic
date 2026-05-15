import { auth, currentUser } from "@clerk/nextjs/server";
import { getRole } from "@/lib/auth";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import type { Role } from "@/types";

export async function GET() {
  const { sessionClaims, userId } = await auth();
  const role = await getRole();
  if (!role || role !== "CLIENTE" || !userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Resolve client record
  let client = await db.client.findUnique({ where: { clerkId: userId } });
  if (!client) {
    const clerkUser = await currentUser();
    const email = clerkUser?.emailAddresses[0]?.emailAddress;
    if (email) {
      client = await db.client.findFirst({ where: { contactEmail: email } });
      if (client) {
        await db.client.update({ where: { id: client.id }, data: { clerkId: userId } });
      }
    }
  }

  if (!client) return NextResponse.json({ error: "Client not found" }, { status: 404 });

  const projects = await db.project.findMany({
    where: { clientId: client.id, status: { not: "LEAD" } },
    include: { activities: { select: { progressPercent: true } } },
    orderBy: { updatedAt: "desc" },
  });

  const result = projects.map((p) => ({
    id:       p.id,
    code:     p.code,
    name:     p.name,
    status:   p.status,
    progress:
      p.activities.length > 0
        ? Math.round(
            p.activities.reduce((s, a) => s + a.progressPercent, 0) / p.activities.length
          )
        : 0,
    updatedAt: p.updatedAt,
  }));

  return NextResponse.json(result);
}
