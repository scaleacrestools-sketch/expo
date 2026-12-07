import { redirect } from 'next/navigation';

// There is no marketing homepage in this application. The root starts the registration funnel and
// forwards any attribution parameters (utm_*, gclid, fbclid and similar) sent by an external landing page.
export default async function Root({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) if (typeof v === 'string') qs.set(k, v);
  redirect(`/register${qs.size ? `?${qs}` : ''}`);
}
