import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getRole } from "@/lib/auth";

export async function GET() {
  const { userId, sessionClaims } = await auth();
  const user = await currentUser();
  const role = await getRole();
  return NextResponse.json({
    userId,
    sessionClaims,
    publicMetadata: user?.publicMetadata,
    roleFromGetRole: role,
  });
}
