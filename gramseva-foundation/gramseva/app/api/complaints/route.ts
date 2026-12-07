import { NextResponse } from "next/server";
import { z } from "zod";
import { adminClient, configured } from "@/lib/supabase";
import { getSession, rateLimited } from "@/lib/auth";
const C = z.object({ name: z.string().trim().min(2).max(80), mobile: z.string().regex(/^[6-9]\d{9}$/),
  category: z.string().trim().min(2).max(40), description: z.string().trim().min(10).max(1000) });
// POST /api/complaints : anyone (logged-in citizens get it linked to their account)
export async function POST(req: Request) {
  if (!configured) return NextResponse.json({ error: "Supabase is not configured. See README." }, { status: 503 });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (rateLimited("c" + ip, 5, 3600e3)) return NextResponse.json({ error: "Too many complaints. Try later." }, { status: 429 });
  const p = C.safeParse(await req.json().catch(() => null)); if (!p.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  const s = await getSession(req);
  const { data, error } = await adminClient().from("complaints").insert({ ...p.data, user_id: s?.id ?? null }).select("ref").single();
  if (error) return NextResponse.json({ error: "Could not save complaint" }, { status: 500 });
  return NextResponse.json({ ref: data.ref }, { status: 201 });
}
