import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "GramSeva", description: "Your Village, Your Services, Your Digital Future." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>
    <header className="bg-gradient-to-r from-emerald-700 to-teal-600 text-white p-4 flex gap-6 items-center">
      <Link href="/" className="text-xl font-bold">GramSeva</Link><Link href="/">Schemes</Link><Link href="/complaints">Complaints</Link>
    </header>{children}</body></html>);
}
