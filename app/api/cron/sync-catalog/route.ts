import { NextRequest, NextResponse } from "next/server";

import { syncCatalog } from "@/lib/sync-catalog";

export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await syncCatalog();
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error("Cron catalog sync failed:", error);
    return NextResponse.json({ ok: false, error: String(error) }, { status: 500 });
  }
}
