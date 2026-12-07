import { NextResponse } from "next/server";
import { adminClient, configured } from "@/lib/supabase";
import { rateLimited } from "@/lib/auth";
// GET /api/complaints/track?ref=GS-2026-00001 : returns status only, no personal data
export async function GET(req: Request) {
  if (!configured) return NextResponse.json({ error: "Supabase is not configured. See README." }, { status: 503 });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (rateLimited("t" + ip, 30, 600e3)) return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  const ref = (new URL(req.url).searchParams.get("ref") ?? "").slice(0, 20);
  const { data } = await adminClient().from("complaints").select("ref,status,remark,created_at").eq("ref", ref).maybeSingle();
  return data ? NextResponse.json(data) : NextResponse.json({ error: "Not found" }, { status: 404 });
}
