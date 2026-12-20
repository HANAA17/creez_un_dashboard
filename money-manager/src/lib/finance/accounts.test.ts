import { describe, expect, it } from 'vitest';
import { accountBalances, statement, validateMovement } from './accounts';
import { defaultData } from './defaults';

const base = () => { const d = defaultData(); d.accounts[0].initialBalance = 10000; d.autoSalary.enabled = false; return d; };
const mv = (d: ReturnType<typeof base>, m: Parameters<typeof validateMovement>[1]) => d.movements.push({ id: String(d.movements.length), ...m });

describe('salaire automatique', () => {
  it('crédite le net chaque mois à la date prévue, pas avant', () => {
    const d = base(); d.autoSalary = { enabled: true, accountId: 'banque', day: 28, fromMonth: '2027-01' };
    expect(accountBalances(d, '2027-01-27').banque).toBe(10000);
    const one = accountBalances(d, '2027-01-28').banque - 10000; expect(one).toBeGreaterThan(18000);
    expect(accountBalances(d, '2027-03-30').banque - 10000).toBeCloseTo(one * 3 + 0, -3);
  });
  it('utilise le net réel saisi quand il existe, et peut être désactivé', () => {
    const d = base(); d.autoSalary = { enabled: true, accountId: 'banque', day: 5, fromMonth: '2027-01' }; d.incomeActuals['2027-01'] = 19000;
    expect(accountBalances(d, '2027-01-10').banque).toBe(29000);
    d.autoSalary.enabled = false; expect(accountBalances(d, '2027-01-10').banque).toBe(10000);
  });
  it('le relevé reste cohérent avec le solde', () => {
    const d = base(); d.autoSalary = { enabled: true, accountId: 'banque', day: 5, fromMonth: '2027-01' };
    expect(statement(d, 'banque', '2027-02-10').at(-1)!.balance).toBeCloseTo(accountBalances(d, '2027-02-10').banque, 2);
  });
});

describe('comptes du quotidien', () => {
  it('retrait banque → portefeuille : le total est conservé', () => {
    const d = base(); mv(d, { date: '2027-01-05', type: 'transfert', amount: 2000, from: 'banque', to: 'especes', label: 'Retrait DAB' });
    const b = accountBalances(d); expect(b.banque).toBe(8000); expect(b.especes).toBe(2000); expect(b.banque + b.especes + b.webpay).toBe(10000);
  });
  it('alimentation WebPay + virement reçu', () => {
    const d = base(); mv(d, { date: '2027-01-06', type: 'transfert', amount: 500, from: 'banque', to: 'webpay', label: '' }); mv(d, { date: '2027-01-07', type: 'recu', amount: 3000, to: 'banque', label: 'Virement famille' });
    const b = accountBalances(d); expect(b.webpay).toBe(500); expect(b.banque).toBe(12500);
  });
  it('une dépense réduit le compte utilisé (banque par défaut)', () => {
    const d = base(); mv(d, { date: '2027-01-05', type: 'transfert', amount: 1000, from: 'banque', to: 'especes', label: '' });
    d.transactions.push({ id: 't1', date: '2027-01-08', categoryId: 'voiture', amount: 400, label: 'Gasoil', accountId: 'especes' }, { id: 't2', date: '2027-01-09', categoryId: 'sante', amount: 150, label: '' });
    const b = accountBalances(d); expect(b.especes).toBe(600); expect(b.banque).toBe(8850);
  });
  it('frais et ajustement (positif ou négatif)', () => {
    const d = base(); mv(d, { date: '2027-01-05', type: 'frais', amount: 10, from: 'banque', label: 'Commission' }); mv(d, { date: '2027-01-06', type: 'ajustement', amount: -90, to: 'banque', label: 'Solde constaté' });
    expect(accountBalances(d).banque).toBe(9900);
  });
  it('le relevé finit sur le solde courant', () => {
    const d = base(); mv(d, { date: '2027-01-05', type: 'transfert', amount: 1000, from: 'banque', to: 'especes', label: '' }); d.transactions.push({ id: 't', date: '2027-01-06', categoryId: 'voiture', amount: 250, label: '' });
    const s = statement(d, 'banque'); expect(s.at(-1)!.balance).toBe(accountBalances(d).banque); expect(s.length).toBe(2);
  });
  it('validation : même compte, montant nul ou négatif, compte inconnu', () => {
    const d = base();
    expect(validateMovement(d, { date: '2027-01-01', type: 'transfert', amount: 10, from: 'banque', to: 'banque', label: '' })).toMatch(/différentes/);
    expect(validateMovement(d, { date: '2027-01-01', type: 'recu', amount: -5, to: 'banque', label: '' })).toMatch(/positif/);
    expect(validateMovement(d, { date: '2027-01-01', type: 'recu', amount: 0, to: 'banque', label: '' })).toMatch(/zéro/);
    expect(validateMovement(d, { date: '2027-01-01', type: 'transfert', amount: 5, from: 'x', to: 'banque', label: '' })).toMatch(/source/);
    expect(validateMovement(d, { date: '2027-01-01', type: 'ajustement', amount: -5, to: 'banque', label: '' })).toBeNull();
  });
});
