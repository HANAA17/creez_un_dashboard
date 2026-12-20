import { describe, expect, it } from 'vitest';
import { defaultData } from './defaults';
import { realSavings } from './savings';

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
