import type { Placement } from './types';
import { diffMonths, monthOf } from './dates';

/** Intérêts bruts simples sur la durée du placement : montant × taux × jours/365. */
export function placementDays(p: Placement) {
  const end = p.end ?? p.start; return Math.max(0, (Date.parse(end) - Date.parse(p.start)) / 86400000);
}
export function placementReturn(p: Placement, defaultTax: number) {
  const days = placementDays(p), gross = p.amount * p.rate * (days / 365);
  const tax = gross * (p.taxRate ?? defaultTax), net = gross - tax;
  return { days, gross, tax, net, netRate: p.amount && days ? (net / p.amount) * (365 / days) : 0 };
}
/** Valeur à un mois donné : capital + intérêts nets acquis linéairement jusqu'à l'échéance (pas de réinvestissement). */
export function placementValueAt(p: Placement, month: string, defaultTax: number): number {
  if (monthOf(p.start) > month) return 0;
  if (!p.end) return p.amount * (1 + p.rate * (1 - (p.taxRate ?? defaultTax)) * (Math.max(0, diffMonths(monthOf(p.start), month)) / 12));
  const r = placementReturn(p, defaultTax), total = Math.max(1, diffMonths(monthOf(p.start), monthOf(p.end ?? p.start)));
  const frac = Math.min(1, Math.max(0, diffMonths(monthOf(p.start), month) / total));
  return p.amount + r.net * frac;
}
export const CAPITAL_GARANTI: Record<Placement['kind'], boolean> = { DAT: true, CARNET: true, OPCVM_MONETAIRE: false, AUTRE: false };
