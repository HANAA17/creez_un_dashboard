import { describe, expect, it } from 'vitest';
import { parseTransactionRows } from '../io';
import { defaultData } from './defaults';

describe('import des dépenses', () => {
  const cats = defaultData().categories;
  it('accepte dates françaises, virgules décimales et catégories sans accent', () => {
    const r = parseTransactionRows([{ Date: '05/03/2027', 'Catégorie': 'vetements', Montant: '1 250,50', 'Libellé': 'Zara' }, { date: '2027-03-06', categorie: 'Santé', montant: 200 }], cats);
    expect(r.errors).toEqual([]); expect(r.valid[0]).toMatchObject({ date: '2027-03-05', amount: 1250.5, categoryId: 'vetements' });
  });
  it('rejette catégorie inconnue, date et montant invalides', () => {
    const r = parseTransactionRows([{ Date: 'x', Catégorie: 'Parents', Montant: 10 }, { Date: '2027-01-01', Catégorie: 'Inconnue', Montant: 10 }, { Date: '2027-01-01', Catégorie: 'Parents', Montant: -5 }], cats);
    expect(r.valid.length).toBe(0); expect(r.errors.length).toBe(3);
  });
  it("refuse d'importer des dépenses dans une catégorie d'épargne", () => {
    expect(parseTransactionRows([{ Date: '2027-01-01', Catégorie: 'Réserve', Montant: 10 }], cats).errors.length).toBe(1);
  });
});
