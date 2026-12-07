"use client";
import { useState } from "react";
export default function Complaints() {
  const [msg, setMsg] = useState(""); const [track, setTrack] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = e.currentTarget;
    const r = await fetch("/api/complaints", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(f))) });
    const d = await r.json(); setMsg(r.ok ? `Submitted. Reference: ${d.ref}` : d.error); if (r.ok) f.reset();
  }
  async function check(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const ref = String(new FormData(e.currentTarget).get("ref"));
    const r = await fetch("/api/complaints/track?ref=" + encodeURIComponent(ref)); const d = await r.json();
    setTrack(r.ok ? `${d.ref}: ${d.status}${d.remark ? " - " + d.remark : ""}` : d.error);
  }
  const inp = "w-full rounded-lg border p-3 text-slate-900";
  return (<main className="max-w-xl mx-auto p-6 space-y-4">
    <h1 className="text-3xl font-bold">Register a Complaint</h1>
    <form onSubmit={submit} className="space-y-3">
      <input name="name" required className={inp} placeholder="Your name" />
      <input name="mobile" required pattern="[6-9][0-9]{9}" className={inp} placeholder="10-digit mobile" />
      <input name="category" required className={inp} placeholder="Category (water, road, ...)" />
      <textarea name="description" required minLength={10} className={inp} placeholder="Describe the problem" />
      <button className="rounded-lg bg-orange-500 px-5 py-3 font-bold text-white">Submit</button></form>
    <p role="status">{msg}</p>
    <h2 className="text-2xl font-semibold">Track Complaint</h2>
    <form onSubmit={check} className="flex gap-2"><input name="ref" required className={inp} placeholder="GS-2026-00001" /><button className="rounded-lg bg-emerald-700 px-5 text-white">Check</button></form>
    <p role="status">{track}</p></main>);
}
