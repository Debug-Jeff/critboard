import { NextResponse } from "next/server";
import { seedDemoWorkspace } from "~/lib/demo-seed";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await seedDemoWorkspace({ reset: true });
  return NextResponse.json({ ok: true, ...result });
}
