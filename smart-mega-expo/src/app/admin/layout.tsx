import type { Metadata } from "next";

export const metadata: Metadata = { title: "Staff Area", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-tint-2">{children}</div>;
}
