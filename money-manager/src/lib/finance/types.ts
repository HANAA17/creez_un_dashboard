/** Modèle de données unique (source de vérité). Aucun montant n'est dupliqué entre modules. */
export type Month = string; // 'YYYY-MM'
export type Status = 'reel' | 'estime' | 'previsionnel';
export type ScenarioKey = 'prudent' | 'central' | 'optimiste';

export interface TaxBracket { upTo: number | null; rate: number; deduction: number } // annuel
export interface TaxYear {
  year: number;
  brackets: TaxBracket[];
  profExpenseRateLow: number;   // taux frais pro si brut annuel <= seuil
  profExpenseRateHigh: number;  // taux au-delà
  profExpenseThreshold: number; // seuil annuel
  profExpenseCap: number;       // plafond annuel
  familyDeductionPerPerson: number; // par an et par personne à charge
  note?: string;
}

export interface SalaryAssumptions {
  grossMonthly: number;
  declaredNetMonthly: number;
  calibrateOnDeclaredNet: boolean; // ajoute l'écart constant net déclaré - net calculé
  raiseRate: number; raiseMonth: Month;
  annualBonus: number; bonusIsNet: boolean; bonusMonth: number; // 1..12
  cnssRate: number; cnssCeiling: number; // plafond mensuel de la base
  amoRate: number;
  cimrEmployeeRate: number; cimrEmployerRate: number;
  mutualEmployeeRate: number; mutualEmployerRate: number; // mutuelle : déductible du net imposable
  dependents: number;
  monthlyCashAllowance: number; // revenu en espèces hors bulletin (ex. indemnité gasoil) : compté en trésorerie, pas dans l'endettement
}

export interface BudgetCategory {
  id: string; name: string;
  kind: 'depense' | 'epargne';
  planned: number;          // budget mensuel prévisionnel
  pocketId?: string;        // si epargne : poche alimentée
  rollover: boolean;        // report du solde d'un mois à l'autre
  openingCarry?: number;    // solde reporté au début du suivi (argent déjà mis de côté dans cette rubrique)
  stopsAtCarPurchase?: boolean; // contribution arrêtée à l'achat de la voiture
}
export interface Transaction { id: string; date: string; categoryId: string; amount: number; label: string; accountId?: string } // accountId absent = banque
/** Comptes du quotidien (distincts des poches d'épargne) : banque, portefeuille (espèces), carte WebPay. */
export interface Account { id: string; name: string; kind: 'banque' | 'especes' | 'carte'; initialBalance: number }
export type MovementType = 'recu' | 'transfert' | 'frais' | 'ajustement';
export interface AccountMovement { id: string; date: string; type: MovementType; amount: number; from?: string; to?: string; label: string }

export interface Movement { id: string; date: string; type: 'versement' | 'retrait'; amount: number; note: string; status: Status }
export interface Pocket {
  id: string; name: string; initialBalance: number; // part liquide (hors placements)
  monthlyExtra: number; annualRate: number | null;  // null => taux global
  targetAmount: number; targetDate: Month | null;
  movements: Movement[]; locked?: boolean; // réserve : exclue de l'apport
}
export type PlacementKind = 'DAT' | 'CARNET' | 'OPCVM_MONETAIRE' | 'AUTRE';
export interface Placement {
  id: string; name: string; kind: PlacementKind; pocketId: string;
  amount: number; rate: number; start: string; end: string | null; taxRate: number | null;
}

export interface CreditParams {
  rate: number; years: number; insuranceRate: number; feeRate: number; feeFixed: number;
}
export interface PropertyPayment { id: string; label: string; date: Month; amount: number; status: Status }
export interface PropertyProject {
  payments: PropertyPayment[]; acquisitionFees: number; feesMonth: Month;
  credit: CreditParams; drawdownMonth: Month; // mise en place du crédit
  rateGrid: number[]; durations: number[];
}
export interface CarScenario { id: 'A' | 'B'; label: string; price: number; resale: number; extraDownPayment: number }
export interface CarProject {
  scenarios: CarScenario[]; active: 'A' | 'B'; purchaseMonth: Month;
  credit: CreditParams; earlyRepayPenaltyRate: number; terms: number[];
  postMortgageDelayMonths: number; scenarioDExtraDown: number; earlyRepayLeadMonths: number;
}
export interface OtherLoan { id: string; label: string; principal: number; rate: number; years: number; start: Month; insuranceRate: number }

export interface ScenarioDeltas { raisePts: number; bonusFactor: number; rateShift: number; expenseInflation: number; propertyPriceFactor: number; carPriceFactor: number; loanRateShift: number }
export interface PlannerAssumptions {
  scenario: ScenarioKey; startMonth: Month; endMonth: Month;
  globalSavingsRate: number; interestTaxRate: number;
  surplusSharePct: number; surplusPocketId: string; // part de l'excédent versée à la poche flexible
  flexPocketId: string; // poche qui absorbe l'écart de trésorerie
  expenseInflation: number;
  debtCeiling: number; // plafond d'endettement (net)
  minCashBuffer: number; // coussin sur la réserve
  deltas: Record<ScenarioKey, ScenarioDeltas>;
}
export interface AppData {
  version: number;
  profile: { country: string; currency: string; bank: string; riskProfile: string; safetyReserve: number };
  salary: SalaryAssumptions;
  taxYears: TaxYear[];
  incomeActuals: Record<Month, number>; // net salaire réellement perçu
  extraIncomes: { id: string; month: Month; label: string; amount: number; status: Status }[];
  budgetStart: Month;       // mois où débute le suivi des reports (les reports de départ valent au début de ce mois)
  categories: BudgetCategory[];
  transactions: Transaction[];
  accounts: Account[];
  autoSalary: { enabled: boolean; accountId: string; day: number; fromMonth: Month }; // crédit automatique du net chaque mois (estimé ou réel saisi)
  movements: AccountMovement[];
  pockets: Pocket[];
  placements: Placement[];
  property: PropertyProject;
  car: CarProject;
  otherLoans: OtherLoan[];
  planner: PlannerAssumptions;
  statuses: Record<string, Status>;
}
