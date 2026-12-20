import { describe, expect, it } from 'vitest';
import { borrowingCapacity, earlyRepayment, monthlyPayment, remainingBalance, schedule, summarize } from './loan';
import { annualIncomeTax, bonusNet, netFromGross, taxYearFor } from './tax';
import { defaultData } from './defaults';
import { project } from './treasury';
import { debtScenarios, pickPrudent } from './scenarios';
import { placementReturn } from './placements';

const near = (a: number, b: number, tol = 0.5) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);

describe('crédit', () => {
  it('mensualité 280 000 DH, 5 %, 60 mois ≈ 5 284', () => near(monthlyPayment(280000, 0.05, 60), 5283.9, 1));
  it('taux 0 %', () => expect(monthlyPayment(120000, 0, 60)).toBe(2000));
  it("l'échéancier amortit exactement le capital", () => {
    const s = schedule({ principal: 500000, annualRate: 0.045, months: 120 });
    near(s.reduce((a, r) => a + r.principal, 0), 500000, 0.01); near(s[119].balance, 0, 0.01);
  });
  it('capital restant dû cohérent avec échéancier', () => {
    const s = schedule({ principal: 300000, annualRate: 0.06, months: 84 }); near(remainingBalance(300000, 0.06, 84, 30), s[29].balance, 0.01);
  });
  it('coût total = intérêts + assurance + frais', () => {
    const r = summarize({ principal: 100000, annualRate: 0.05, months: 60, insuranceRate: 0.004, feeRate: 0.01 });
    near(r.totalCost, r.totalInterest + r.totalInsurance + 1000, 0.01); expect(r.teg).toBeGreaterThan(0.05);
  });
  it('remboursement anticipé', () => {
    const e = earlyRepayment({ principal: 280000, annualRate: 0.06, months: 60 }, 24, 0.01); near(e.penalty, e.remaining * 0.01, 0.01); expect(e.interestSaved).toBeGreaterThan(0);
  });
  it('capacité inverse de la mensualité', () => near(borrowingCapacity(monthlyPayment(200000, 0.05, 120), 0.05, 120), 200000, 0.01));
});

describe('impôt', () => {
  const d = defaultData(), ty = taxYearFor(d.taxYears, 2026);
  it('barème 2026 : 0 jusqu\'à 40 000, 10 % après déduction', () => { expect(annualIncomeTax(40000, ty)).toBe(0); expect(annualIncomeTax(60000, ty)).toBe(2000); });
  it('continuité aux bornes', () => { for (const b of ty.brackets.slice(0, -1)) near(annualIncomeTax(b.upTo!, ty), annualIncomeTax(b.upTo! + 0.01, ty), 0.5); });
  it('AMO salariale = brut × taux (quand activée)', () => { const p = netFromGross(27000, { ...d.salary, amoRate: 0.0226 }, ty); near(p.cnss, 268.8, 0.01); near(p.amo, 610.2, 0.01); });
  it('CIMR patronale ne réduit pas le net', () => { const a = netFromGross(27000, d.salary, ty), b = netFromGross(27000, { ...d.salary, cimrEmployerRate: 0.2 }, ty); expect(a.netComputed).toBe(b.netComputed); });
});

describe('bulletins de paie 2026 (données réelles)', () => {
  const d = defaultData(), ty = taxYearFor(d.taxYears, 2026);
  it('brut 27 607,79 → IR 5 629,29 et net 18 672,84 (à 1 centime près)', () => {
    const p = netFromGross(27607.79, d.salary, ty);
    near(p.cnss, 268.8, 0.01); near(p.mutualEmployee, 276.08, 0.01); near(p.cimrEmployee, 2760.78, 0.01);
    near(p.incomeTax, 5629.29, 0.02); near(p.netComputed, 18672.84, 0.03);
  });
});

describe('prime de décembre 2025 (données réelles)', () => {
  const d = defaultData();
  it('75 798,24 DH bruts → ≈ 42 500 DH nets (IR marginal + CIMR + mutuelle)', () => {
    const s = { ...d.salary, grossMonthly: 26407.79, annualBonus: 75798.24, bonusIsNet: false };
    near(bonusNet(s, d.taxYears, '2025-12'), 42500, 60);
  });
  it('un revenu exceptionnel au mois de départ est compté', () => {
    const base = project(d).rows[0].wealth; const d2 = structuredClone(d); d2.extraIncomes.push({ id: 'x', month: d2.planner.startMonth, label: 'Prime déc. 2026', amount: 40000, status: 'previsionnel' });
    near(project(d2).rows[0].wealth - base, 40000, 0.01);
  });
});

describe('revenus en espèces hors bulletin', () => {
  it("n'augmente pas le net bancable (endettement) mais améliore la trésorerie", () => {
    const d = defaultData(), a = project({ ...d, salary: { ...d.salary, monthlyCashAllowance: 0 } }), b = project(d);
    expect(b.rows[1].net).toBe(a.rows[1].net); expect(b.mortgage).toBeLessThan(a.mortgage); // plus de trésorerie → moins à emprunter
  });
});

describe('échéance du mois de départ', () => {
  const mk = (status: 'previsionnel' | 'reel') => { const d = defaultData(); d.property.payments[0] = { ...d.property.payments[0], date: d.planner.startMonth, amount: 100000, status }; return d; };
  it('à payer : déduite du patrimoine de départ', () => { const z = defaultData(); z.property.payments[0].amount = 0; const a = project(z).rows[0].wealth, b = project(mk('previsionnel')).rows[0].wealth; expect(a - b).toBeCloseTo(100000, 0); });
  it('déjà payée : non déduite une seconde fois', () => { const base = defaultData(); base.property.payments[0].amount = 0; expect(project(mk('reel')).rows[0].wealth).toBeCloseTo(project(base).rows[0].wealth, 0); });
});

describe('placements', () => {
  it('DAT : intérêts bruts, retenue, net', () => {
    const r = placementReturn({ id: 'x', name: 'DAT', kind: 'DAT', pocketId: 'placements', amount: 100000, rate: 0.03, start: '2027-01-01', end: '2028-01-01', taxRate: 0.3 }, 0.3);
    near(r.gross, 3000, 0.01); near(r.net, 2100, 0.01);
  });
});

describe('trésorerie', () => {
  const d = defaultData(); const p = project(d);
  it('couvre de 12/2026 à 06/2029', () => { expect(p.rows[0].month).toBe('2026-12'); expect(p.rows[p.rows.length - 1].month).toBe('2029-06'); expect(p.rows.length).toBe(31); });
  it('la réserve de sécurité n\'est jamais utilisée', () => { for (const r of p.rows) expect(r.reserve).toBeGreaterThanOrEqual(50000); });
  it('le crédit immobilier = besoin − apport, avec apport positif', () => { expect(p.apport).toBeGreaterThan(0); expect(p.mortgage).toBeGreaterThan(0); expect(p.mortgage).toBeLessThan(1399560); });
  it('sans prime ni intérêts ni augmentation le patrimoine est plus faible', () => {
    const lo = project({ ...d, salary: { ...d.salary, annualBonus: 0, raiseRate: 0 }, planner: { ...d.planner, globalSavingsRate: 0 } });
    expect(lo.rows.at(-1)!.wealth).toBeLessThan(p.rows.at(-1)!.wealth);
  });
  it('alerte si échéance > épargne', () => {
    const poor = defaultData(); poor.pockets[0].initialBalance = 0; expect(project(poor).alerts.length).toBeGreaterThan(0);
  });
  it('scénarios prudent <= central <= optimiste (patrimoine final)', () => {
    const w = (s: 'prudent' | 'central' | 'optimiste') => project(d, { scenario: s }).rows.at(-1)!.wealth;
    expect(w('prudent')).toBeLessThanOrEqual(w('central')); expect(w('central')).toBeLessThanOrEqual(w('optimiste'));
  });
});

describe('scénarios A–D', () => {
  const d = defaultData(), list = debtScenarios(d);
  it('quatre scénarios', () => expect(list.map(s => s.id)).toEqual(['A', 'B', 'C', 'D']));
  it('C : pas de crédit auto à la demande de crédit immobilier', () => { const c = list.find(s => s.id === 'C')!; const a = list.find(s => s.id === 'A')!; expect(c.dtiAtRequest).toBeLessThan(a.dtiAtRequest); });
  it('D : crédit auto plus faible', () => expect(list.find(s => s.id === 'D')!.carLoan).toBeLessThan(list.find(s => s.id === 'A')!.carLoan));
  it('une recommandation existe', () => expect(['A', 'B', 'C', 'D']).toContain(pickPrudent(list).id));
});
