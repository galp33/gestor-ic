import { NextResponse } from "next/server";
import { generateAlerts } from "@/lib/alerts";

export async function POST(req: Request) {
  const authHeader = req.headers.get("authorization");
  const secret = process.env.CRON_SECRET;

  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await generateAlerts();
  return NextResponse.json({ ok: true, ...result });
}

// Vercel Cron calls GET for scheduled jobs
export async function GET(req: Request) {
  return POST(req);
}
