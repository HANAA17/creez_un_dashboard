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

/** Report d'une rubrique au début de `month` : report de départ + Σ (budget − réel) des mois du début du suivi jusqu'au mois précédent. 0 si le report est désactivé. */
export function categoryCarry(d: AppData, categoryId: string, month: Month): number {
  const c = d.categories.find(x => x.id === categoryId); if (!c || c.kind !== 'depense' || !c.rollover || month < d.budgetStart) return 0;
  let carry = c.openingCarry ?? 0;
  if (month > d.budgetStart) for (const m of monthRange(d.budgetStart, month).slice(0, -1)) carry += c.planned - d.transactions.filter(t => t.categoryId === c.id && t.date.slice(0, 7) === m).reduce((a, t) => a + t.amount, 0);
  return carry;
}
export interface SavingsBreakdown { accounts: number; carries: { id: string; name: string; carry: number }[]; carriesTotal: number; reserve: number; auto: number; others: number; immo: number }
/** Retrouve l'épargne immobilière : argent réel des comptes − reports des rubriques − réserve − voiture − autres poches. */
export function deriveImmoSavings(d: AppData, accountsTotal: number, month: Month): SavingsBreakdown {
  const carries = d.categories.filter(c => c.kind === 'depense').map(c => ({ id: c.id, name: c.name, carry: categoryCarry(d, c.id, month) }));
  const carriesTotal = carries.reduce((a, c) => a + c.carry, 0);
  const bal = (id: string) => d.pockets.find(p => p.id === id)?.initialBalance ?? 0;
  const others = d.pockets.filter(p => !['immo', 'reserve', 'auto'].includes(p.id)).reduce((a, p) => a + p.initialBalance, 0);
  return { accounts: accountsTotal, carries, carriesTotal, reserve: bal('reserve'), auto: bal('auto'), others, immo: accountsTotal - carriesTotal - bal('reserve') - bal('auto') - others };
}
