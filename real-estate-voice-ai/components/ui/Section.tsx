import * as React from "react";

type Tone = "white" | "cream" | "app" | "dark";

const tones: Record<Tone, string> = {
  white: "bg-surface",
  cream: "bg-cream",
  app: "bg-app",
  dark: "bg-dark on-dark",
};

export function Section({
  id,
  tone = "white",
  className = "",
  children,
  bleed,
}: {
  id?: string;
  tone?: Tone;
  className?: string;
  children: React.ReactNode;
  bleed?: boolean;
}) {
  return (
    <section id={id} className={`relative ${tones[tone]} ${className}`} data-tone={tone}>
      {bleed ? children : <div className="container-x">{children}</div>}
    </section>
  );
}

export function SectionHeader({
  eyebrow,
  heading,
  description,
  align = "left",
  className = "",
  max = "max-w-[640px]",
}: {
  eyebrow?: string;
  heading: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
  max?: string;
}) {
  return (
    <div className={`${align === "center" ? "mx-auto text-center" : ""} ${max} ${className}`}>
      {eyebrow && <p className="t-eyebrow mb-3">{eyebrow}</p>}
      <h2 className="t-h2">{heading}</h2>
      {description && <p className="t-lead mt-4">{description}</p>}
    </div>
  );
}

export function DemoLabel({ className = "", children = "Demonstration data" }: { className?: string; children?: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-3 ${className}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-ink-3/60" aria-hidden />
      {children}
    </span>
  );
}
