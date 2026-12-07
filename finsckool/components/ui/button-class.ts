// Plain module (no 'use client') so server components can call buttonClass too.
import { cn } from '@/lib/utils';

export type BtnVariant = 'primary' | 'dark' | 'outline' | 'ghost' | 'danger' | 'subtle';
export type BtnSize = 'sm' | 'md' | 'lg';
const BV: Record<BtnVariant, string> = {
  primary: 'bg-brand text-ink-900 hover:bg-[#EDB100] shadow-sm font-semibold',
  dark: 'bg-ink text-white hover:bg-ink-900 shadow-sm',
  outline: 'border border-line bg-white text-ink hover:bg-surface shadow-sm',
  ghost: 'text-ink-700 hover:bg-surface',
  danger: 'bg-danger text-white hover:bg-red-700 shadow-sm',
  subtle: 'bg-surface text-ink hover:bg-line/70',
};
const BS: Record<BtnSize, string> = { sm: 'h-8 px-3 text-[13px] gap-1.5', md: 'h-10 px-4 text-sm gap-2', lg: 'h-12 px-6 text-[15px] gap-2' };
export const buttonClass = (variant: BtnVariant = 'primary', size: BtnSize = 'md', className?: string) =>
  cn('inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg font-medium transition-colors disabled:pointer-events-none disabled:opacity-50', BV[variant], BS[size], className);
