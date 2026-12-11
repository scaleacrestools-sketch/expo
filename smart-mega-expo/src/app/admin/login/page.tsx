import { redirect } from "next/navigation";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { DEMO_PASSWORD, DEMO_USERS, ROLE_LABELS, getSession } from "@/server/auth";
import { isDemoMode } from "@/lib/config";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await getSession()) redirect("/admin");
  const { error } = await searchParams;
  const demo = isDemoMode();
  return (
    <div className="container-site flex min-h-dvh max-w-md flex-col justify-center py-10">
      <Link href="/" aria-label="Smart Mega School Admission Expo, back to website"><Logo /></Link>
      <div className="card mt-6 p-6">
        <h1 className="text-3xl">Staff Sign In</h1>
        <p className="mt-1 text-sm text-ink-2">For Smart Vision team members only.</p>
        {error && <p role="alert" className="mt-4 rounded-md bg-magenta/10 p-3 text-sm font-semibold text-orange-text">Email or password is incorrect.</p>}
        <form method="post" action="/api/admin/login" className="mt-5 space-y-4">
          <label className="block text-sm font-semibold">Email<input className="input mt-1" type="email" name="email" required autoComplete="username" /></label>
          <label className="block text-sm font-semibold">Password<input className="input mt-1" type="password" name="password" required autoComplete="current-password" /></label>
          <button className="btn btn-indigo btn-block" type="submit">Sign In</button>
        </form>
      </div>
      {demo && (
        <div className="mt-5 rounded-[10px] border border-dashed border-orange-deep bg-orange/15 p-4 text-sm">
          <p className="font-bold">Preview mode: demonstration accounts</p>
          <p className="mt-1 text-ink-2">These accounts show fictional sample records only and stop working when a production database is connected. Password for all: <code className="rounded bg-white px-1.5 py-0.5 font-mono">{DEMO_PASSWORD}</code></p>
          <ul className="mt-3 space-y-1">
            {DEMO_USERS.map((u) => <li key={u.email} className="flex flex-wrap justify-between gap-x-3"><code className="break-all font-mono text-[13px]">{u.email}</code><span className="text-right text-ink-2">{ROLE_LABELS[u.role]}</span></li>)}
          </ul>
        </div>
      )}
    </div>
  );
}
