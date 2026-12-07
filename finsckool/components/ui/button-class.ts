// Plain module (no 'use client') so server components can call buttonClass too.
import { cn } from '@/lib/utils';

export type BtnVariant = 'primary' | 'dark' | 'outline' | 'ghost' | 'danger' | 'subtle';
export type BtnSize = 'sm' | 'md' | 'lg';
const BV: Record<BtnVariant, string> = {
  primary: 'bg-brand text-ink-900 hover:bg-[#F0B200] active:bg-[#E2A800] font-semibold',
  dark: 'bg-ink-900 text-white hover:bg-ink active:bg-black',
  outline: 'border border-line-strong bg-white text-ink-900 hover:bg-surface active:bg-surface-2',
  ghost: 'text-ink-700 hover:bg-surface-2 hover:text-ink-900',
  danger: 'bg-danger text-white hover:bg-red-700',
  subtle: 'bg-surface-2 text-ink-900 hover:bg-line',
};
const BS: Record<BtnSize, string> = { sm: 'h-8 px-2.5 text-[13px] gap-1.5', md: 'h-10 px-3.5 text-[14px] gap-2', lg: 'h-11 px-5 text-[14px] gap-2' };
export const buttonClass = (variant: BtnVariant = 'primary', size: BtnSize = 'md', className?: string) =>
  cn('inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-md font-medium transition-colors disabled:pointer-events-none disabled:opacity-45', BV[variant], BS[size], className);
