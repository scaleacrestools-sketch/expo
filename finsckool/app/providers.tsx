'use client';
import { ToastProvider } from '@/components/ui';
import { SessionProvider } from '@/hooks/use-session';
import { AttributionCapture } from '@/features/students/attribution';

export function Providers({ children }: { children: React.ReactNode }) {
  return <SessionProvider><ToastProvider><AttributionCapture />{children}</ToastProvider></SessionProvider>;
}
