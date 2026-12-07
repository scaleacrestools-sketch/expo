import Link from 'next/link';
import { Lock } from 'lucide-react';
import { buttonClass } from '@/components/ui/button-class';

export default function Forbidden() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-6">
      <div className="w-full max-w-sm text-center" data-testid="forbidden">
        <Lock className="mx-auto h-5 w-5 text-ink-400" aria-hidden />
        <h1 className="mt-3 text-[18px] font-semibold">You do not have access to this page</h1>
        <p className="mt-1.5 text-[13.5px] text-ink-500">Your role is not permitted to open this section. Access is checked on the server for every portal route.</p>
        <div className="mt-5 flex justify-center gap-2">
          <Link href="/admin/dashboard" className={buttonClass('dark', 'md')}>Back to my workspace</Link>
          <Link href="/login" className={buttonClass('outline', 'md')}>Switch account</Link>
        </div>
      </div>
    </div>
  );
}
