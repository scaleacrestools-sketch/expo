import Link from "next/link";
import { eventPath, getFeaturedEvent } from "@/data/events";

export default function NotFound() {
  const ev = getFeaturedEvent();
  return (
    <section className="section bg-geo">
      <div className="container-site max-w-2xl py-10 text-center">
        <p className="font-[family-name:var(--font-head)] text-8xl font-bold text-tint" aria-hidden>404</p>
        <h1 className="h-section -mt-6">This Page Is <span className="accent">Not on the Floor Plan</span></h1>
        <p className="mt-4 text-ink-2">The page you were looking for does not exist or has moved. Try one of these instead.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-primary">Back to Home</Link>
          <Link href={eventPath(ev)} className="btn btn-outline">Agra 2027 Event</Link>
          <Link href="/contact-us" className="btn btn-outline">Contact Us</Link>
        </div>
      </div>
    </section>
  );
}
