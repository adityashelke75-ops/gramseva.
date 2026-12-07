// One-time command: SUPERADMIN_EMAIL=... SUPERADMIN_PASSWORD=... npm run create-superadmin
import { createClient } from "@supabase/supabase-js";
const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key, SUPERADMIN_EMAIL: email, SUPERADMIN_PASSWORD: pw } = process.env;
if (!url || !key || !email || !pw || pw.length < 12) { console.error("Set NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD (12+ chars)."); process.exit(1); }
const db = createClient(url, key, { auth: { persistSession: false } });
if ((await db.from("profiles").select("id").eq("role", "superadmin").limit(1)).data?.length) { console.error("A superadmin already exists. Aborting."); process.exit(1); }
const { data, error } = await db.auth.admin.createUser({ email, password: pw, email_confirm: true });
if (error) { console.error(error.message); process.exit(1); }
await db.from("profiles").update({ role: "superadmin" }).eq("id", data.user.id);
console.log("Superadmin created:", email);
