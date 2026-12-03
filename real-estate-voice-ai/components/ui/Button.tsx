"use client";
import * as React from "react";

type Variant = "primary" | "secondary" | "ghost" | "onDark" | "onDarkPrimary";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap rounded-[10px] transition-[background-color,color,border-color,box-shadow,transform] duration-200 ease-out select-none disabled:opacity-60 disabled:pointer-events-none";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-white hover:bg-[#2b2b31] active:translate-y-px shadow-[0_1px_2px_rgba(23,23,27,0.2)]",
  secondary: "bg-white text-ink border border-line hover:border-[#cfcfd6] hover:bg-app active:translate-y-px",
  ghost: "bg-transparent text-ink hover:bg-app",
  onDark: "bg-white/[0.06] text-white border border-white/10 hover:bg-white/[0.1] backdrop-blur",
  onDarkPrimary: "bg-white text-ink hover:bg-[#eceaf5] active:translate-y-px",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-[13px]",
  md: "h-10 px-4 text-sm",
  lg: "h-11 px-5 text-[15px]",
};

type Props = {
  variant?: Variant;
  size?: Size;
  href?: string;
  className?: string;
  children: React.ReactNode;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "className" | "children" | "type">;

export function Button({ variant = "primary", size = "md", href, className = "", children, ...rest }: Props) {
  const cls = `${base} ${variants[variant]} ${sizes[size]} ${className}`;
  if (href) {
    const { onClick, ...a } = rest as React.AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <a href={href} className={cls} onClick={onClick} {...a}>
        {children}
      </a>
    );
  }
  const b = rest as React.ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button type="button" className={cls} {...b}>
      {children}
    </button>
  );
}
