import { Logo } from "@/components/ui/Logo";
import { brand } from "@/config/brand";
import { footer } from "@/data/content";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer id="contact" className="bg-dark on-dark border-t border-white/10" data-testid="footer">
      <div className="container-x py-14 sm:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <Logo dark />
            <p className="t-small mt-4 max-w-[300px] text-white/60">{brand.description}</p>
            <div className="mt-6 space-y-1 text-[13px] text-white/60">
              <p><span className="text-white/60">Email</span> · <a href={`mailto:${brand.contact.email}`} className="hover:text-white">{brand.contact.email}</a></p>
              <p><span className="text-white/60">Phone</span> · {brand.contact.phone}</p>
              <p><span className="text-white/60">Location</span> · {brand.contact.address}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 md:col-span-8">
            {footer.columns.map((c) => (
              <div key={c.title}>
                <p className="text-[13px] font-medium text-white">{c.title}</p>
                <ul className="mt-3 space-y-2">
                  {c.links.map((l) => (
                    <li key={l.label}><a href={l.href} className="text-[13.5px] text-white/60 transition-colors hover:text-white">{l.label}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-[12.5px] text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {brand.name}. All rights reserved.</p>
          <p>{brand.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
