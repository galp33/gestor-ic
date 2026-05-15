import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";

type LogParams = {
  clerkId:   string | null | undefined;
  projectId: string | null | undefined;
  entity:    string;
  entityId:  string;
  action:    string;
  changes?:  Record<string, unknown>;
};

export async function logAction(params: LogParams): Promise<void> {
  try {
    const { clerkId, projectId, entity, entityId, action, changes } = params;

    const userId = clerkId
      ? (await db.user.findUnique({ where: { clerkId }, select: { id: true } }))?.id ?? null
      : null;

    await db.auditLog.create({
      data: {
        userId,
        projectId: projectId ?? null,
        entity,
        entityId,
        action,
        ...(changes !== undefined && { changes: changes as Prisma.InputJsonValue }),
      },
    });
  } catch {
    // Audit failures must never break the main request
  }
}
