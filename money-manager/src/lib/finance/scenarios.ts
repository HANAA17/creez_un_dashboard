import type { AppData, ScenarioKey } from './types';
import { addMonths } from './dates';
import { project, type Projection } from './treasury';

export type DebtScenarioId = 'A' | 'B' | 'C' | 'D';
export interface DebtScenario {
  id: DebtScenarioId; title: string; description: string; proj: Projection;
  mortgage: number; carLoan: number; mortgagePayment: number; carPayment: number; cumulPayment: number;
  dtiAtRequest: number; peakDti: number; totalInterestAndFees: number; minLiquid: number; shortfall: number; extraBorrowing: number;
  withinCeiling: boolean; feasible: boolean; remainingDebt: number;
}
export function debtScenarios(data: AppData, scenario?: ScenarioKey): DebtScenario[] {
  const draw = data.property.drawdownMonth, c = data.car, tail = addMonths(draw, c.postMortgageDelayMonths + 1);
  const end = [data.planner.endMonth, tail].sort().pop()!;
  const defs: { id: DebtScenarioId; title: string; description: string; opts: Parameters<typeof project>[1] }[] = [
    { id: 'A', title: 'Conserver le crédit auto, puis crédit immobilier', description: `Voiture achetée en ${c.purchaseMonth}, crédit auto conservé jusqu'au terme ; crédit immobilier demandé en ${draw}.`, opts: {} },
    { id: 'B', title: 'Rembourser le crédit auto avant le crédit immobilier', description: `Remboursement anticipé intégral ${c.earlyRepayLeadMonths} mois avant la demande de crédit immobilier (pénalité incluse) ; la trésorerie mobilisée réduit l'apport.`, opts: { carEarlyRepayMonth: addMonths(draw, -c.earlyRepayLeadMonths) } },
    { id: 'C', title: 'Acheter la voiture après le crédit immobilier', description: `Achat décalé de ${c.postMortgageDelayMonths} mois après la mise en place du crédit immobilier : la banque évalue l'endettement sans crédit auto.`, opts: { carPurchaseMonth: addMonths(draw, c.postMortgageDelayMonths) } },
    { id: 'D', title: 'Augmenter l\'apport automobile', description: `Apport supplémentaire de ${Math.round(c.scenarioDExtraDown)} DH à l'achat pour réduire la mensualité auto ; l'apport immobilier diminue d'autant.`, opts: { carExtraDown: (c.scenarios.find(s => s.id === c.active)?.extraDownPayment ?? 0) + c.scenarioDExtraDown } },
  ];
  const ceiling = data.planner.debtCeiling;
  return defs.map(d => {
    const proj = project(data, { scenario, end, ...d.opts });
    const peakCombined = proj.peakDti, last = proj.rows[proj.rows.length - 1];
    const ceilOk = Math.max(proj.dtiAtRequest, peakCombined) <= ceiling + 1e-9;
    return {
      id: d.id, title: d.title, description: d.description, proj,
      mortgage: proj.mortgage, carLoan: proj.carLoan, mortgagePayment: proj.mortgagePayment, carPayment: proj.carPaymentMonthly,
      cumulPayment: Math.max(...proj.rows.map(r => r.debtService), proj.mortgagePayment),
      dtiAtRequest: proj.dtiAtRequest, peakDti: proj.peakDti, totalInterestAndFees: proj.carCost + proj.mortgageCost, minLiquid: proj.minLiquid, shortfall: proj.totalShortfall,
      extraBorrowing: proj.extraBorrowing, withinCeiling: ceilOk, feasible: proj.totalShortfall < 1 && proj.alerts.length === 0, remainingDebt: last.carBalance + last.mortgageBalance,
    };
  });
}
/** Règle : parmi les scénarios réalisables et sous le plafond d'endettement, le moins coûteux (intérêts + frais + pénalités) ;
 *  sinon celui dont l'endettement maximal est le plus faible. Ne décide rien à la place de l'utilisateur. */
export function pickPrudent(list: DebtScenario[]): { id: DebtScenarioId; reason: string } {
  const ok = list.filter(s => s.feasible && s.withinCeiling);
  if (ok.length) { const b = [...ok].sort((a, c) => a.totalInterestAndFees - c.totalInterestAndFees)[0]; return { id: b.id, reason: 'Réalisable, endettement ≤ plafond et coût total (intérêts + frais + pénalités) le plus bas parmi les scénarios conformes.' }; }
  const feas = list.filter(s => s.feasible); const pool = feas.length ? feas : list;
  const b = [...pool].sort((a, c) => a.peakDti - c.peakDti || a.totalInterestAndFees - c.totalInterestAndFees)[0];
  return { id: b.id, reason: `Aucun scénario ne respecte le plafond d'endettement${feas.length ? '' : ' et la trésorerie'} : retenu car l'endettement maximal est le plus faible. Envisagez d'allonger l'épargne, réduire le prix ou repousser une échéance.` };
}
