import Link from "next/link";
import { Loader2 } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "gold" | "outline" | "outline-dark" | "ghost" | "link";
type Size = "sm" | "md" | "lg";

const base =
  "group inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-[background-color,box-shadow,transform,color,border-color] duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  // ink pill with gold label — the signature Finsckool CTA
  primary: "bg-ink-900 text-gold-300 hover:bg-ink-950 hover:shadow-lift",
  gold: "bg-gold-500 text-ink-950 shadow-gold hover:bg-gold-400 hover:shadow-[0_14px_36px_-10px_rgb(239_183_1/0.7)]",
  outline: "border border-ink-900/15 bg-white text-ink-900 hover:border-ink-900/40",
  "outline-dark": "border border-white/20 text-white hover:border-gold-300/70 hover:text-gold-300",
  ghost: "text-ink-600 hover:bg-ink-900/5 hover:text-ink-900",
  link: "rounded-none px-0! text-gold-700 underline decoration-gold-500/50 underline-offset-4 hover:decoration-gold-700",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-[15px]",
  lg: "h-13 px-7 text-base",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`;
}

interface Common {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  iconRight?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Button({
  variant,
  size,
  icon,
  iconRight,
  loading,
  children,
  className = "",
  ...rest
}: Common & { loading?: boolean } & Omit<ComponentProps<"button">, "children">) {
  return (
    <button type="button" className={buttonClass(variant, size, className)} aria-busy={loading || undefined} {...rest}>
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : icon}
      {children}
      {!loading && iconRight}
    </button>
  );
}

export function ButtonLink({
  variant,
  size,
  icon,
  iconRight,
  children,
  className = "",
  href,
  ...rest
}: Common & { href: string } & Omit<ComponentProps<"a">, "children" | "href">) {
  const external = /^https?:\/\//.test(href) || href.startsWith("tel:") || href.startsWith("mailto:");
  const cls = buttonClass(variant, size, className);
  if (external)
    return (
      <a href={href} className={cls} {...rest}>
        {icon}
        {children}
        {iconRight}
      </a>
    );
  return (
    <Link href={href} className={cls} {...rest}>
      {icon}
      {children}
      {iconRight}
    </Link>
  );
}
