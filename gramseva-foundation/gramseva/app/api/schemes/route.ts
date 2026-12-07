import { NextResponse } from "next/server";
import { z } from "zod";
import { adminClient, configured, publicClient } from "@/lib/supabase";
import { getSession, isStaff } from "@/lib/auth";
const notConfigured = () => NextResponse.json({ error: "Supabase is not configured. See README." }, { status: 503 });
// GET /api/schemes?q=text&page=1 : public, paginated, search
export async function GET(req: Request) {
  if (!configured) return notConfigured();
  const u = new URL(req.url); const q = (u.searchParams.get("q") ?? "").slice(0, 60).replace(/[%,()]/g, "");
  const page = Math.max(1, Number(u.searchParams.get("page")) || 1); const size = 12;
  let query = publicClient().from("government_schemes").select("*", { count: "exact" }).eq("is_published", true)
    .order("name_en").range((page - 1) * size, page * size - 1);
  if (q) query = query.or(`name_en.ilike.%${q}%,summary_en.ilike.%${q}%`);
  const { data, count, error } = await query;
  if (error) return NextResponse.json({ error: "Could not load schemes" }, { status: 500 });
  return NextResponse.json({ data, total: count, page });
}
const Scheme = z.object({ slug: z.string().regex(/^[a-z0-9-]{2,60}$/), name_en: z.string().min(2).max(120), name_hi: z.string().max(120).optional(),
  name_mr: z.string().max(120).optional(), summary_en: z.string().min(5).max(600), summary_hi: z.string().max(600).optional(),
  summary_mr: z.string().max(600).optional(), official_url: z.string().url().optional() });
// POST /api/schemes : admin only
export async function POST(req: Request) {
  if (!configured) return notConfigured();
  const s = await getSession(req); if (!isStaff(s)) return NextResponse.json({ error: "Forbidden" }, { status: s ? 403 : 401 });
  const p = Scheme.safeParse(await req.json().catch(() => null)); if (!p.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  const db = adminClient(); const { data, error } = await db.from("government_schemes").insert(p.data).select().single();
  if (error) return NextResponse.json({ error: "Could not save (duplicate slug?)" }, { status: 409 });
  await db.from("audit_logs").insert({ actor: s!.id, action: `create scheme ${p.data.slug}` });
  return NextResponse.json(data, { status: 201 });
}
