import type { SalaryAssumptions, TaxYear } from './types';

/** Barème fiscal par défaut. VALEURS À VÉRIFIER (sources contradictoires, voir docs). 2027 = hypothèse : la réforme annoncée n'est pas confirmée. */
const B2025 = [
  { upTo: 40000, rate: 0, deduction: 0 }, { upTo: 60000, rate: 0.1, deduction: 4000 }, { upTo: 80000, rate: 0.2, deduction: 10000 },
  { upTo: 100000, rate: 0.3, deduction: 18000 }, { upTo: 180000, rate: 0.34, deduction: 22000 }, { upTo: null, rate: 0.37, deduction: 27400 },
];
const mk = (year: number, note: string): TaxYear => ({ year, brackets: B2025.map(b => ({ ...b })), profExpenseRateLow: 0.35, profExpenseRateHigh: 0.25, profExpenseThreshold: 78000, profExpenseCap: 35000, familyDeductionPerPerson: 360, note });
export const defaultTaxYears = (): TaxYear[] => [
  mk(2026, 'Barème 2025 reconduit (à vérifier auprès de la DGI / loi de finances).'),
  mk(2027, 'HYPOTHÈSE : barème inchangé. Une réforme (seuil 60 000 DH, 3 tranches, taux max 30 %) est annoncée mais non confirmée : modifiez les tranches si elle est votée.'),
  mk(2028, 'Hypothèse : barème 2027 reconduit.'), mk(2029, 'Hypothèse : barème 2027 reconduit.'), mk(2030, 'Hypothèse : barème 2027 reconduit.'),
];

export function annualIncomeTax(netTaxableAnnual: number, ty: TaxYear): number {
  const x = Math.max(0, netTaxableAnnual);
  const b = ty.brackets.find(b => b.upTo === null || x <= b.upTo)!;
  return Math.max(0, x * b.rate - b.deduction);
}
export function taxYearFor(years: TaxYear[], year: number): TaxYear {
  return years.find(y => y.year === year) ?? [...years].sort((a, b) => Math.abs(a.year - year) - Math.abs(b.year - year))[0];
}
export interface PayslipResult {
  gross: number; cnss: number; amo: number; cimrEmployee: number; cimrEmployer: number; mutualEmployee: number; mutualEmployer: number;
  profExpenses: number; netTaxable: number; incomeTax: number; familyDeduction: number;
  netComputed: number; effectiveTaxRate: number;
}
/** Salaire net mensuel à partir du brut. Net imposable = brut − frais pro − CNSS − AMO − CIMR − mutuelle salariales ; IR annualisé (÷12). */
export function netFromGross(gross: number, s: SalaryAssumptions, ty: TaxYear): PayslipResult {
  const cnss = Math.min(gross, s.cnssCeiling) * s.cnssRate;
  const amo = gross * s.amoRate;
  const cimrEmployee = gross * s.cimrEmployeeRate, cimrEmployer = gross * s.cimrEmployerRate;
  const mutualEmployee = gross * s.mutualEmployeeRate, mutualEmployer = gross * s.mutualEmployerRate;
  const rate = gross * 12 <= ty.profExpenseThreshold ? ty.profExpenseRateLow : ty.profExpenseRateHigh;
  const profExpenses = Math.min(gross * rate, ty.profExpenseCap / 12);
  const netTaxable = Math.max(0, gross - profExpenses - cnss - amo - cimrEmployee - mutualEmployee);
  const familyDeduction = (Math.min(s.dependents, 6) * ty.familyDeductionPerPerson) / 12;
  const incomeTax = Math.max(0, annualIncomeTax(netTaxable * 12, ty) / 12 - familyDeduction);
  const netComputed = gross - cnss - amo - cimrEmployee - mutualEmployee - incomeTax;
  return { gross, cnss, amo, cimrEmployee, cimrEmployer, mutualEmployee, mutualEmployer, profExpenses, netTaxable, incomeTax, familyDeduction, netComputed, effectiveTaxRate: gross ? incomeTax / gross : 0 };
}
/** Écart constant entre net déclaré et net calculé au brut actuel (explique primes, déductions ou paramètres non modélisés). */
export function calibrationOffset(s: SalaryAssumptions, ty: TaxYear): number {
  return s.calibrateOnDeclaredNet ? s.declaredNetMonthly - netFromGross(s.grossMonthly, s, ty).netComputed : 0;
}
export function grossAt(s: SalaryAssumptions, month: string, raiseRate = s.raiseRate): number {
  return month >= s.raiseMonth ? s.grossMonthly * (1 + raiseRate) : s.grossMonthly;
}
export function netAt(s: SalaryAssumptions, years: TaxYear[], month: string, raiseRate = s.raiseRate) {
  const p = netFromGross(grossAt(s, month, raiseRate), s, taxYearFor(years, Number(month.slice(0, 4))));
  // L'écart de calage est mesuré une seule fois (brut actuel, barème de l'année de référence) puis maintenu constant.
  const offset = calibrationOffset(s, taxYearFor(years, years[0]?.year ?? 2026));
  return { ...p, offset, net: p.netComputed + offset };
}
/** Prime nette. Si la prime est saisie en brut : CIMR + mutuelle + AMO salariales, puis IR marginal (différence d'IR annuel avec/sans prime).
 *  Vérifié sur la paie de décembre 2025 (75 798 DH bruts → ≈ 42 500 DH nets). */
export function bonusNet(s: SalaryAssumptions, years: TaxYear[], month: string): number {
  if (s.bonusIsNet) return s.annualBonus;
  const ty = taxYearFor(years, Number(month.slice(0, 4)));
  const base = netFromGross(grossAt(s, month), s, ty);
  const social = s.annualBonus * (s.cimrEmployeeRate + s.mutualEmployeeRate + s.amoRate);
  const taxable = s.annualBonus - social;
  const ir = annualIncomeTax(base.netTaxable * 12 + taxable, ty) - annualIncomeTax(base.netTaxable * 12, ty);
  return s.annualBonus - social - ir;
}
