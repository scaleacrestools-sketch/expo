'use client';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

/** Tab state stored in the `?tab=` query parameter so sidebar deep links open the right tab. */
export function useTab<T extends string>(allowed: readonly T[], fallback: T = allowed[0]): [T, (t: T) => void] {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const raw = params.get('tab') as T | null;
  const tab = raw && allowed.includes(raw) ? raw : fallback;
  const setTab = (t: T) => {
    const next = new URLSearchParams(params.toString());
    if (t === fallback) next.delete('tab'); else next.set('tab', t);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };
  return [tab, setTab];
}
