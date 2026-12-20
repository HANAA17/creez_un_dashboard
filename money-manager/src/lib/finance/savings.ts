import type { AppData, Month } from './types';
import { monthRange } from './dates';
import { netAt } from './tax';

export interface SavingsRow { month: Month; income: number; incomeReal: boolean; spent: number; saved: number; planned: number; gap: number; byCategory: { id: string; name: string; budget: number; spent: number; left: number }[] }
/** Épargne réelle d'un mois = revenus du mois − dépenses réellement saisies (toutes rubriques de dépense).
 *  Ce qui n'est pas dépensé dans une rubrique est de l'épargne de fait. Revenu = net réel saisi, sinon net estimé ; + espèces hors bulletin. */
export function realSavings(d: AppData, from: Month, to: Month): SavingsRow[] {
  const exp = d.categories.filter(c => c.kind === 'depense'), planned = d.categories.filter(c => c.kind === 'epargne').reduce((a, c) => a + c.planned, 0);
  if (from > to) return [];
  return monthRange(from, to).map(m => {
    const incomeReal = d.incomeActuals[m] !== undefined;
    const income = (d.incomeActuals[m] ?? netAt(d.salary, d.taxYears, m).net) + d.salary.monthlyCashAllowance;
    const byCategory = exp.map(c => { const spent = d.transactions.filter(t => t.categoryId === c.id && t.date.slice(0, 7) === m).reduce((a, t) => a + t.amount, 0); return { id: c.id, name: c.name, budget: c.planned, spent, left: c.planned - spent }; });
    const spent = byCategory.reduce((a, c) => a + c.spent, 0), saved = income - spent;
    return { month: m, income, incomeReal, spent, saved, planned, gap: saved - planned, byCategory };
  });
}
export const firstActivityMonth = (d: AppData): Month | undefined => d.transactions.map(t => t.date.slice(0, 7)).sort()[0];
