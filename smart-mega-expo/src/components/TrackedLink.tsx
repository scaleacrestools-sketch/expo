"use client";
import type { ReactNode } from "react";
import { track, type TrackEvent } from "@/lib/tracking";

export function TrackedLink({ href, event, placement, className, children, ...rest }: {
  href: string; event: TrackEvent; placement: string; className?: string; children: ReactNode;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  const ext = href.startsWith("http");
  return <a href={href} className={className} onClick={() => track(event, { placement })} {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>{children}</a>;
}
