import { createClient } from "@supabase/supabase-js";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
export const configured = Boolean(url && anon && service);
// Public client: subject to Row Level Security.
export const publicClient = () => createClient(url!, anon!, { auth: { persistSession: false } });
// Server-only client: bypasses RLS. Never import this in client components.
export const adminClient = () => createClient(url!, service!, { auth: { persistSession: false } });
