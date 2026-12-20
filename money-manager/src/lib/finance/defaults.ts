import type { AppData, BudgetCategory, Pocket, ScenarioDeltas } from './types';
import { defaultTaxYears } from './tax';

const cat = (id: string, name: string, planned: number, extra: Partial<BudgetCategory> = {}): BudgetCategory => ({ id, name, kind: 'depense', planned, rollover: false, ...extra });
const pocket = (id: string, name: string, initialBalance: number, extra: Partial<Pocket> = {}): Pocket =>
  ({ id, name, initialBalance, monthlyExtra: 0, annualRate: null, targetAmount: 0, targetDate: null, movements: [], ...extra });

const deltas = (p: Partial<ScenarioDeltas>): ScenarioDeltas => ({ raisePts: 0, bonusFactor: 1, rateShift: 0, expenseInflation: 0, propertyPriceFactor: 1, carPriceFactor: 1, loanRateShift: 0, ...p });

export function defaultData(): AppData {
  return {
    version: 1,
    profile: { country: 'Maroc', currency: 'MAD', bank: 'Attijariwafa Bank', riskProfile: 'Prudent', safetyReserve: 50000 },
    salary: {
      grossMonthly: 27607.79, declaredNetMonthly: 18672.84, calibrateOnDeclaredNet: true,
      raiseRate: 0.05, raiseMonth: '2027-01', annualBonus: 40000, bonusIsNet: true, bonusMonth: 12,
      cnssRate: 0.0448, cnssCeiling: 6000, amoRate: 0, cimrEmployeeRate: 0.1, cimrEmployerRate: 0.13, mutualEmployeeRate: 0.01, mutualEmployerRate: 0.0559, dependents: 0, monthlyCashAllowance: 1000,
    },
    taxYears: defaultTaxYears(),
    incomeActuals: {},
    extraIncomes: [{ id: 'prime-2026', month: '2026-12', label: 'Prime décembre 2026 (non incluse dans les 460 000 DH)', amount: 40000, status: 'previsionnel' }],
    budgetStart: '2026-12',
    categories: [
      cat('parents', 'Parents', 1000), cat('voiture', 'Frais voiture', 1250), cat('vetements', 'Vêtements', 800), cat('voyages', 'Voyages', 1300, { rollover: true }),
      cat('beaute', 'Beauté', 500), cat('sport', 'Salle de sport', 350), cat('poche', 'Argent de poche', 350), cat('sante', 'Santé', 200),
      cat('ep-appart', 'Épargne appartement', 10500, { kind: 'epargne', pocketId: 'immo' }),
      cat('ep-voiture', 'Épargne voiture', 2500, { kind: 'epargne', pocketId: 'auto', stopsAtCarPurchase: true }),
      cat('reserve', 'Réserve', 1000, { kind: 'epargne', pocketId: 'reserve' }),
      cat('claude', 'Claude + Cloud', 250),
    ],
    transactions: [],
    accounts: [
      { id: 'banque', name: 'Compte bancaire (Attijariwafa)', kind: 'banque', initialBalance: 0 },
      { id: 'especes', name: 'Portefeuille (espèces)', kind: 'especes', initialBalance: 0 },
      { id: 'webpay', name: 'Carte WebPay', kind: 'carte', initialBalance: 0 },
    ],
    movements: [],
    autoSalary: { enabled: true, accountId: 'banque', day: 28, fromMonth: '2026-12' },
    pockets: [
      pocket('immo', 'Épargne immobilière', 410000, { targetAmount: 1399560, targetDate: '2029-06' }),
      pocket('auto', 'Épargne automobile', 0, { targetDate: '2028-01' }),
      pocket('reserve', 'Réserve de sécurité', 50000, { targetAmount: 50000, locked: true }),
      pocket('precaution', 'Épargne de précaution', 0),
      pocket('placements', 'Placements bancaires', 0),
      pocket('libre', 'Épargne libre', 0),
    ],
    placements: [],
    property: {
      payments: [
        { id: 'p1a', label: '1er paiement — versement 1/3', date: '2026-12', amount: 262000, status: 'previsionnel' },
        { id: 'p1b', label: '1er paiement — versement 2/3', date: '2027-04', amount: 131000, status: 'previsionnel' },
        { id: 'p1c', label: '1er paiement — versement 3/3', date: '2027-08', amount: 131000, status: 'previsionnel' },
        { id: 'p2', label: 'Deuxième paiement', date: '2029-06', amount: 788000, status: 'previsionnel' },
      ],
      acquisitionFees: 91560, feesMonth: '2029-06',
      credit: { rate: 0.05, years: 10, insuranceRate: 0.003, feeRate: 0.005, feeFixed: 0 },
      drawdownMonth: '2029-06', rateGrid: [0.04, 0.045, 0.05, 0.055, 0.06], durations: [5, 7, 10],
    },
    car: {
      scenarios: [
        { id: 'A', label: 'Renault Boreal Iconic toutes options', price: 400000, resale: 120000, extraDownPayment: 0 },
        { id: 'B', label: 'Budget automobile alternatif', price: 270000, resale: 120000, extraDownPayment: 0 },
      ],
      active: 'A', purchaseMonth: '2028-01',
      credit: { rate: 0.06, years: 5, insuranceRate: 0.004, feeRate: 0.005, feeFixed: 0 },
      earlyRepayPenaltyRate: 0.01, terms: [3, 4, 5, 6], postMortgageDelayMonths: 3, scenarioDExtraDown: 100000, earlyRepayLeadMonths: 1,
    },
    otherLoans: [],
    planner: {
      scenario: 'central', startMonth: '2026-12', endMonth: '2029-06',
      globalSavingsRate: 0.025, interestTaxRate: 0.3, surplusSharePct: 0.5, surplusPocketId: 'immo', flexPocketId: 'immo',
      expenseInflation: 0.02, debtCeiling: 0.4, minCashBuffer: 10000,
      deltas: {
        prudent: deltas({ raisePts: -0.02, bonusFactor: 0.75, rateShift: -0.01, expenseInflation: 0.02, propertyPriceFactor: 1.02, carPriceFactor: 1.05, loanRateShift: 0.005 }),
        central: deltas({}),
        optimiste: deltas({ raisePts: 0.02, bonusFactor: 1.1, rateShift: 0.005, expenseInflation: -0.01, loanRateShift: -0.005 }),
      },
    },
    statuses: {
      'salary.grossMonthly': 'reel', 'salary.declaredNetMonthly': 'reel', 'salary.raiseRate': 'previsionnel', 'salary.annualBonus': 'estime', 'salary.cashAllowance': 'estime', 'accounts.initial': 'estime',
      'pockets.initial': 'estime', 'capacity': 'estime', 'property.payments': 'previsionnel', 'property.fees': 'estime', 'car.prices': 'estime', 'credit.rates': 'previsionnel',
    },
  };
}
