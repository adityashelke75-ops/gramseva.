import { configured, publicClient } from "@/lib/supabase";
export const dynamic = "force-dynamic";
export default async function Home() {
  const { data } = configured ? await publicClient().from("government_schemes").select("slug,name_en,summary_en,official_url,verified").eq("is_published", true).order("name_en") : { data: null };
  return (<main className="max-w-4xl mx-auto p-6">
    <h1 className="text-4xl font-bold text-emerald-800">GramSeva</h1>
    <p className="text-lg mb-6">Your Village, Your Services, Your Digital Future.</p>
    <h2 className="text-2xl font-semibold mb-3">Government Schemes</h2>
    {!data && <p className="p-4 rounded-xl bg-amber-100 text-amber-900">Database not configured. Copy .env.example to .env.local and follow the README.</p>}
    <div className="grid gap-4 sm:grid-cols-2">{data?.map((s) => (
      <article key={s.slug} className="rounded-2xl p-4 bg-white/70 backdrop-blur shadow hover:-translate-y-1 transition border-l-4 border-orange-400">
        <h3 className="font-bold">{s.name_en}</h3><p>{s.summary_en}</p>
        <p className="text-sm text-slate-500">{s.verified ? "Verified" : "Sample entry: confirm on the official portal"}</p>
        {s.official_url && <a className="text-emerald-700 underline" href={s.official_url} rel="noopener noreferrer">Official website</a>}
      </article>))}</div></main>);
}
