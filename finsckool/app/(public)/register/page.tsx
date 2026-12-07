import { redirect } from 'next/navigation';

// /register is the entry of the funnel. Attribution parameters from an external landing page are forwarded
// so the first step can record them (see features/students/attribution).
export default async function Register({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) if (typeof v === 'string') qs.set(k, v);
  redirect(`/register/personal-details${qs.size ? `?${qs}` : ''}`);
}
