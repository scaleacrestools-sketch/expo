import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
export default function Forbidden() {
  return (
    <div className="mx-auto max-w-md py-20 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-danger-soft text-danger"><ShieldAlert className="h-6 w-6" /></div>
      <h1 className="text-xl font-bold">You do not have access to this page</h1>
      <p className="mt-2 text-sm text-ink-500">Your role is not permitted to open this section. Access is enforced on the server for every admin route.</p>
      <Link href="/admin/dashboard" className="mt-6 inline-flex h-10 items-center rounded-lg bg-ink px-4 text-sm font-medium text-white hover:bg-ink-900">Back to dashboard</Link>
    </div>
  );
}
