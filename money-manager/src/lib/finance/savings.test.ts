import { describe, expect, it } from 'vitest';
import { defaultData } from './defaults';
import { categoryCarry, deriveImmoSavings, realSavings } from './savings';

describe('épargne réelle', () => {
  const d = defaultData(); d.incomeActuals['2027-02'] = 19000; d.salary.monthlyCashAllowance = 1000;
  d.transactions.push({ id: '1', date: '2027-02-03', categoryId: 'parents', amount: 1000, label: '' }, { id: '2', date: '2027-02-10', categoryId: 'voyages', amount: 1500, label: '' }, { id: '3', date: '2027-03-01', categoryId: 'parents', amount: 500, label: '' });
  it('revenus réels − dépenses réelles', () => {
    const r = realSavings(d, '2027-02', '2027-02')[0]; expect(r.income).toBe(20000); expect(r.spent).toBe(2500); expect(r.saved).toBe(17500); expect(r.incomeReal).toBe(true);
  });
  it('reste de rubrique = budget − réel (négatif en cas de dépassement)', () => {
    const r = realSavings(d, '2027-02', '2027-02')[0]; expect(r.byCategory.find(c => c.id === 'voyages')!.left).toBe(-200); expect(r.byCategory.find(c => c.id === 'parents')!.left).toBe(0);
  });
  it("mois sans net réel : revenu estimé ; écart avec l'épargne planifiée", () => {
    const r = realSavings(d, '2027-03', '2027-03')[0]; expect(r.incomeReal).toBe(false); expect(r.gap).toBeCloseTo(r.saved - 14000, 5);
  });
  it('plage inversée vide', () => expect(realSavings(d, '2027-04', '2027-03')).toEqual([]));
});

describe('reports par rubrique', () => {
  const mk = () => { const d = defaultData(); d.budgetStart = '2027-01'; const v = d.categories.find(c => c.id === 'voyages')!; v.rollover = true; v.openingCarry = 2000; return d; };
  it('report de départ valable au mois de début, rien avant', () => { const d = mk(); expect(categoryCarry(d, 'voyages', '2027-01')).toBe(2000); expect(categoryCarry(d, 'voyages', '2026-12')).toBe(0); });
  it('cumule (budget − réel) chaque mois', () => {
    const d = mk(); d.transactions.push({ id: 'a', date: '2027-01-10', categoryId: 'voyages', amount: 500, label: '' }, { id: 'b', date: '2027-02-10', categoryId: 'voyages', amount: 1800, label: '' });
    expect(categoryCarry(d, 'voyages', '2027-02')).toBe(2000 + 1300 - 500); expect(categoryCarry(d, 'voyages', '2027-03')).toBe(2000 + 1300 - 500 + 1300 - 1800);
  });
  it('rubrique sans report = 0 ; rubrique d\'épargne = 0', () => { const d = mk(); expect(categoryCarry(d, 'parents', '2027-03')).toBe(0); expect(categoryCarry(d, 'ep-appart', '2027-03')).toBe(0); });
  it('épargne immobilière déduite = comptes − reports − réserve − voiture − autres', () => {
    const d = mk(); d.pockets.find(p => p.id === 'reserve')!.initialBalance = 50000; d.pockets.find(p => p.id === 'auto')!.initialBalance = 20000; d.pockets.find(p => p.id === 'libre')!.initialBalance = 1000;
    const r = deriveImmoSavings(d, 462738.09, '2027-01'); expect(r.carriesTotal).toBe(2000); expect(r.immo).toBeCloseTo(462738.09 - 2000 - 50000 - 20000 - 1000, 2);
  });
});
