import { adminClient } from "./supabase";
export type Session = { id: string; role: "citizen" | "admin" | "superadmin" };
// Reads "Authorization: Bearer <supabase access token>" and looks up the role in the database.
export async function getSession(req: Request): Promise<Session | null> {
  const token = req.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!token) return null;
  const db = adminClient();
  const { data } = await db.auth.getUser(token);
  if (!data.user) return null;
  const { data: p } = await db.from("profiles").select("role").eq("id", data.user.id).single();
  return p ? { id: data.user.id, role: p.role } : null;
}
export const isStaff = (s: Session | null) => s?.role === "admin" || s?.role === "superadmin";
const hits = new Map<string, number[]>();
export function rateLimited(key: string, max: number, ms: number) {
  const now = Date.now(); const a = (hits.get(key) ?? []).filter((t) => now - t < ms);
  a.push(now); hits.set(key, a); return a.length > max;
}
