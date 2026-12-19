'use client';
import { useEffect, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { ChevronDown } from 'lucide-react';
import type { Status } from '@/lib/finance/types';
import { useStore } from '@/store/useStore';

export const Card = ({ title, action, children, className }: { title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) => (
  <section className={clsx('card', className)}>
    {(title || action) && <div className="mb-3 flex items-center justify-between gap-2"><h3 className="text-sm font-semibold text-navy-700 dark:text-navy-100">{title}</h3>{action}</div>}
    {children}
  </section>
);
export const PageTitle = ({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-2xl font-bold tracking-tight text-navy-800 dark:text-white">{title}</h1>{sub && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{sub}</p>}</div>{right}</div>
);
export const Kpi = ({ label, value, sub, tone, tag }: { label: string; value: ReactNode; sub?: ReactNode; tone?: 'pos' | 'neg' | 'warn'; tag?: ReactNode }) => (
  <div className="card !p-4">
    <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400"><span>{label}</span>{tag}</div>
    <div className={clsx('num mt-1 text-xl font-bold', tone === 'pos' && 'text-pos', tone === 'neg' && 'text-neg', tone === 'warn' && 'text-warn', !tone && 'text-navy-800 dark:text-white')}>{value}</div>
    {sub && <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{sub}</div>}
  </div>
);
const SL: Record<Status, string> = { reel: 'Réel', estime: 'Estimé', previsionnel: 'Prévisionnel' };
const SC: Record<Status, string> = { reel: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300', estime: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300', previsionnel: 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300' };
export const Badge = ({ s }: { s: Status }) => <span className={clsx('rounded-full px-2 py-0.5 text-[10px] font-semibold', SC[s])}>{SL[s]}</span>;
/** Étiquette cliquable : fait tourner réel → estimé → prévisionnel (stockée dans les données, donc sauvegardée). */
export function StatusTag({ k }: { k: string }) {
  const s = useStore(st => st.data.statuses[k] ?? 'estime'), update = useStore(st => st.update);
  const order: Status[] = ['reel', 'estime', 'previsionnel'];
  return <button title="Cliquer pour changer : réel / estimé / prévisionnel" onClick={() => update('Nature de la donnée', d => { d.statuses[k] = order[(order.indexOf(s) + 1) % 3]; })}><Badge s={s} /></button>;
}
export const Field = ({ label, hint, children, tag }: { label: string; hint?: string; children: ReactNode; tag?: ReactNode }) => (
  <label className="block text-sm"><span className="mb-1 flex items-center justify-between gap-2 text-xs font-medium text-slate-600 dark:text-slate-300"><span>{label}</span>{tag}</span>{children}{hint && <span className="mt-1 block text-[11px] text-slate-400">{hint}</span>}</label>
);
/** Nombre saisi librement (virgule acceptée) ; valide au fil de la frappe si la valeur est un nombre. */
export function NumInput({ value, onChange, suffix, min, max, step, className }: { value: number; onChange: (v: number) => void; suffix?: string; min?: number; max?: number; step?: number; className?: string }) {
  const [txt, setTxt] = useState(String(value ?? 0)); const [focus, setFocus] = useState(false);
  useEffect(() => { if (!focus) setTxt(String(Math.round(value * 1e6) / 1e6)); }, [value, focus]);
  const bad = txt.trim() !== '' && (isNaN(Number(txt.replace(',', '.'))) || (min !== undefined && Number(txt.replace(',', '.')) < min) || (max !== undefined && Number(txt.replace(',', '.')) > max));
  return (
    <div className="relative"><input inputMode="decimal" step={step} className={clsx('inp num', suffix && 'pr-10', bad && '!border-neg', className)} value={txt} onFocus={() => setFocus(true)} onBlur={() => { setFocus(false); }}
      onChange={e => { setTxt(e.target.value); const n = Number(e.target.value.replace(/\s/g, '').replace(',', '.')); if (e.target.value.trim() !== '' && !isNaN(n) && (min === undefined || n >= min) && (max === undefined || n <= max)) onChange(n); }} />
      {suffix && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">{suffix}</span>}{bad && <span className="mt-1 block text-[11px] text-neg">Valeur invalide{min !== undefined ? ` (min ${min})` : ''}{max !== undefined ? ` (max ${max})` : ''}</span>}</div>
  );
}
export const PctInput = ({ value, onChange, ...r }: { value: number; onChange: (v: number) => void; min?: number; max?: number }) =>
  <NumInput value={Math.round(value * 1e6) / 1e4} suffix="%" min={r.min !== undefined ? r.min * 100 : undefined} max={r.max !== undefined ? r.max * 100 : undefined} onChange={v => onChange(v / 100)} />;
export const MonthInput = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => <input type="month" className="inp" value={value} onChange={e => e.target.value && onChange(e.target.value)} />;
export const Grid = ({ cols = 3, children }: { cols?: 2 | 3 | 4; children: ReactNode }) => <div className={clsx('grid gap-4 grid-cols-1', cols === 2 && 'sm:grid-cols-2', cols === 3 && 'sm:grid-cols-2 lg:grid-cols-3', cols === 4 && 'sm:grid-cols-2 lg:grid-cols-4')}>{children}</div>;
export const Table = ({ head, children }: { head: ReactNode[]; children: ReactNode }) => (
  <div className="overflow-x-auto"><table className="w-full min-w-max border-collapse"><thead className="border-b border-slate-200 dark:border-white/10"><tr>{head.map((h, i) => <th key={i} className="th">{h}</th>)}</tr></thead><tbody className="divide-y divide-slate-100 dark:divide-white/5">{children}</tbody></table></div>
);
export function Formulas({ lines, title = 'Formules et hypothèses utilisées' }: { lines: ReactNode[]; title?: string }) {
  const [o, setO] = useState(false);
  return <div className="mt-3 rounded-xl border border-dashed border-slate-300 text-xs dark:border-white/15"><button className="flex w-full items-center justify-between px-3 py-2 font-medium text-slate-600 dark:text-slate-300" onClick={() => setO(!o)}>{title}<ChevronDown size={14} className={clsx(o && 'rotate-180')} /></button>{o && <ul className="space-y-1 px-3 pb-3 text-slate-500 dark:text-slate-400">{lines.map((l, i) => <li key={i}>• {l}</li>)}</ul>}</div>;
}
export const Alert = ({ tone = 'warn', children }: { tone?: 'warn' | 'neg' | 'pos' | 'info'; children: ReactNode }) => (
  <div className={clsx('rounded-xl border px-4 py-3 text-sm', tone === 'warn' && 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200', tone === 'neg' && 'border-red-300 bg-red-50 text-red-900 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-200', tone === 'pos' && 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200', tone === 'info' && 'border-sky-300 bg-sky-50 text-sky-900 dark:border-sky-500/40 dark:bg-sky-500/10 dark:text-sky-200')}>{children}</div>
);
export const Progress = ({ v, tone }: { v: number; tone?: string }) => <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10"><div className={clsx('h-full rounded-full', tone ?? 'bg-pos')} style={{ width: `${Math.min(100, Math.max(0, v * 100))}%` }} /></div>;
export const chartColors = ['#2f5fb3', '#12a150', '#d98a0b', '#7c5cd6', '#0ea5b7', '#dc3a3a', '#64748b', '#c2410c'];
