import { auth, currentUser } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import type { Role } from "@/generated/prisma/client";

/** Extract role from JWT claims — handles any Clerk session token key name. */
export function roleFromClaims(sessionClaims: unknown): Role | undefined {
  const c = sessionClaims as Record<string, unknown> | null | undefined;
  return (
    (c?.["metadata"] as { role?: Role } | undefined)?.role ??
    (c?.["user.public_metadata"] as { role?: Role } | undefined)?.role
  );
}

export async function getCurrentUser() {
  const { userId } = await auth();
  if (!userId) return null;

  return db.user.findUnique({ where: { clerkId: userId } });
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");
  return user;
}

export async function getRole(): Promise<Role | null> {
  const { sessionClaims } = await auth();
  // Try all possible JWT template key names
  const claims = sessionClaims as Record<string, unknown> | null;
  const fromMeta = (claims?.["metadata"] as { role?: Role } | undefined)?.role;
  const fromPublicMeta = (claims?.["user.public_metadata"] as { role?: Role } | undefined)?.role;
  if (fromMeta) return fromMeta;
  if (fromPublicMeta) return fromPublicMeta;
  // Fallback: fetch from Clerk API (slower but always correct)
  const user = await currentUser();
  return (user?.publicMetadata?.role as Role | undefined) ?? null;
}

export async function checkRole(requiredRole: Role): Promise<boolean> {
  const role = await getRole();
  if (!role) return false;

  const hierarchy: Role[] = [
    "GERENTE_GENERAL",
    "GERENTE_PROYECTO",
    "COORDINACION",
    "CONTABILIDAD",
    "ESPECIALISTA",
    "CLIENTE",
  ];

  // GERENTE_GENERAL always has access
  if (role === "GERENTE_GENERAL") return true;
  return role === requiredRole;
}

export async function getClerkUser() {
  return currentUser();
}
