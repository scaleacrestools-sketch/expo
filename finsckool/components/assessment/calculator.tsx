'use client';
import * as React from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Evaluates + - * / % ( ) with a small recursive-descent parser. No eval. */
export function evaluate(expr: string): number {
  const s = expr.replace(/\s+/g, '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
  let i = 0;
  const num = (): number => {
    if (s[i] === '(') { i++; const v = add(); if (s[i] !== ')') throw new Error('paren'); i++; return pct(v); }
    if (s[i] === '-') { i++; return -num(); }
    const m = /^\d*\.?\d+/.exec(s.slice(i)); if (!m) throw new Error('number'); i += m[0].length; return pct(parseFloat(m[0]));
  };
  const pct = (v: number): number => { if (s[i] === '%') { i++; return v / 100; } return v; };
  const pow = (): number => { const b = num(); if (s[i] === '^') { i++; return Math.pow(b, pow()); } return b; };
  const mul = (): number => { let v = pow(); while (s[i] === '*' || s[i] === '/') { const op = s[i++]; const r = pow(); v = op === '*' ? v * r : v / r; } return v; };
  const add = (): number => { let v = mul(); while (s[i] === '+' || s[i] === '-') { const op = s[i++]; const r = mul(); v = op === '+' ? v + r : v - r; } return v; };
  const out = add(); if (i !== s.length || !Number.isFinite(out)) throw new Error('syntax'); return out;
}

const KEYS = ['C', '(', ')', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', '%', '='];

export function Calculator({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [expr, setExpr] = React.useState('');
  const [out, setOut] = React.useState('');
  if (!open) return null;
  const press = (k: string) => {
    if (k === 'C') { setExpr(''); setOut(''); return; }
    if (k === '=') { try { const v = evaluate(expr); const r = String(Math.round(v * 1e8) / 1e8); setOut(r); } catch { setOut('Error'); } return; }
    setExpr((e) => (out && out !== 'Error' && /[+−×÷^]/.test(k) && e === '' ? out + k : e + k)); if (out) setOut('');
  };
  return (
    <div className="fixed bottom-[92px] right-4 z-40 w-64 rounded-lg border border-line-strong bg-white p-3 shadow-pop lg:right-[264px] xl:right-[296px]" role="dialog" aria-label="Calculator" data-testid="calculator">
      <div className="flex items-center justify-between"><p className="text-[12.5px] font-medium text-ink-900">Calculator</p><button onClick={onClose} aria-label="Close calculator" className="rounded p-1 text-ink-400 hover:bg-surface"><X className="h-4 w-4" /></button></div>
      <div className="mt-2 rounded-md bg-ink-900 px-3 py-2 text-right"><p className="tabular min-h-[18px] truncate text-[12px] text-white/60">{expr || '0'}</p><p className="tabular min-h-[28px] truncate text-xl font-semibold text-white" aria-live="polite">{out}</p></div>
      <div className="mt-2 grid grid-cols-4 gap-1.5">
        {KEYS.map((k) => <button key={k} onClick={() => press(k)} className={cn('tabular h-9 rounded-md text-sm font-semibold transition', k === '=' ? 'bg-brand text-ink-900 hover:bg-brand-600' : /[0-9.]/.test(k) ? 'bg-surface text-ink-900 hover:bg-line' : 'bg-line/70 text-ink-700 hover:bg-line')}>{k}</button>)}
        <button onClick={() => setExpr((e) => e.slice(0, -1))} className="col-span-2 h-9 rounded-md bg-line/70 text-[12px] font-semibold text-ink-700 hover:bg-line">Backspace</button>
        <button onClick={() => press('^')} className="col-span-2 h-9 rounded-md bg-line/70 text-[12px] font-semibold text-ink-700 hover:bg-line">x^y</button>
      </div>
    </div>
  );
}
