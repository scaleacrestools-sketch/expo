import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SuccessClient } from './success-client';
export const metadata: Metadata = { title: 'Payment successful', robots: { index: false } };
export default function Page() { return <Suspense><SuccessClient /></Suspense>; }
