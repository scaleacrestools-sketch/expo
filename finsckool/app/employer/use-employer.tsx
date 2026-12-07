'use client';
import * as React from 'react';
import { Select } from '@/components/ui';
import { useSession } from '@/hooks/use-session';
import { useDemo } from '@/services/mock/store';

const KEY = 'fsk_employer_view';

/**
 * Resolves which company the employer portal is showing. An employer account is bound to its own
 * company (the session user id is the company id in the demo data). Finsckool staff who open the
 * portal to support an employer choose a company explicitly.
 */
export function useEmployer() {
  const db = useDemo();
  const { session, loading } = useSession();
  const isEmployer = session?.role === 'EMPLOYER';
  const [picked, setPicked] = React.useState('');
  React.useEffect(() => { try { setPicked(sessionStorage.getItem(KEY) ?? ''); } catch { /* ignore */ } }, []);
  const choose = (id: string) => { setPicked(id); try { sessionStorage.setItem(KEY, id); } catch { /* ignore */ } };
  const companyId = isEmployer ? session!.userId : (db?.companies.some((c) => c.id === picked) ? picked : db?.companies[0]?.id);
  const company = db?.companies.find((c) => c.id === companyId);
  const jobs = db?.jobs.filter((j) => j.companyId === companyId) ?? [];
  return { db, session, ready: !!db && !loading, isEmployer, company, jobs, choose };
}

export function StaffCompanyPicker({ isEmployer, companyId, companies, onChange }: { isEmployer: boolean; companyId?: string; companies: { id: string; name: string }[]; onChange: (id: string) => void }) {
  if (isEmployer) return null;
  return (
    <div className="mb-5 flex flex-wrap items-center gap-3 rounded-lg border border-dashed border-ink-300 bg-white px-4 py-3">
      <p className="text-[13px] text-ink-700"><span className="font-semibold">Staff view.</span> You are seeing the portal exactly as this employer sees it.</p>
      <div className="ml-auto w-full sm:w-64"><Select aria-label="Employer to view" value={companyId ?? ''} onChange={(e) => onChange(e.target.value)}>{companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></div>
    </div>
  );
}
