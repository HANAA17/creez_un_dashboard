import type { AppData, Month, ScenarioKey, CreditParams } from './types';
import { diffMonths, monthRange, yearOf } from './dates';
import { bonusNet, netAt } from './tax';
import { borrowingCapacity, earlyRepayment, monthlyInsurance, monthlyPayment, remainingBalance, summarize } from './loan';
import { placementValueAt } from './placements';

export interface ProjectionOptions {
  scenario?: ScenarioKey;
  end?: Month;
  carPurchaseMonth?: Month | null;      // null = pas d'achat
  carExtraDown?: number;                // apport supplémentaire (en plus de la revente)
  carEarlyRepayMonth?: Month | null;    // remboursement anticipé intégral du crédit auto
  carScenarioId?: 'A' | 'B';
  mortgageAfterCar?: boolean;
  salaryOverride?: Partial<AppData['salary']>;
}
export interface Row {
  month: Month; net: number; bonus: number; extra: number; expenses: number; contributions: number; flexAdjust: number;
  carPayment: number; mortgagePayment: number; otherPayments: number;
  pockets: Record<string, number>; placements: number; liquid: number; reserve: number; wealth: number;
  debtService: number; dti: number; events: string[]; shortfall: number; carBalance: number; mortgageBalance: number;
}
export interface Projection {
  rows: Row[]; mortgage: number; mortgageCredit: CreditParams; mortgagePayment: number; mortgageFees: number; carLoan: number; carPaymentMonthly: number; carPrice: number;
  apport: number; peakDti: number; dtiAtRequest: number; minLiquid: number; totalShortfall: number; alerts: { month: Month; msg: string }[];
  earlyRepay?: { month: Month; cash: number; penalty: number; interestSaved: number };
  carCost: number; mortgageCost: number; extraBorrowing: number; netAtRequest: number;
}

export function effectiveRate(data: AppData, p: { rate: number }, sc: ScenarioKey) { return Math.max(0, p.rate + data.planner.deltas[sc].loanRateShift); }

export function project(data: AppData, o: ProjectionOptions = {}): Projection {
  const pl = data.planner, sc = o.scenario ?? pl.scenario, d = pl.deltas[sc];
  const sal = { ...data.salary, ...o.salaryOverride };
  const carPurchase = o.carPurchaseMonth === undefined ? data.car.purchaseMonth : o.carPurchaseMonth;
  const carSc = data.car.scenarios.find(s => s.id === (o.carScenarioId ?? data.car.active))!;
  const extraDown = o.carExtraDown ?? carSc.extraDownPayment;
  const carPrice = carSc.price * d.carPriceFactor;
  const carLoan = carPurchase ? Math.max(0, carPrice - carSc.resale - extraDown) : 0;
  const carCredit = { ...data.car.credit, rate: effectiveRate(data, data.car.credit, sc) };
  const carMonths = carCredit.years * 12, carPay = monthlyPayment(carLoan, carCredit.rate, carMonths) + monthlyInsurance(carLoan, carCredit.insuranceRate);
  const mortCredit = { ...data.property.credit, rate: effectiveRate(data, data.property.credit, sc) };
  const draw = data.property.drawdownMonth;
  const feeMonth = data.property.feesMonth;
  const end = o.end ?? pl.endMonth;
  const months = monthRange(pl.startMonth, end);

  // états
  const cash: Record<string, number> = Object.fromEntries(data.pockets.map(p => [p.id, p.initialBalance]));
  const unlocked = data.pockets.filter(p => !p.locked).map(p => p.id);
  const drainOrder = [pl.flexPocketId, ...unlocked.filter(i => i !== pl.flexPocketId)];
  let mortgage = 0, mortgagePay = 0, mortgageFees = 0, apport = 0, mortgageMonths = mortCredit.years * 12, carEarly: Projection['earlyRepay'], carActive = !!carPurchase, dtiAtRequest = 0, netAtRequest = 0;
  const alerts: Projection['alerts'] = []; const rows: Row[] = [];
  const pocketsTotal = (m: Month) => {
    const out: Record<string, number> = {};
    for (const p of data.pockets) out[p.id] = cash[p.id] + data.placements.filter(x => x.pocketId === p.id).reduce((a, x) => a + placementValueAt(x, m, pl.interestTaxRate), 0);
    return out;
  };
  const drainSmart = (amt: number) => { // flex d'abord jusqu'à 0, puis autres poches libres, le reste creuse la poche flex (déficit)
    let rest = amt;
    for (const id of drainOrder) { const avail = Math.max(cash[id], 0); const take = Math.min(avail, rest); cash[id] -= take; rest -= take; }
    if (rest > 0) cash[pl.flexPocketId] -= rest;
  };

  months.forEach((m, i) => {
    const events: string[] = []; let carPayment = 0, extra = 0, bonus = 0;
    const yrs = yearOf(m) - yearOf(pl.startMonth), infl = Math.pow(1 + pl.expenseInflation + d.expenseInflation, yrs);
    const nt = netAt(sal, data.taxYears, m, sal.raiseRate + d.raisePts);
    const net = nt.net;
    if (i > 0) {
      if (Number(m.slice(5)) === sal.bonusMonth) bonus = bonusNet(sal, data.taxYears, m) * d.bonusFactor;
      extra = data.extraIncomes.filter(x => x.month === m).reduce((a, x) => a + x.amount, 0);
      const carBought = carPurchase !== null && carPurchase !== undefined && m >= carPurchase;
      const expenses = data.categories.filter(c => c.kind === 'depense').reduce((a, c) => a + c.planned, 0) * infl;
      const planned: Record<string, number> = {};
      for (const c of data.categories) if (c.kind === 'epargne' && c.pocketId && !(c.stopsAtCarPurchase && carBought)) planned[c.pocketId] = (planned[c.pocketId] ?? 0) + c.planned;
      for (const p of data.pockets) planned[p.id] = (planned[p.id] ?? 0) + p.monthlyExtra;
      // crédits en cours
      if (carActive && carPurchase && m > carPurchase && diffMonths(carPurchase, m) <= carMonths) carPayment = carPay;
      const otherPayments = data.otherLoans.reduce((a, l) => { const k = diffMonths(l.start, m); return a + (k >= 1 && k <= l.years * 12 ? monthlyPayment(l.principal, l.rate, l.years * 12) + monthlyInsurance(l.principal, l.insuranceRate) : 0); }, 0);
      const mortgagePayment = mortgage > 0 && m > draw && diffMonths(draw, m) <= mortgageMonths ? mortgagePay : 0;
      const contribTotal = Object.values(planned).reduce((a, b) => a + b, 0);
      const freeCash = net + sal.monthlyCashAllowance + bonus + extra - expenses - carPayment - otherPayments - mortgagePayment;
      const gap = freeCash - contribTotal;
      const flexAdjust = gap > 0 ? gap * pl.surplusSharePct : gap;
      const apply: Record<string, number> = { ...planned }; apply[pl.surplusPocketId] = (apply[pl.surplusPocketId] ?? 0) + (gap > 0 ? flexAdjust : 0);
      if (gap < 0) apply[pl.flexPocketId] = (apply[pl.flexPocketId] ?? 0) + gap;
      for (const p of data.pockets) {
        const rate = (p.annualRate ?? pl.globalSavingsRate) + d.rateShift, r = Math.max(0, rate) * (1 - pl.interestTaxRate) / 12;
        const mv = p.movements.filter(x => x.date.slice(0, 7) === m).reduce((a, x) => a + (x.type === 'versement' ? x.amount : -x.amount), 0);
        cash[p.id] = cash[p.id] * (1 + r) + (apply[p.id] ?? 0) + mv;
      }
      if (extra) events.push(`Revenu exceptionnel ${Math.round(extra)}`);
      if (bonus) events.push('Prime annuelle');
      if (m === sal.raiseMonth) events.push('Augmentation salariale');
      // achat voiture
      if (carPurchase === m) {
        cash[pl.flexPocketId] += carSc.resale; drainSmart(carPrice - carLoan);
        events.push(`Achat voiture (${carSc.label}) — crédit ${Math.round(carLoan)}`);
      }
      // remboursement anticipé
      if (o.carEarlyRepayMonth === m && carActive && carPurchase) {
        const paid = Math.max(0, diffMonths(carPurchase, m));
        const er = earlyRepayment({ principal: carLoan, annualRate: carCredit.rate, months: carMonths }, paid, data.car.earlyRepayPenaltyRate);
        drainSmart(er.cashNeeded); carActive = false; carEarly = { month: m, cash: er.cashNeeded, penalty: er.penalty, interestSaved: er.interestSaved };
        events.push('Remboursement anticipé crédit auto');
      }
      // paiements immobiliers
      let due = data.property.payments.filter(p => p.date === m).reduce((a, p) => a + p.amount, 0) * d.propertyPriceFactor;
      if (feeMonth === m) due += data.property.acquisitionFees * d.propertyPriceFactor;
      if (due > 0) {
        const poolBefore = unlocked.reduce((a, id) => a + cash[id], 0);
        if (m === draw) {
          const available = Math.max(0, poolBefore - pl.minCashBuffer); apport = available;
          const fixed = mortCredit.feeFixed, fr = mortCredit.feeRate;
          const need = Math.max(0, due - available);
          mortgage = need > 0 ? (need + fixed) / (1 - fr) : 0;
          mortgageFees = mortgage * fr + (mortgage > 0 ? fixed : 0);
          mortgagePay = monthlyPayment(mortgage, mortCredit.rate, mortgageMonths) + monthlyInsurance(mortgage, mortCredit.insuranceRate);
          drainSmart(due - mortgage + mortgageFees);
          const debtsNow = carPayment + otherPayments;
          netAtRequest = net; dtiAtRequest = net ? (debtsNow + mortgagePay) / net : 0;
          events.push(`Mise en place crédit immobilier ${Math.round(mortgage)}`);
        } else {
          if (poolBefore - pl.minCashBuffer < due) { const sh = due - (poolBefore - pl.minCashBuffer); alerts.push({ month: m, msg: `Épargne disponible insuffisante : il manque ${Math.round(sh)} DH pour l'échéance de ${Math.round(due)} DH.` }); }
          drainSmart(due);
        }
        events.push(`Échéance immobilière ${Math.round(due)}`);
      }
      const pk = pocketsTotal(m);
      const mortgageBalance = mortgage > 0 && m > draw ? remainingBalance(mortgage, mortCredit.rate, mortgageMonths, diffMonths(draw, m)) : mortgage > 0 ? mortgage : 0;
      const carBalance = carActive && carPurchase && m >= carPurchase ? remainingBalance(carLoan, carCredit.rate, carMonths, Math.max(0, diffMonths(carPurchase, m))) : 0;
      const debt = carPayment + otherPayments + mortgagePayment;
      const liquid = unlocked.reduce((a, id) => a + pk[id], 0);
      const reserve = data.pockets.filter(p => p.locked).reduce((a, p) => a + pk[p.id], 0);
      rows.push({ month: m, net, bonus, extra, expenses, contributions: contribTotal, flexAdjust, carPayment, mortgagePayment, otherPayments, pockets: pk, placements: data.placements.reduce((a, x) => a + placementValueAt(x, m, pl.interestTaxRate), 0), liquid, reserve, wealth: liquid + reserve, debtService: debt, dti: net ? debt / net : 0, events, shortfall: Math.max(0, -Math.min(...unlocked.map(id => cash[id])) ), carBalance, mortgageBalance });
    } else {
      // revenus exceptionnels datés du mois de départ (ex. prime pas encore comprise dans le solde initial)
      cash[pl.flexPocketId] += data.extraIncomes.filter(x => x.month === m).reduce((a, x) => a + x.amount, 0);
      // échéance immobilière du mois de départ : déduite sauf si marquée « payée » (déjà absente des soldes saisis)
      const events0 = ['Point de départ'];
      let due0 = data.property.payments.filter(p => p.date === m && p.status !== 'reel').reduce((a, p) => a + p.amount, 0) * d.propertyPriceFactor;
      if (feeMonth === m) due0 += data.property.acquisitionFees * d.propertyPriceFactor;
      if (due0 > 0) {
        const pool0 = unlocked.reduce((a, id) => a + cash[id], 0);
        if (pool0 - pl.minCashBuffer < due0) alerts.push({ month: m, msg: `Épargne disponible insuffisante : il manque ${Math.round(due0 - (pool0 - pl.minCashBuffer))} DH pour l'échéance de ${Math.round(due0)} DH.` });
        drainSmart(due0); events0.push(`Échéance immobilière ${Math.round(due0)}`);
      }
      const pk = pocketsTotal(m); const liquid = unlocked.reduce((a, id) => a + pk[id], 0), reserve = data.pockets.filter(p => p.locked).reduce((a, p) => a + pk[p.id], 0);
      rows.push({ month: m, net, bonus: 0, extra: 0, expenses: 0, contributions: 0, flexAdjust: 0, carPayment: 0, mortgagePayment: 0, otherPayments: 0, pockets: pk, placements: 0, liquid, reserve, wealth: liquid + reserve, debtService: 0, dti: 0, events: events0, shortfall: 0, carBalance: 0, mortgageBalance: 0 });
    }
  });
  const peakDti = Math.max(dtiAtRequest, ...rows.map(r => r.dti));
  const mortSum = summarize({ principal: mortgage, annualRate: mortCredit.rate, months: mortgageMonths, insuranceRate: mortCredit.insuranceRate, feeRate: mortCredit.feeRate, feeFixed: mortCredit.feeFixed });
  const carSum = summarize({ principal: carLoan, annualRate: carCredit.rate, months: carMonths, insuranceRate: carCredit.insuranceRate, feeRate: carCredit.feeRate, feeFixed: carCredit.feeFixed });
  const lastNet = rows[rows.length - 1].net, debtLast = rows[rows.length - 1].debtService || (mortgagePay + (carActive ? carPay : 0));
  const extraBorrowing = borrowingCapacity(Math.max(0, pl.debtCeiling * (netAtRequest || lastNet) - debtLast), mortCredit.rate, 120);
  return {
    rows, mortgage, mortgageCredit: mortCredit, mortgagePayment: mortgagePay, mortgageFees, carLoan, carPaymentMonthly: carPay, carPrice, apport, peakDti, dtiAtRequest,
    minLiquid: Math.min(...rows.map(r => r.liquid)), totalShortfall: rows.reduce((a, r) => Math.max(a, r.shortfall), 0), alerts, earlyRepay: carEarly,
    carCost: carSum.totalCost + (carEarly ? carEarly.penalty - carEarly.interestSaved : 0), mortgageCost: mortSum.totalCost, extraBorrowing, netAtRequest,
  };
}
