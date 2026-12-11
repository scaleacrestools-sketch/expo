"use client";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Hides public site chrome (header, footer, sticky CTA) inside the staff area. */
export function PublicOnly({ children }: { children: ReactNode }) {
  return usePathname().startsWith("/admin") ? null : <>{children}</>;
}
