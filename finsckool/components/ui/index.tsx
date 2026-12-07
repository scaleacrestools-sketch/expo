'use client';
// Small shadcn-style component set (Tailwind, no runtime dependency on Radix) shared by every portal.
import * as React from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, CheckCircle2, ChevronDown, Inbox, Info, Loader2, X, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

// ------------------------------------------------------------------ Button
import { buttonClass, type BtnSize, type BtnVariant } from './button-class';
export { buttonClass };
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { variant?: BtnVariant; size?: BtnSize; loading?: boolean }
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button({ variant, size, loading, className, children, disabled, type = 'button', ...rest }, ref) {
  return (
    <button ref={ref} type={type} className={buttonClass(variant, size, className)} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}{children}
    </button>
  );
});

// ------------------------------------------------------------------ Card
export function Card({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) { return <div className={cn('rounded-xl border border-line bg-white shadow-card', className)} {...p} />; }
export function CardHeader({ title, description, action, className }: { title: React.ReactNode; description?: React.ReactNode; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-wrap items-start justify-between gap-3 px-5 pt-5', className)}>
      <div className="min-w-0"><h3 className="text-[15px] font-semibold text-ink-900">{title}</h3>{description && <p className="mt-0.5 text-[13px] text-ink-500">{description}</p>}</div>
      {action}
    </div>
  );
}
export function CardBody({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) { return <div className={cn('p-5', className)} {...p} />; }

// ------------------------------------------------------------------ Badge
export type Tone = 'neutral' | 'green' | 'amber' | 'red' | 'blue' | 'purple' | 'indigo' | 'slate' | 'brand';
const TONE: Record<Tone, string> = {
  neutral: 'bg-surface text-ink-700 ring-line', slate: 'bg-slate-100 text-slate-700 ring-slate-200',
  green: 'bg-success-soft text-green-800 ring-green-200', amber: 'bg-warning-soft text-amber-800 ring-amber-200',
  red: 'bg-danger-soft text-red-700 ring-red-200', blue: 'bg-info-soft text-blue-700 ring-blue-200',
  purple: 'bg-review-soft text-violet-700 ring-violet-200', indigo: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  brand: 'bg-brand-50 text-brand-700 ring-brand-200',
};
export function Badge({ tone = 'neutral', className, dot, children }: { tone?: Tone; className?: string; dot?: boolean; children: React.ReactNode }) {
  return <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset', TONE[tone], className)}>{dot && <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />}{children}</span>;
}

const STATUS_TONE: Record<string, Tone> = {
  SUCCESS: 'green', CAPTURED: 'green', COMPLETED: 'green', CLEAR: 'green', APPROVED: 'green', DELIVERED: 'green', READ: 'green', ACTIVE: 'green', OPEN: 'green', JOINED: 'green', PUBLISHED: 'green', VALIDATED: 'green', PASS: 'green', CONNECTED: 'green', SUBMITTED: 'green', REVIEWED: 'green', ENROLLED: 'blue',
  PENDING: 'amber', AVAILABLE: 'amber', UNDER_REVIEW: 'amber', QUEUED: 'amber', CREATED: 'amber', BOOKED: 'blue', IN_PROGRESS: 'blue', SENT: 'blue', IN_DISCUSSION: 'blue', ON_HOLD: 'amber', MOCK: 'amber', WARN: 'amber', MEDIUM: 'amber', TECHNICAL: 'blue', HR: 'blue', SHORTLISTED: 'blue', APPLIED: 'slate', OFFER: 'purple', ASSIGNED: 'amber', REASSESSMENT: 'purple', REVIEW_COMPLETED: 'slate', GENERATED: 'blue', EXTRACTED: 'blue', UPLOADED: 'slate',
  FAILED: 'red', EXPIRED: 'red', REJECTED: 'red', INVALIDATED: 'red', HIGH: 'red', CRITICAL: 'red', FAIL: 'red', VALIDATION_FAILED: 'red', NO_SHOW: 'red',
  REFUNDED: 'slate', CANCELLED: 'slate', NOT_AVAILABLE: 'slate', NA: 'slate', INACTIVE: 'slate', CLOSED: 'slate', PROSPECT: 'slate', NOT_CONFIGURED: 'slate', INFO: 'slate', LOW: 'blue', WITHDRAWN: 'slate', DRAFT: 'slate', SKIPPED: 'slate',
};
const STATUS_LABEL: Record<string, string> = { NA: 'Not applicable', NOT_AVAILABLE: 'Not available', UNDER_REVIEW: 'Under review', REVIEW_COMPLETED: 'Review completed', IN_PROGRESS: 'In progress', NOT_CONFIGURED: 'Not configured', MOCK: 'Simulated', NO_SHOW: 'No show', IN_DISCUSSION: 'In discussion', ON_HOLD: 'On hold', VALIDATION_FAILED: 'Validation failed', HR: 'HR round' };
export function StatusBadge({ status, label, className }: { status?: string; label?: string; className?: string }) {
  if (!status) return <span className="text-ink-300">—</span>;
  const text = label ?? STATUS_LABEL[status] ?? status.charAt(0) + status.slice(1).toLowerCase().replace(/_/g, ' ');
  return <Badge tone={STATUS_TONE[status] ?? 'neutral'} dot className={className}>{text}</Badge>;
}

// ------------------------------------------------------------------ Form primitives
export function Label({ className, required, children, ...p }: React.LabelHTMLAttributes<HTMLLabelElement> & { required?: boolean }) {
  return <label className={cn('mb-1.5 block text-[13px] font-medium text-ink-700', className)} {...p}>{children}{required && <span className="ml-0.5 text-danger" aria-hidden>*</span>}</label>;
}
export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }>(function Input({ className, invalid, ...p }, ref) {
  return <input ref={ref} className={cn('field', invalid && 'field-error', className)} aria-invalid={invalid || undefined} {...p} />;
});
export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }>(function Textarea({ className, invalid, ...p }, ref) {
  return <textarea ref={ref} className={cn('field min-h-[84px] resize-y', invalid && 'field-error', className)} aria-invalid={invalid || undefined} {...p} />;
});
export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }>(function Select({ className, invalid, children, ...p }, ref) {
  return (
    <div className="relative">
      <select ref={ref} className={cn('field appearance-none pr-9', invalid && 'field-error', className)} aria-invalid={invalid || undefined} {...p}>{children}</select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden />
    </div>
  );
});
export const Checkbox = React.forwardRef<HTMLInputElement, Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'>>(function Checkbox({ className, ...p }, ref) {
  return <input ref={ref} type="checkbox" className={cn('h-4 w-4 shrink-0 rounded border-ink-300 text-ink accent-[#2D2D2E] focus:ring-brand', className)} {...p} />;
});
export function Field({ label, error, hint, required, htmlFor, children, className }: { label?: string; error?: string; hint?: string; required?: boolean; htmlFor?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      {label && <Label htmlFor={htmlFor} required={required}>{label}</Label>}
      {children}
      {error ? <p role="alert" className="mt-1 text-xs text-danger">{error}</p> : hint ? <p className="mt-1 text-xs text-ink-400">{hint}</p> : null}
    </div>
  );
}
export function Switch({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={() => onChange(!checked)}
      className={cn('relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors disabled:opacity-50', checked ? 'bg-ink' : 'bg-ink-300')}>
      <span className={cn('inline-block h-4 w-4 rounded-full bg-white shadow transition-transform', checked ? 'translate-x-[18px]' : 'translate-x-0.5')} />
    </button>
  );
}

// ------------------------------------------------------------------ Feedback
export function Skeleton({ className }: { className?: string }) { return <div className={cn('animate-pulse rounded-md bg-line/70', className)} aria-hidden />; }
export function PageSkeleton() {
  return (
    <div className="space-y-5" role="status" aria-label="Loading">
      <Skeleton className="h-8 w-64" /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-24" />)}</div><Skeleton className="h-72" />
    </div>
  );
}
export function EmptyState({ icon: Icon = Inbox, title, description, action, className }: { icon?: React.ComponentType<{ className?: string }>; title: string; description?: string; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 py-12 text-center', className)}>
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-surface text-ink-400"><Icon className="h-5 w-5" /></div>
      <p className="text-sm font-semibold text-ink-900">{title}</p>
      {description && <p className="mt-1 max-w-sm text-[13px] text-ink-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
const ALERT: Record<string, { cls: string; Icon: React.ComponentType<{ className?: string }> }> = {
  info: { cls: 'border-blue-200 bg-info-soft text-blue-900', Icon: Info }, success: { cls: 'border-green-200 bg-success-soft text-green-900', Icon: CheckCircle2 },
  warning: { cls: 'border-amber-200 bg-warning-soft text-amber-900', Icon: AlertTriangle }, error: { cls: 'border-red-200 bg-danger-soft text-red-900', Icon: XCircle },
};
export function Alert({ tone = 'info', title, children, className }: { tone?: 'info' | 'success' | 'warning' | 'error'; title?: string; children?: React.ReactNode; className?: string }) {
  const { cls, Icon } = ALERT[tone];
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cn('flex gap-3 rounded-lg border px-3.5 py-3 text-[13px]', cls, className)}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0">{title && <p className="font-semibold">{title}</p>}{children && <div className={cn(title && 'mt-0.5', 'leading-relaxed')}>{children}</div>}</div>
    </div>
  );
}
export function Progress({ value, className, tone = 'ink', label }: { value: number; className?: string; tone?: 'ink' | 'brand' | 'green' | 'red' | 'amber'; label?: string }) {
  const c = { ink: 'bg-ink', brand: 'bg-brand', green: 'bg-success', red: 'bg-danger', amber: 'bg-warning' }[tone];
  const v = Math.max(0, Math.min(100, value));
  return <div role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100} aria-label={label} className={cn('h-2 w-full overflow-hidden rounded-full bg-line/80', className)}><div className={cn('h-full rounded-full transition-[width] duration-500', c)} style={{ width: `${v}%` }} /></div>;
}

// ------------------------------------------------------------------ Dialog
export function Dialog({ open, onClose, title, description, children, footer, size = 'md', dismissable = true }: { open: boolean; onClose: () => void; title: string; description?: string; children?: React.ReactNode; footer?: React.ReactNode; size?: 'sm' | 'md' | 'lg' | 'xl'; dismissable?: boolean }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  React.useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && dismissable) onClose();
      if (e.key === 'Tab' && ref.current) {
        const f = ref.current.querySelectorAll<HTMLElement>('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    setTimeout(() => ref.current?.querySelector<HTMLElement>('[data-autofocus],input,select,textarea,button')?.focus(), 30);
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev?.focus?.(); };
  }, [open, onClose, dismissable]);
  if (!open || !mounted) return null;
  const w = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' }[size];
  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-ink-900/50 backdrop-blur-[1px]" onClick={dismissable ? onClose : undefined} aria-hidden />
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} className={cn('relative flex max-h-[92vh] w-full animate-fade-in flex-col rounded-t-2xl bg-white shadow-pop sm:rounded-2xl', w)}>
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div><h2 className="text-base font-semibold text-ink-900">{title}</h2>{description && <p className="mt-0.5 text-[13px] text-ink-500">{description}</p>}</div>
          {dismissable && <button onClick={onClose} aria-label="Close dialog" className="rounded-md p-1 text-ink-400 hover:bg-surface hover:text-ink"><X className="h-4 w-4" /></button>}
        </div>
        <div className="scroll-thin overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-surface/60 px-5 py-3 sm:rounded-b-2xl">{footer}</div>}
      </div>
    </div>, document.body,
  );
}
export function ConfirmDialog({ open, onClose, onConfirm, title, description, confirmLabel = 'Confirm', tone = 'dark', children }: { open: boolean; onClose: () => void; onConfirm: () => void; title: string; description?: string; confirmLabel?: string; tone?: 'dark' | 'danger' | 'primary'; children?: React.ReactNode }) {
  return (
    <Dialog open={open} onClose={onClose} title={title} description={description} size="sm"
      footer={<><Button variant="outline" onClick={onClose}>Cancel</Button><Button variant={tone} onClick={() => { onConfirm(); onClose(); }} data-autofocus>{confirmLabel}</Button></>}>
      {children}
    </Dialog>
  );
}

// ------------------------------------------------------------------ Tabs
export function Tabs({ tabs, value, onChange, className }: { tabs: { value: string; label: string; count?: number }[]; value: string; onChange: (v: string) => void; className?: string }) {
  return (
    <div role="tablist" className={cn('scroll-thin flex gap-1 overflow-x-auto border-b border-line', className)}>
      {tabs.map((t) => (
        <button key={t.value} role="tab" aria-selected={value === t.value} onClick={() => onChange(t.value)}
          className={cn('-mb-px flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2.5 text-[13px] font-medium transition-colors', value === t.value ? 'border-brand text-ink-900' : 'border-transparent text-ink-500 hover:text-ink')}>
          {t.label}{t.count != null && <span className={cn('rounded-full px-1.5 text-[11px] tabular', value === t.value ? 'bg-brand-100 text-brand-700' : 'bg-surface text-ink-500')}>{t.count}</span>}
        </button>
      ))}
    </div>
  );
}

// ------------------------------------------------------------------ Toasts
type Toast = { id: number; tone: 'success' | 'error' | 'info' | 'warning'; title: string; description?: string };
const ToastCtx = React.createContext<(t: Omit<Toast, 'id'>) => void>(() => {});
export const useToast = () => React.useContext(ToastCtx);
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<Toast[]>([]);
  const push = React.useCallback((t: Omit<Toast, 'id'>) => {
    const id = Date.now() + Math.random();
    setToasts((x) => [...x.slice(-3), { ...t, id }]);
    setTimeout(() => setToasts((x) => x.filter((y) => y.id !== id)), t.tone === 'error' ? 7000 : 4200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[120] flex w-[min(92vw,360px)] flex-col gap-2" aria-live="polite">
        {toasts.map((t) => { const { Icon } = ALERT[t.tone]; return (
          <div key={t.id} className="pointer-events-auto flex animate-fade-in gap-3 rounded-xl border border-line bg-white p-3.5 shadow-pop">
            <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', { success: 'text-success', error: 'text-danger', info: 'text-info', warning: 'text-warning' }[t.tone])} />
            <div className="min-w-0 flex-1"><p className="text-[13px] font-semibold text-ink-900">{t.title}</p>{t.description && <p className="mt-0.5 text-[13px] text-ink-500">{t.description}</p>}</div>
            <button aria-label="Dismiss" onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))} className="text-ink-300 hover:text-ink"><X className="h-4 w-4" /></button>
          </div>
        ); })}
      </div>
    </ToastCtx.Provider>
  );
}

// ------------------------------------------------------------------ Misc
export function DemoBadge({ label = 'Demo mode', className }: { label?: string; className?: string }) {
  return <span className={cn('inline-flex items-center gap-1.5 rounded-md border border-dashed border-amber-400 bg-warning-soft px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amber-800', className)}><span className="h-1.5 w-1.5 rounded-full bg-warning" aria-hidden />{label}</span>;
}
export function SampleDataNote({ children = 'Sample data for demonstration. Names, companies and outcomes are fictional.', className }: { children?: React.ReactNode; className?: string }) {
  return <p className={cn('flex items-center gap-1.5 text-xs text-ink-400', className)}><Info className="h-3.5 w-3.5" aria-hidden />{children}</p>;
}
export function PageHeader({ title, description, actions, eyebrow }: { title: string; description?: string; actions?: React.ReactNode; eyebrow?: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">{eyebrow && <p className="eyebrow mb-1">{eyebrow}</p>}<h1 className="text-[22px] font-bold leading-tight text-ink-900">{title}</h1>{description && <p className="mt-1 max-w-2xl text-sm text-ink-500">{description}</p>}</div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
export function StatCard({ label, value, hint, icon: Icon, tone = 'neutral', trend }: { label: string; value: React.ReactNode; hint?: React.ReactNode; icon?: React.ComponentType<{ className?: string }>; tone?: 'neutral' | 'brand' | 'green' | 'red' | 'blue' | 'purple'; trend?: string }) {
  const c = { neutral: 'bg-surface text-ink-700', brand: 'bg-brand-100 text-brand-700', green: 'bg-success-soft text-success', red: 'bg-danger-soft text-danger', blue: 'bg-info-soft text-info', purple: 'bg-review-soft text-review' }[tone];
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[12px] font-medium text-ink-500">{label}</p>
        {Icon && <span className={cn('flex h-7 w-7 items-center justify-center rounded-lg', c)}><Icon className="h-3.5 w-3.5" /></span>}
      </div>
      <p className="tabular mt-2 font-display text-2xl font-bold text-ink-900">{value}</p>
      {(hint || trend) && <p className="mt-1 text-xs text-ink-400">{trend && <span className="mr-1 font-medium text-success">{trend}</span>}{hint}</p>}
    </Card>
  );
}
export function KeyValue({ items, cols = 2 }: { items: [string, React.ReactNode][]; cols?: 1 | 2 | 3 }) {
  return (
    <dl className={cn('grid gap-x-6 gap-y-3', cols === 1 ? 'grid-cols-1' : cols === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3')}>
      {items.map(([k, v]) => <div key={k} className="min-w-0"><dt className="text-xs text-ink-400">{k}</dt><dd className="mt-0.5 break-words text-sm font-medium text-ink-900">{v ?? '—'}</dd></div>)}
    </dl>
  );
}
