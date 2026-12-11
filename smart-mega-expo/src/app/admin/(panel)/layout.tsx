import Link from "next/link";
import { redirect } from "next/navigation";
import { MODULES } from "@/server/admin-modules";
import { ROLE_LABELS, can, getSession } from "@/server/auth";
import { isDemoMode } from "@/lib/config";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await getSession();
  if (!user) redirect("/admin/login");
  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[230px_1fr]">
      <aside className="bg-navy-deep text-white lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto">
        <div className="flex items-center justify-between gap-3 px-4 py-4">
          <Link href="/admin" className="font-[family-name:var(--font-head)] text-xl font-bold uppercase tracking-wide">Smart Mega <span className="text-yellow">Admin</span></Link>
          <Link href="/" className="text-xs underline opacity-80 lg:hidden">Website</Link>
        </div>
        <nav aria-label="Admin modules" className="flex gap-1 overflow-x-auto px-2 pb-3 lg:block lg:space-y-0.5">
          {MODULES.filter((m) => can(user, m.id)).map((m) => (
            <Link key={m.id} href={m.id === "dashboard" ? "/admin" : `/admin/${m.id}`} className="block whitespace-nowrap rounded-md px-3 py-2 text-sm font-semibold text-white/85 hover:bg-white/10 hover:text-white">{m.label}</Link>
          ))}
        </nav>
        <div className="hidden border-t border-white/15 p-4 text-sm lg:block">
          <p className="font-semibold">{user.name}</p>
          <p className="text-white/70">{ROLE_LABELS[user.role]}</p>
          <form method="post" action="/api/admin/logout" className="mt-3"><button className="underline">Sign out</button></form>
          <Link href="/" className="mt-2 block underline opacity-80">View website</Link>
        </div>
      </aside>
      <div className="min-w-0">
        {isDemoMode() && <p className="bg-yellow px-4 py-2 text-center text-sm font-semibold text-navy-deep">Demonstration mode: every record shown here is fictional sample data. Nothing is stored and no payment or message is processed.</p>}
        <div className="flex items-center justify-between px-4 py-2 text-sm lg:hidden"><span>{user.name} · {ROLE_LABELS[user.role]}</span><form method="post" action="/api/admin/logout"><button className="underline">Sign out</button></form></div>
        <div className="p-4 md:p-7">{children}</div>
      </div>
    </div>
  );
}
