import type { ReactNode } from "react";
import { JsonLd, PageHero } from "./ui";
import { breadcrumbLd } from "@/lib/seo";

export function LegalPage({ title, path, updated, children }: { title: string; path: string; updated: string; children: ReactNode }) {
  return (
    <>
      <PageHero eyebrow="Policies" title={title} image="hero" crumbs={[{ label: title }]} />
      <section className="section">
        <div className="container-site max-w-3xl">
          <p className="rounded-md border-l-4 border-yellow-deep bg-yellow/15 p-4 text-sm"><strong>Status:</strong> working version dated {updated}. The organiser will confirm the final wording before online bookings and payments are enabled.</p>
          <div className="mt-8 space-y-6 [&_h2]:mb-2 [&_h2]:text-2xl [&_li]:ml-5 [&_li]:list-disc [&_p]:text-ink-2 [&_ul]:space-y-1.5 [&_ul]:text-ink-2">{children}</div>
        </div>
      </section>
      <JsonLd data={breadcrumbLd([{ label: title, href: path }])} />
    </>
  );
}
