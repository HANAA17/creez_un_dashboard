'use client';
import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, Tooltip, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { useData, useProjection, useStore } from '@/store/useStore';
import { Alert, Card, Field, Formulas, Grid, Kpi, MonthInput, NumInput, PageTitle, PctInput, Progress, StatusTag, Table } from '@/components/ui';
import { axis, kfmt, money, tipStyle } from '@/components/charts';
import { fmtMAD, fmtMonth, fmtPct } from '@/lib/finance/format';
import { earlyRepayment, remainingBalance, schedule, summarize } from '@/lib/finance/loan';
import { addMonths, diffMonths } from '@/lib/finance/dates';
import { project } from '@/lib/finance/treasury';

export default function Auto() {
  const d = useData(), p = useProjection(), up = useStore(s => s.update), c = d.car, cr = c.credit;
  const sc = c.scenarios.find(s => s.id === c.active)!;
  const [extra, setExtra] = useState(50000); const [early, setEarly] = useState(24);
  const fin = (s: typeof sc) => Math.max(0, s.price - s.resale - s.extraDownPayment);
  const calc = (s: typeof sc, years: number, rate = cr.rate, e = 0) => summarize({ principal: Math.max(0, fin(s) - e), annualRate: rate, months: years * 12, insuranceRate: cr.insuranceRate, feeRate: cr.feeRate, feeFixed: cr.feeFixed });
  const loan = fin(sc), months = cr.years * 12;
  const base = calc(sc, cr.years), withExtra = calc(sc, cr.years, cr.rate, extra);
  const er = earlyRepayment({ principal: loan, annualRate: cr.rate, months }, Math.min(early, months), c.earlyRepayPenaltyRate);
  const sched = schedule({ principal: loan, annualRate: cr.rate, months, insuranceRate: cr.insuranceRate });
  const pocketAtPurchase = (p.rows.find(r => r.month === c.purchaseMonth) ?? p.rows.at(-1)!).pockets['auto'];
  const targetCash = sc.price - sc.resale; // besoin hors crédit
  const setSc = (id: 'A' | 'B', fn: (s: typeof sc) => void) => up('Scénario voiture', dd => fn(dd.car.scenarios.find(s => s.id === id)!));
  const monthlyIncome = p.rows[1]?.net ?? p.rows[0].net;
  const balData = Array.from({ length: months + 1 }, (_, k) => ({ k, crd: Math.round(remainingBalance(loan, cr.rate, months, k)) })).filter((_, i) => i % 3 === 0);
  const afterTax = early < months ? er : null;
  const sensitivity = project(d, { carPurchaseMonth: c.purchaseMonth, carExtraDown: sc.extraDownPayment + extra });
  return (<>
    <PageTitle title="Projet automobile — Renault Boreal" sub="Deux scénarios de budget, simulation de crédit 3 à 6 ans, apport supplémentaire et remboursement anticipé." />
    <Grid cols={2}>
      {c.scenarios.map(s => <Card key={s.id} className={c.active === s.id ? 'ring-2 ring-navy-500' : ''} title={`Scénario ${s.id}`} action={<button className={c.active === s.id ? 'btn' : 'btn-ghost'} onClick={() => up('Scénario auto actif', dd => { dd.car.active = s.id; })}>{c.active === s.id ? 'Actif' : 'Activer'}</button>}>
        <Field label="Libellé"><input className="inp" value={s.label} onChange={e => setSc(s.id, x => { x.label = e.target.value; })} /></Field>
        <div className="mt-2 grid grid-cols-3 gap-2"><Field label="Prix" tag={<StatusTag k="car.prices" />}><NumInput value={s.price} min={0} onChange={v => setSc(s.id, x => { x.price = v; })} /></Field><Field label="Revente C3"><NumInput value={s.resale} min={0} onChange={v => setSc(s.id, x => { x.resale = v; })} /></Field><Field label="Apport en plus"><NumInput value={s.extraDownPayment} min={0} onChange={v => setSc(s.id, x => { x.extraDownPayment = v; })} /></Field></div>
        <div className="mt-3 flex justify-between text-sm"><span>Financement = prix − revente − apport</span><b className="num">{fmtMAD(fin(s))}</b></div>
        <div className="flex justify-between text-sm"><span>Mensualité ({cr.years} ans, {fmtPct(cr.rate)})</span><b className="num">{fmtMAD(calc(s, cr.years).totalMonthly)}</b></div>
        <div className="flex justify-between text-sm"><span>Coût total du crédit</span><b className="num">{fmtMAD(calc(s, cr.years).totalCost)}</b></div>
      </Card>)}
    </Grid>
    <div className="mt-4 grid gap-4 lg:grid-cols-2">
      <Card title="Paramètres du crédit auto">
        <Grid cols={2}><Field label="Taux annuel" tag={<StatusTag k="credit.rates" />}><PctInput value={cr.rate} min={0} max={0.2} onChange={v => up('Taux auto', dd => { dd.car.credit.rate = v; })} /></Field>
          <Field label="Durée retenue (ans)"><select className="inp" value={cr.years} onChange={e => up('Durée auto', dd => { dd.car.credit.years = Number(e.target.value); })}>{c.terms.map(t => <option key={t} value={t}>{t} ans</option>)}</select></Field>
          <Field label="Assurance (annuel / capital)"><PctInput value={cr.insuranceRate} min={0} max={0.05} onChange={v => up('Assurance auto', dd => { dd.car.credit.insuranceRate = v; })} /></Field>
          <Field label="Frais de dossier"><PctInput value={cr.feeRate} min={0} max={0.05} onChange={v => up('Frais auto', dd => { dd.car.credit.feeRate = v; })} /></Field>
          <Field label="Date d'achat"><MonthInput value={c.purchaseMonth} onChange={v => up("Date d'achat", dd => { dd.car.purchaseMonth = v; })} /></Field>
          <Field label="Pénalité de remboursement anticipé"><PctInput value={c.earlyRepayPenaltyRate} min={0} max={0.1} onChange={v => up('Pénalité', dd => { dd.car.earlyRepayPenaltyRate = v; })} /></Field></Grid>
        <p className="mt-2 text-xs text-slate-500">Première mensualité : {fmtMonth(addMonths(c.purchaseMonth, 1))}. Taux, assurance et frais sont des hypothèses à confirmer auprès de la banque.</p>
      </Card>
      <Card title="Suivi de l'épargne voiture">
        <div className="flex justify-between text-sm"><span>Épargne auto projetée en {fmtMonth(c.purchaseMonth)}</span><b className="num">{fmtMAD(pocketAtPurchase)}</b></div>
        <div className="mt-2"><Progress v={pocketAtPurchase / Math.max(1, loan)} tone="bg-sky-500" /></div>
        <p className="mt-2 text-xs text-slate-500">Cette épargne couvre {fmtPct(pocketAtPurchase / Math.max(1, loan), 0)} du financement ; elle n'est pas utilisée automatiquement : simulez un apport supplémentaire ci-dessous.</p>
        <div className="mt-3 text-sm">Besoin hors crédit : prix − revente = <b className="num">{fmtMAD(targetCash)}</b> (la revente de la C3 est supposée réalisée à l'achat).</div>
        <div className="mt-2 text-sm">Mensualité / net : <b className="num">{fmtPct(base.totalMonthly / monthlyIncome, 1)}</b></div>
      </Card>
    </div>
    <div className="mt-4"><Card title="Crédit sur 3, 4, 5 et 6 ans — scénarios A et B">
      <Table head={['Scénario', 'Durée', 'Capital', 'Mensualité (+ assurance)', 'Intérêts', 'Assurance', 'Frais', 'Coût total', 'Total remboursé']}>
        {c.scenarios.flatMap(s => c.terms.map(t => { const r = calc(s, t); return <tr key={s.id + t} className={s.id === c.active && t === cr.years ? 'bg-emerald-50 dark:bg-emerald-500/10' : ''}><td className="td">{s.id} — {fmtMAD(s.price)}</td><td className="td">{t} ans</td><td className="td num">{fmtMAD(fin(s))}</td><td className="td num font-medium">{fmtMAD(r.totalMonthly)}</td><td className="td num">{fmtMAD(r.totalInterest)}</td><td className="td num">{fmtMAD(r.totalInsurance)}</td><td className="td num">{fmtMAD(r.fees)}</td><td className="td num">{fmtMAD(r.totalCost)}</td><td className="td num">{fmtMAD(r.totalPaid)}</td></tr>; }))}</Table>
      <p className="mt-2 text-xs text-slate-500">Écart A − B ({cr.years} ans) : mensualité {fmtMAD(calc(c.scenarios[0], cr.years).totalMonthly - calc(c.scenarios[1], cr.years).totalMonthly)} de plus, coût total {fmtMAD(calc(c.scenarios[0], cr.years).totalCost - calc(c.scenarios[1], cr.years).totalCost)} de plus.</p>
      <Formulas lines={['Capital financé = prix × (facteur du scénario) − revente C3 − apport supplémentaire', 'Mensualité = C·r / (1 − (1+r)^−n) ; r = taux annuel / 12 ; n = durée × 12', 'Assurance mensuelle = capital × taux d\'assurance / 12 ; coût total = intérêts + assurance + frais']} />
    </Card></div>
    <div className="mt-4 grid gap-4 lg:grid-cols-2">
      <Card title="Simulation d'un apport personnel supplémentaire">
        <Field label="Apport supplémentaire (DH)"><NumInput value={extra} min={0} max={loan} onChange={setExtra} suffix="DH" /></Field>
        <Table head={['', 'Sans apport', 'Avec apport']}><tr><td className="td">Capital financé</td><td className="td num">{fmtMAD(loan)}</td><td className="td num">{fmtMAD(Math.max(0, loan - extra))}</td></tr>
          <tr><td className="td">Mensualité</td><td className="td num">{fmtMAD(base.totalMonthly)}</td><td className="td num text-pos">{fmtMAD(withExtra.totalMonthly)}</td></tr><tr><td className="td">Coût total du crédit</td><td className="td num">{fmtMAD(base.totalCost)}</td><td className="td num text-pos">{fmtMAD(withExtra.totalCost)}</td></tr></Table>
        <p className="mt-2 text-xs text-slate-500">Impact trésorerie : l'apport est prélevé sur l'épargne disponible. Crédit immobilier projeté avec cet apport : <b>{fmtMAD(sensitivity.mortgage)}</b> (au lieu de {fmtMAD(p.mortgage)}). {sensitivity.alerts.length > 0 && <span className="text-neg">Attention : épargne insuffisante pour une échéance.</span>}</p>
      </Card>
      <Card title="Remboursement anticipé">
        <Field label={`Après combien de mensualités ? (1 à ${months - 1})`}><NumInput value={early} min={1} max={months - 1} onChange={v => setEarly(Math.round(v))} /></Field>
        {afterTax && <Table head={['', 'Montant']}><tr><td className="td">Capital restant dû</td><td className="td num">{fmtMAD(er.remaining)}</td></tr><tr><td className="td">Pénalité ({fmtPct(c.earlyRepayPenaltyRate)})</td><td className="td num">{fmtMAD(er.penalty)}</td></tr><tr className="font-semibold"><td className="td">Trésorerie à mobiliser</td><td className="td num">{fmtMAD(er.cashNeeded)}</td></tr><tr><td className="td">Intérêts futurs évités</td><td className="td num text-pos">{fmtMAD(er.interestSaved)}</td></tr><tr><td className="td">Économie nette (intérêts − pénalité)</td><td className={`td num font-semibold ${er.netSaving >= 0 ? 'text-pos' : 'text-neg'}`}>{fmtMAD(er.netSaving)}</td></tr></Table>}
        <p className="mt-2 text-xs text-slate-500">Date correspondante : {fmtMonth(addMonths(c.purchaseMonth, early))}. L'assurance restante n'est pas incluse dans l'économie. Simulation uniquement : aucun remboursement n'est engagé.</p>
      </Card>
    </div>
    <div className="mt-4"><Card title="Capital restant dû et échéancier">
      <ResponsiveContainer width="100%" height={220}><LineChart data={balData}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f033" /><XAxis dataKey="k" {...axis} label={{ value: 'mensualités payées', position: 'insideBottom', offset: -2, fontSize: 11 }} /><YAxis {...axis} tickFormatter={kfmt} /><Tooltip contentStyle={tipStyle} formatter={money} /><Line dataKey="crd" name="Capital restant dû" stroke="#2f5fb3" strokeWidth={2} dot={false} /></LineChart></ResponsiveContainer>
      <details className="mt-2"><summary className="cursor-pointer text-sm font-medium">Tableau d'amortissement ({months} mensualités)</summary><div className="mt-2 max-h-72 overflow-auto"><Table head={['N°', 'Date', 'Mensualité', 'Intérêts', 'Capital', 'Assurance', 'Capital restant dû']}>{sched.map(r => <tr key={r.n}><td className="td">{r.n}</td><td className="td">{fmtMonth(addMonths(c.purchaseMonth, r.n))}</td><td className="td num">{fmtMAD(r.payment)}</td><td className="td num">{fmtMAD(r.interest)}</td><td className="td num">{fmtMAD(r.principal)}</td><td className="td num">{fmtMAD(r.insurance)}</td><td className="td num">{fmtMAD(r.balance)}</td></tr>)}</Table></div></details>
      {loan === 0 && <Alert tone="info">Aucun financement nécessaire dans ce scénario.</Alert>}
    </Card></div>
  </>);
}
