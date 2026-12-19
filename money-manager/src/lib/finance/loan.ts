/** Calculs de crédit. Formule : M = C·r / (1 − (1+r)^−n), r = taux annuel / 12 (amortissement constant, mensualités constantes). */
export interface LoanInput { principal: number; annualRate: number; months: number; insuranceRate?: number; feeRate?: number; feeFixed?: number }
export interface ScheduleRow { n: number; payment: number; interest: number; principal: number; insurance: number; balance: number }

export function monthlyPayment(principal: number, annualRate: number, months: number): number {
  if (principal <= 0 || months <= 0) return 0;
  const r = annualRate / 12;
  if (r === 0) return principal / months;
  return (principal * r) / (1 - Math.pow(1 + r, -months));
}
/** Assurance emprunteur simplifiée : taux annuel × capital initial / 12 (hypothèse modifiable). */
export const monthlyInsurance = (principal: number, insuranceRate = 0) => (principal * insuranceRate) / 12;

export function schedule(l: LoanInput): ScheduleRow[] {
  const r = l.annualRate / 12, pay = monthlyPayment(l.principal, l.annualRate, l.months), ins = monthlyInsurance(l.principal, l.insuranceRate);
  const rows: ScheduleRow[] = []; let bal = l.principal;
  for (let n = 1; n <= l.months; n++) {
    const interest = bal * r; let princ = pay - interest;
    if (n === l.months) princ = bal;
    bal = Math.max(0, bal - princ);
    rows.push({ n, payment: pay, interest, principal: princ, insurance: ins, balance: bal });
  }
  return rows;
}
export const fees = (l: LoanInput) => l.principal * (l.feeRate ?? 0) + (l.feeFixed ?? 0);

export interface LoanSummary { payment: number; insurance: number; totalMonthly: number; totalInterest: number; totalInsurance: number; fees: number; totalCost: number; totalPaid: number; teg: number }
export function summarize(l: LoanInput): LoanSummary {
  if (l.principal <= 0 || l.months <= 0) return { payment: 0, insurance: 0, totalMonthly: 0, totalInterest: 0, totalInsurance: 0, fees: 0, totalCost: 0, totalPaid: 0, teg: 0 };
  const s = schedule(l), pay = s[0].payment, ins = s[0].insurance, f = fees(l);
  const totalInterest = s.reduce((a, x) => a + x.interest, 0), totalInsurance = ins * l.months;
  const totalCost = totalInterest + totalInsurance + f;
  return { payment: pay, insurance: ins, totalMonthly: pay + ins, totalInterest, totalInsurance, fees: f, totalCost, totalPaid: l.principal + totalCost, teg: teg(l.principal - f, pay + ins, l.months) };
}
/** TEG approché : taux actuariel annuel égalisant capital net perçu et mensualités (bissection). */
export function teg(netReceived: number, monthly: number, months: number): number {
  if (netReceived <= 0 || monthly * months <= netReceived) return 0;
  let lo = 0, hi = 1;
  for (let i = 0; i < 100; i++) {
    const mid = (lo + hi) / 2, r = mid / 12;
    const pv = r === 0 ? monthly * months : (monthly * (1 - Math.pow(1 + r, -months))) / r;
    if (pv > netReceived) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}
/** Capital restant dû après k mensualités payées. */
export function remainingBalance(principal: number, annualRate: number, months: number, paid: number): number {
  if (paid <= 0) return principal; if (paid >= months) return 0;
  const r = annualRate / 12, pay = monthlyPayment(principal, annualRate, months);
  if (r === 0) return principal - pay * paid;
  return principal * Math.pow(1 + r, paid) - pay * ((Math.pow(1 + r, paid) - 1) / r);
}
/** Remboursement anticipé total après k mensualités : intérêts économisés (hors assurance) − pénalité. */
export function earlyRepayment(l: LoanInput, paid: number, penaltyRate: number) {
  const s = schedule(l), remaining = remainingBalance(l.principal, l.annualRate, l.months, paid);
  const futureInterest = s.slice(paid).reduce((a, x) => a + x.interest, 0);
  const penalty = remaining * penaltyRate;
  return { remaining, penalty, cashNeeded: remaining + penalty, interestSaved: futureInterest, netSaving: futureInterest - penalty };
}
/** Capital que l'on peut emprunter pour une mensualité donnée. */
export function borrowingCapacity(payment: number, annualRate: number, months: number): number {
  if (payment <= 0) return 0; const r = annualRate / 12;
  return r === 0 ? payment * months : (payment * (1 - Math.pow(1 + r, -months))) / r;
}
