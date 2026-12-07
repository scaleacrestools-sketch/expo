'use client';
// Finsckool component set (Tailwind, no Radix runtime). One visual language for every portal:
// bordered panels instead of shadowed cards, dot-and-text statuses, compact tables, 6px controls.
import * as React from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, CheckCircle2, ChevronDown, Info, Loader2, X, XCircle } from 'lucide-react';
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

// ------------------------------------------------------------------ Panel (Card keeps its name for existing imports)
export function Card({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) { return <div className={cn('panel', className)} {...p} />; }
export function CardHeader({ title, description, action, className }: { title: React.ReactNode; description?: React.ReactNode; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn('panel-head', className)}>
      <div className="min-w-0"><h3 className="panel-title">{title}</h3>{description && <p className="mt-0.5 text-[12.5px] text-ink-500">{description}</p>}</div>
      {action}
    </div>
  );
}
export function CardBody({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) { return <div className={cn('p-4', className)} {...p} />; }
/** Titled panel. Use for a table, a form group or a list that needs a heading and optional actions. */
export function Section({ title, description, actions, children, className, flush }: { title: React.ReactNode; description?: React.ReactNode; actions?: React.ReactNode; children: React.ReactNode; className?: string; flush?: boolean }) {
  return (
    <section className={cn('panel', className)}>
      <div className="panel-head"><div className="min-w-0"><h2 className="panel-title">{title}</h2>{description && <p className="mt-0.5 text-[12.5px] text-ink-500">{description}</p>}</div>{actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}</div>
      <div className={flush ? '' : 'p-4'}>{children}</div>
    </section>
  );
}

// ------------------------------------------------------------------ Badge and status
export type Tone = 'neutral' | 'green' | 'amber' | 'red' | 'blue' | 'purple' | 'indigo' | 'slate' | 'brand';
const TONE: Record<Tone, string> = {
  neutral: 'bg-surface-2 text-ink-700', slate: 'bg-surface-2 text-ink-500',
  green: 'bg-success-soft text-green-800', amber: 'bg-warning-soft text-amber-800',
  red: 'bg-danger-soft text-red-700', blue: 'bg-info-soft text-blue-700',
  purple: 'bg-review-soft text-violet-700', indigo: 'bg-info-soft text-blue-700',
  brand: 'bg-brand-50 text-brand-700',
};
const DOT: Record<Tone, string> = { neutral: 'bg-ink-400', slate: 'bg-ink-300', green: 'bg-success', amber: 'bg-warning', red: 'bg-danger', blue: 'bg-info', purple: 'bg-review', indigo: 'bg-info', brand: 'bg-brand' };
/** Small label for tags and counts. Statuses use StatusBadge (dot and text) instead. */
export function Badge({ tone = 'neutral', className, dot, children }: { tone?: Tone; className?: string; dot?: boolean; children: React.ReactNode }) {
  return <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap rounded px-1.5 py-px text-[11.5px] font-medium leading-5', TONE[tone], className)}>{dot && <span className={cn('h-1.5 w-1.5 rounded-full', DOT[tone])} aria-hidden />}{children}</span>;
}

const STATUS_TONE: Record<string, Tone> = {
  SUCCESS: 'green', CAPTURED: 'green', COMPLETED: 'green', CLEAR: 'green', APPROVED: 'green', DELIVERED: 'green', READ: 'green', ACTIVE: 'green', OPEN: 'green', JOINED: 'green', PUBLISHED: 'green', VALIDATED: 'green', PASS: 'green', CONNECTED: 'green', SUBMITTED: 'green', REVIEWED: 'green', ENROLLED: 'blue',
  PENDING: 'amber', AVAILABLE: 'amber', UNDER_REVIEW: 'amber', QUEUED: 'amber', CREATED: 'amber', BOOKED: 'blue', IN_PROGRESS: 'blue', SENT: 'blue', IN_DISCUSSION: 'blue', ON_HOLD: 'amber', MOCK: 'amber', WARN: 'amber', MEDIUM: 'amber', TECHNICAL: 'blue', HR: 'blue', SHORTLISTED: 'blue', APPLIED: 'slate', OFFER: 'purple', ASSIGNED: 'amber', REASSESSMENT: 'purple', REVIEW_COMPLETED: 'slate', GENERATED: 'blue', EXTRACTED: 'blue', UPLOADED: 'slate',
  FAILED: 'red', EXPIRED: 'red', REJECTED: 'red', INVALIDATED: 'red', HIGH: 'red', CRITICAL: 'red', FAIL: 'red', VALIDATION_FAILED: 'red', NO_SHOW: 'red',
  REFUNDED: 'slate', CANCELLED: 'slate', NOT_AVAILABLE: 'slate', NA: 'slate', INACTIVE: 'slate', CLOSED: 'slate', PROSPECT: 'slate', NOT_CONFIGURED: 'slate', INFO: 'slate', LOW: 'blue', WITHDRAWN: 'slate', DRAFT: 'slate', SKIPPED: 'slate',
};
const STATUS_LABEL: Record<string, string> = { NA: 'Not applicable', NOT_AVAILABLE: 'Not available', UNDER_REVIEW: 'Under review', REVIEW_COMPLETED: 'Review completed', IN_PROGRESS: 'In progress', NOT_CONFIGURED: 'Not configured', MOCK: 'Simulated', NO_SHOW: 'No show', IN_DISCUSSION: 'In discussion', ON_HOLD: 'On hold', VALIDATION_FAILED: 'Validation failed', HR: 'HR round' };

/** Status as a coloured dot and plain text. Quiet enough to repeat down a table column. */
export function StatusBadge({ status, label, className }: { status?: string; label?: string; className?: string }) {
  if (!status) return <span className="text-ink-300">—</span>;
  const text = label ?? STATUS_LABEL[status] ?? status.charAt(0) + status.slice(1).toLowerCase().replace(/_/g, ' ');
  return <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] text-ink-700', className)}><span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', DOT[STATUS_TONE[status] ?? 'neutral'])} aria-hidden />{text}</span>;
}

// ------------------------------------------------------------------ Form primitives
export function Label({ className, required, children, ...p }: React.LabelHTMLAttributes<HTMLLabelElement> & { required?: boolean }) {
  return <label className={cn('mb-1.5 block text-[13px] font-medium text-ink-900', className)} {...p}>{children}{required && <span className="ml-0.5 text-danger" aria-hidden>*</span>}</label>;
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
      <select ref={ref} className={cn('field appearance-none pr-8', invalid && 'field-error', className)} aria-invalid={invalid || undefined} {...p}>{children}</select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden />
    </div>
  );
});
export const Checkbox = React.forwardRef<HTMLInputElement, Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'>>(function Checkbox({ className, ...p }, ref) {
  return <input ref={ref} type="checkbox" className={cn('h-4 w-4 shrink-0 rounded-sm border-line-strong accent-[#171717]', className)} {...p} />;
});
export function Field({ label, error, hint, required, htmlFor, children, className }: { label?: string; error?: string; hint?: string; required?: boolean; htmlFor?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      {label && <Label htmlFor={htmlFor} required={required}>{label}</Label>}
      {children}
      {error ? <p role="alert" className="mt-1.5 text-[12.5px] text-danger">{error}</p> : hint ? <p className="mt-1.5 text-[12.5px] text-ink-500">{hint}</p> : null}
    </div>
  );
}
export function Switch({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={() => onChange(!checked)}
      className={cn('relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors disabled:opacity-50', checked ? 'bg-ink-900' : 'bg-ink-300')}>
      <span className={cn('inline-block h-4 w-4 rounded-full bg-white transition-transform', checked ? 'translate-x-[18px]' : 'translate-x-0.5')} />
    </button>
  );
}
/** Segmented control for two to five mutually exclusive views or ranges. */
export function Segmented<T extends string>({ value, onChange, options, size = 'md', label }: { value: T; onChange: (v: T) => void; options: { value: T; label: React.ReactNode }[]; size?: 'sm' | 'md'; label?: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-md border border-line-strong bg-white p-0.5">
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)}
          className={cn('inline-flex items-center gap-1.5 rounded px-2.5 font-medium transition-colors', size === 'sm' ? 'h-7 text-[12.5px]' : 'h-8 text-[13px]', value === o.value ? 'bg-ink-900 text-white' : 'text-ink-500 hover:text-ink-900')}>{o.label}</button>
      ))}
    </div>
  );
}

// ------------------------------------------------------------------ Feedback
export function Skeleton({ className }: { className?: string }) { return <div className={cn('animate-pulse rounded bg-line/70', className)} aria-hidden />; }
export function PageSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading">
      <Skeleton className="h-7 w-56" /><Skeleton className="h-16" /><Skeleton className="h-72" />
    </div>
  );
}
export function EmptyState({ icon: Icon, title, description, action, className }: { icon?: React.ComponentType<{ className?: string }>; title: string; description?: string; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 py-10 text-center', className)}>
      {Icon && <Icon className="mb-2.5 h-5 w-5 text-ink-400" />}
      <p className="text-[14px] font-medium text-ink-900">{title}</p>
      {description && <p className="mt-1 max-w-sm text-[13px] text-ink-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
const ALERT: Record<string, { cls: string; icon: string; Icon: React.ComponentType<{ className?: string }> }> = {
  info: { cls: 'border-line bg-white', icon: 'text-info', Icon: Info }, success: { cls: 'border-green-200 bg-success-soft', icon: 'text-success', Icon: CheckCircle2 },
  warning: { cls: 'border-amber-200 bg-warning-soft', icon: 'text-warning', Icon: AlertTriangle }, error: { cls: 'border-red-200 bg-danger-soft', icon: 'text-danger', Icon: XCircle },
};
export function Alert({ tone = 'info', title, children, className }: { tone?: 'info' | 'success' | 'warning' | 'error'; title?: string; children?: React.ReactNode; className?: string }) {
  const { cls, icon, Icon } = ALERT[tone];
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cn('flex gap-2.5 rounded-md border px-3 py-2.5 text-[13px] text-ink-700', cls, className)}>
      <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', icon)} />
      <div className="min-w-0">{title && <p className="font-medium text-ink-900">{title}</p>}{children && <div className={cn(title && 'mt-0.5', 'leading-relaxed')}>{children}</div>}</div>
    </div>
  );
}
export function Progress({ value, className, tone = 'ink', label }: { value: number; className?: string; tone?: 'ink' | 'brand' | 'green' | 'red' | 'amber'; label?: string }) {
  const c = { ink: 'bg-ink-900', brand: 'bg-brand', green: 'bg-success', red: 'bg-danger', amber: 'bg-warning' }[tone];
  const v = Math.max(0, Math.min(100, value));
  return <div role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100} aria-label={label} className={cn('h-1.5 w-full overflow-hidden rounded-full bg-line', className)}><div className={cn('h-full rounded-full transition-[width] duration-300', c)} style={{ width: `${v}%` }} /></div>;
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
      <div className="absolute inset-0 bg-ink-900/40" onClick={dismissable ? onClose : undefined} aria-hidden />
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} className={cn('relative flex max-h-[92vh] w-full animate-fade-in flex-col rounded-t-lg border border-line bg-white shadow-pop sm:rounded-lg', w)}>
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-3.5">
          <div><h2 className="text-[15px] font-semibold text-ink-900">{title}</h2>{description && <p className="mt-0.5 text-[13px] text-ink-500">{description}</p>}</div>
          {dismissable && <button onClick={onClose} aria-label="Close dialog" className="rounded p-1 text-ink-400 hover:bg-surface-2 hover:text-ink-900"><X className="h-4 w-4" /></button>}
        </div>
        <div className="scroll-thin overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line px-5 py-3">{footer}</div>}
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
/** Right-hand side panel for quick actions and record previews. Closes on Escape or backdrop click. */
export function Drawer({ open, onClose, title, description, children, footer, width = 'md' }: { open: boolean; onClose: () => void; title: string; description?: React.ReactNode; children?: React.ReactNode; footer?: React.ReactNode; width?: 'md' | 'lg' }) {
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open || !mounted) return null;
  return createPortal(
    <div className="fixed inset-0 z-[90]">
      <div className="absolute inset-0 bg-ink-900/30" onClick={onClose} aria-hidden />
      <aside role="dialog" aria-modal="true" aria-label={title} className={cn('absolute inset-y-0 right-0 flex w-full animate-slide-in flex-col border-l border-line bg-white shadow-pop', width === 'lg' ? 'max-w-[640px]' : 'max-w-[460px]')}>
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-3.5">
          <div className="min-w-0"><h2 className="truncate text-[15px] font-semibold text-ink-900">{title}</h2>{description && <div className="mt-0.5 text-[13px] text-ink-500">{description}</div>}</div>
          <button onClick={onClose} aria-label="Close panel" className="rounded p-1 text-ink-400 hover:bg-surface-2 hover:text-ink-900"><X className="h-4 w-4" /></button>
        </div>
        <div className="scroll-thin flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line px-5 py-3">{footer}</div>}
      </aside>
    </div>, document.body,
  );
}

// ------------------------------------------------------------------ Tabs
export function Tabs({ tabs, value, onChange, className }: { tabs: { value: string; label: string; count?: number }[]; value: string; onChange: (v: string) => void; className?: string }) {
  return (
    <div role="tablist" className={cn('scroll-thin flex gap-5 overflow-x-auto border-b border-line', className)}>
      {tabs.map((t) => (
        <button key={t.value} role="tab" aria-selected={value === t.value} onClick={() => onChange(t.value)}
          className={cn('-mb-px flex shrink-0 items-center gap-1.5 border-b-2 pb-2.5 pt-1 text-[13.5px] transition-colors', value === t.value ? 'border-ink-900 font-medium text-ink-900' : 'border-transparent text-ink-500 hover:text-ink-900')}>
          {t.label}{t.count != null && <span className="tabular text-[12px] text-ink-400">{t.count}</span>}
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
        {toasts.map((t) => { const { Icon, icon } = ALERT[t.tone]; return (
          <div key={t.id} className="pointer-events-auto flex animate-fade-in gap-2.5 rounded-md border border-line bg-white p-3 shadow-pop">
            <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', icon)} />
            <div className="min-w-0 flex-1"><p className="text-[13px] font-medium text-ink-900">{t.title}</p>{t.description && <p className="mt-0.5 text-[13px] text-ink-500">{t.description}</p>}</div>
            <button aria-label="Dismiss" onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))} className="text-ink-400 hover:text-ink-900"><X className="h-4 w-4" /></button>
          </div>
        ); })}
      </div>
    </ToastCtx.Provider>
  );
}

// ------------------------------------------------------------------ Misc
/** Marks a screen or control as simulated. Deliberately quiet: one per screen is enough. */
export function DemoBadge({ label = 'Demo', className }: { label?: string; className?: string }) {
  return <span className={cn('inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded border border-amber-300 bg-warning-soft px-1.5 text-[11.5px] font-medium text-amber-800', className)}><span className="h-1.5 w-1.5 rounded-full bg-warning" aria-hidden />{label}</span>;
}
export function SampleDataNote({ children = 'Sample data. Names, companies and outcomes are fictional.', className }: { children?: React.ReactNode; className?: string }) {
  return <p className={cn('text-[12px] text-ink-400', className)}>{children}</p>;
}
export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode; eyebrow?: string }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="min-w-0"><h1 className="text-[22px] font-semibold leading-7 text-ink-900">{title}</h1>{description && <p className="mt-1 max-w-2xl text-[13.5px] text-ink-500">{description}</p>}</div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
export interface Metric { label: string; value: React.ReactNode; hint?: React.ReactNode; delta?: string; deltaTone?: 'up' | 'down' | 'flat' }
/** One bordered row of four to six figures, divided by hairlines. Replaces grids of KPI cards. */
export function MetricStrip({ items, className }: { items: Metric[]; className?: string }) {
  const cols = { 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4', 5: 'lg:grid-cols-5', 6: 'lg:grid-cols-6' }[Math.min(6, Math.max(2, items.length))];
  return (
    <dl className={cn('panel grid grid-cols-2 overflow-hidden sm:grid-cols-3', cols, className)}>
      {items.map((m) => (
        <div key={m.label} className="-mb-px -mr-px border-b border-r border-line px-4 py-3">
          <dt className="label truncate">{m.label}</dt>
          <dd className="mt-1 flex items-baseline gap-2"><span className="tabular text-[20px] font-semibold leading-7 text-ink-900">{m.value}</span>{m.delta && <span className={cn('tabular text-[12px] font-medium', m.deltaTone === 'down' ? 'text-danger' : m.deltaTone === 'flat' ? 'text-ink-400' : 'text-success')}>{m.delta}</span>}</dd>
          {m.hint && <p className="mt-0.5 truncate text-[12px] text-ink-500">{m.hint}</p>}
        </div>
      ))}
    </dl>
  );
}
/** Single figure in a panel. Prefer MetricStrip when several figures sit side by side. */
export function StatCard({ label, value, hint, trend }: { label: string; value: React.ReactNode; hint?: React.ReactNode; icon?: React.ComponentType<{ className?: string }>; tone?: string; trend?: string }) {
  return (
    <div className="panel px-4 py-3">
      <p className="label">{label}</p>
      <p className="tabular mt-1 text-[20px] font-semibold leading-7 text-ink-900">{value}</p>
      {(hint || trend) && <p className="mt-0.5 text-[12px] text-ink-500">{trend && <span className="mr-1 font-medium text-success">{trend}</span>}{hint}</p>}
    </div>
  );
}
export function KeyValue({ items, cols = 2 }: { items: [string, React.ReactNode][]; cols?: 1 | 2 | 3 }) {
  return (
    <dl className={cn('grid gap-x-6 gap-y-3', cols === 1 ? 'grid-cols-1' : cols === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3')}>
      {items.map(([k, v]) => <div key={k} className="min-w-0"><dt className="label">{k}</dt><dd className="mt-0.5 break-words text-[13.5px] text-ink-900">{v ?? '—'}</dd></div>)}
    </dl>
  );
}
/** Label and value rows separated by hairlines. For summaries, receipts and settings read-outs. */
export function DefList({ items, className }: { items: [React.ReactNode, React.ReactNode][]; className?: string }) {
  return <dl className={cn('divide-y divide-line', className)}>{items.map(([k, v], i) => <div key={i} className="flex items-baseline justify-between gap-4 py-2"><dt className="text-[13px] text-ink-500">{k}</dt><dd className="min-w-0 text-right text-[13.5px] font-medium text-ink-900">{v ?? '—'}</dd></div>)}</dl>;
}
