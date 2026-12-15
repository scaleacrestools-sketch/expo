import { Button } from "@/components/ui";

export default function NotFound() {
  return (
    <section className="nf section--dark on-dark">
      <div className="container" style={{ paddingTop: "var(--header-h)" }}>
        <span className="label">Error 404</span>
        <h1 className="display" style={{ marginTop: 24, maxWidth: "14ch" }}>This page is not on the guest list.</h1>
        <p className="lead" style={{ marginTop: 24, color: "var(--muted-on-dark)" }}>The page may have moved when we rebuilt the website.</p>
        <div className="btn-row" style={{ marginTop: 32 }}>
          <Button href="/" variant="accent">Go to the home page</Button>
          <Button href="/contact-us" variant="ghost">Contact us</Button>
        </div>
      </div>
    </section>
  );
}
