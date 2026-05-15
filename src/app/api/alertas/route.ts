import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getRole } from "@/lib/auth";
import type { Role, AlertType } from "@/types";

const VALID_TYPES: AlertType[] = [
  "TASK_DELAYED", "ACTIVITY_DELAYED", "PROGRESS_DEVIATION", "INVOICE_OVERDUE", "PROJECT_AT_RISK",
];

export async function GET(req: Request) {
  const { sessionClaims } = await auth();
  const role = await getRole();
  if (!role || role === "CLIENTE") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const unreadOnly = searchParams.get("unread") === "true";
  const countOnly  = searchParams.get("count")  === "true";
  const rawType    = searchParams.get("type");
  const typeFilter = rawType && VALID_TYPES.includes(rawType as AlertType) ? (rawType as AlertType) : null;
  const page       = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
  const take       = 20;

  const where = {
    ...(unreadOnly && { isRead: false }),
    ...(typeFilter && { type: typeFilter }),
  };

  if (countOnly) {
    const count = await db.alert.count({ where });
    return NextResponse.json({ count });
  }

  const [alerts, total] = await Promise.all([
    db.alert.findMany({
      where,
      include: { project: { select: { id: true, name: true, code: true } } },
      orderBy: { createdAt: "desc" },
      take,
      skip: (page - 1) * take,
    }),
    db.alert.count({ where }),
  ]);

  return NextResponse.json({ alerts, total, page, pages: Math.ceil(total / take) });
}
