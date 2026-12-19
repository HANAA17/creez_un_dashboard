'use client';
import { useMemo } from 'react';
import { CartesianGrid, Legend, Line, LineChart, Tooltip, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { useData, useStore } from '@/store/useStore';
import { Alert, Card, Field, Formulas, Grid, MonthInput, NumInput, PageTitle, PctInput, Table } from '@/components/ui';
import { axis, kfmt, money, tipStyle } from '@/components/charts';
import { fmtMAD, fmtMonthShort, fmtPct } from '@/lib/finance/format';
import { project } from '@/lib/finance/treasury';
import type { ScenarioKey } from '@/lib/finance/types';

const SC: { k: ScenarioKey; label: string; color: string }[] = [{ k: 'prudent', label: 'Prudent', color: '#d98a0b' }, { k: 'central', label: 'Central', color: '#2f5fb3' }, { k: 'optimiste', label: 'Optimiste', color: '#12a150' }];

export default function Planificateur() {
  const d = useData(), up = useStore(s => s.update), car = d.car.scenarios.find(s => s.id === d.car.active)!;
  const res = useMemo(() => SC.map(s => ({ ...s, p: project(d, { scenario: s.k }) })), [d]);
  const spend = d.categories.filter(c => c.kind === 'depense').reduce((a, c) => a + c.planned, 0);
  const propTotal = d.property.payments.reduce((a, x) => a + x.amount, 0);
  const line = d.categories.find(c => c.id === 'ep-appart') ?? d.categories.find(c => c.kind === 'epargne')!;
  const data = res[0].p.rows.map((r, i) => ({ label: fmtMonthShort(r.month), ...Object.fromEntries(res.map(s => [s.k, Math.round(s.p.rows[i].wealth)])) }));
  const saving = d.categories.filter(c => c.kind === 'epargne').reduce((a, c) => a + c.planned, 0);
  return (<>
    <PageTitle title="Planificateur financier" sub="Chaque changement ci-dessous met à jour toutes les pages (même source de données). Les hypothèses sont toutes modifiables." />
    <div className="grid gap-4 lg:grid-cols-3">
      <Card title="Revenus & dépenses">
        <div className="space-y-3">
          <Field label="Salaire brut mensuel"><NumInput value={d.salary.grossMonthly} min={0} suffix="DH" onChange={v => up('Planificateur : salaire', dd => { dd.salary.grossMonthly = v; })} /></Field>
          <Field label="Augmentation annuelle"><PctInput value={d.salary.raiseRate} min={0} max={0.5} onChange={v => up('Planificateur : augmentation', dd => { dd.salary.raiseRate = v; })} /></Field>
          <Field label="Prime annuelle"><NumInput value={d.salary.annualBonus} min={0} suffix="DH" onChange={v => up('Planificateur : prime', dd => { dd.salary.annualBonus = v; })} /></Field>
          <Field label="Dépenses mensuelles (hors épargne)" hint="Met à l'échelle toutes les catégories de dépenses du budget"><NumInput value={Math.round(spend)} min={0} suffix="DH" onChange={v => up('Planificateur : dépenses', dd => { if (spend > 0) { const k = v / spend; dd.categories.filter(c => c.kind === 'depense').forEach(c => { c.planned = Math.round(c.planned * k); }); } })} /></Field>
          <Field label={`Capacité d'épargne : ${line.name}`} hint={`Capacité totale planifiée : ${fmtMAD(saving)}/mois`}><NumInput value={line.planned} min={0} suffix="DH" onChange={v => up("Planificateur : capacité d'épargne", dd => { dd.categories.find(c => c.id === line.id)!.planned = v; })} /></Field>
          <Field label="Inflation annuelle des dépenses"><PctInput value={d.planner.expenseInflation} min={0} max={0.3} onChange={v => up('Planificateur : inflation', dd => { dd.planner.expenseInflation = v; })} /></Field>
          <Field label="Taux des placements (brut)"><PctInput value={d.planner.globalSavingsRate} min={0} max={0.3} onChange={v => up('Planificateur : taux placements', dd => { dd.planner.globalSavingsRate = v; })} /></Field>
        </div>
      </Card>
      <Card title="Projets">
        <div className="space-y-3">
          <Field label={`Prix voiture (scénario ${car.id})`}><NumInput value={car.price} min={0} suffix="DH" onChange={v => up('Planificateur : prix voiture', dd => { dd.car.scenarios.find(s => s.id === dd.car.active)!.price = v; })} /></Field>
          <Field label="Date d'achat de la voiture"><MonthInput value={d.car.purchaseMonth} onChange={v => up("Planificateur : date d'achat", dd => { dd.car.purchaseMonth = v; })} /></Field>
          <Field label="Prix immobilier total" hint="Met à l'échelle les échéances proportionnellement"><NumInput value={propTotal} min={0} suffix="DH" onChange={v => up('Planificateur : prix immobilier', dd => { if (propTotal > 0) { const k = v / propTotal; dd.property.payments.forEach(p => { p.amount = Math.round(p.amount * k); }); } })} /></Field>
          {d.property.payments.map((x, i) => <Field key={x.id} label={`${x.label} — mois`}><MonthInput value={x.date} onChange={v => up('Planificateur : échéance', dd => { dd.property.payments[i].date = v; if (i === dd.property.payments.length - 1) { dd.property.drawdownMonth = v; dd.property.feesMonth = v; } })} /></Field>)}
        </div>
      </Card>
      <Card title="Crédits">
        <div className="space-y-3">
          <Field label="Taux crédit immobilier"><PctInput value={d.property.credit.rate} min={0} max={0.2} onChange={v => up('Planificateur : taux immo', dd => { dd.property.credit.rate = v; })} /></Field>
          <Field label="Durée crédit immobilier (ans)"><NumInput value={d.property.credit.years} min={1} max={30} onChange={v => up('Planificateur : durée immo', dd => { dd.property.credit.years = Math.round(v); })} /></Field>
          <Field label="Taux crédit auto"><PctInput value={d.car.credit.rate} min={0} max={0.2} onChange={v => up('Planificateur : taux auto', dd => { dd.car.credit.rate = v; })} /></Field>
          <Field label="Durée crédit auto (ans)"><NumInput value={d.car.credit.years} min={1} max={10} onChange={v => up('Planificateur : durée auto', dd => { dd.car.credit.years = Math.round(v); })} /></Field>
          <Field label="Plafond d'endettement"><PctInput value={d.planner.debtCeiling} min={0.05} max={0.7} onChange={v => up('Planificateur : plafond endettement', dd => { dd.planner.debtCeiling = v; })} /></Field>
        </div>
      </Card>
    </div>
    <div className="mt-4"><Card title="Conséquences par scénario">
      <Table head={['Indicateur', ...res.map(r => r.label)]}>
        {([['Patrimoine financier final', (r: typeof res[0]) => fmtMAD(r.p.rows.at(-1)!.wealth)], ['Épargne disponible finale (avant crédit)', r => fmtMAD(r.p.rows.at(-1)!.liquid)], ['Apport disponible', r => fmtMAD(r.p.apport)], ['Crédit immobilier nécessaire', r => fmtMAD(r.p.mortgage)], ['Mensualité immobilière', r => fmtMAD(r.p.mortgagePayment)], ['Crédit auto', r => fmtMAD(r.p.carLoan)], ['Endettement à la demande de crédit', r => fmtPct(r.p.dtiAtRequest, 1)], ['Endettement maximal', r => fmtPct(r.p.peakDti, 1)], ['Capacité d\'emprunt supplémentaire', r => fmtMAD(r.p.extraBorrowing)], ['Alertes de trésorerie', r => String(r.p.alerts.length)], ['Net mensuel final', r => fmtMAD(r.p.rows.at(-1)!.net)]] as [string, (r: typeof res[0]) => string][]).map(([l, f]) => <tr key={l}><td className="td font-medium">{l}</td>{res.map(r => <td key={r.k} className={`td num ${r.k === d.planner.scenario ? 'bg-slate-50 dark:bg-white/5' : ''}`}>{f(r)}</td>)}</tr>)}
      </Table>
      <div className="mt-4"><ResponsiveContainer width="100%" height={280}><LineChart data={data}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f033" /><XAxis dataKey="label" {...axis} interval={3} /><YAxis {...axis} tickFormatter={kfmt} /><Tooltip contentStyle={tipStyle} formatter={money} /><Legend />{res.map(r => <Line key={r.k} dataKey={r.k} name={r.label} stroke={r.color} strokeWidth={2} dot={false} />)}</LineChart></ResponsiveContainer></div>
      {res.some(r => r.p.alerts.length) && <div className="mt-3"><Alert tone="warn">Au moins un scénario présente une insuffisance d'épargne à une échéance : voir la page Projet Moubina.</Alert></div>}
      <Formulas title="Écarts appliqués aux scénarios (modifiables dans Hypothèses)" lines={SC.map(s => { const x = d.planner.deltas[s.k]; return `${s.label} : augmentation ${x.raisePts >= 0 ? '+' : ''}${(x.raisePts * 100).toFixed(1)} pt • prime ×${x.bonusFactor} • rendement ${x.rateShift >= 0 ? '+' : ''}${(x.rateShift * 100).toFixed(1)} pt • dépenses ${x.expenseInflation >= 0 ? '+' : ''}${(x.expenseInflation * 100).toFixed(1)} pt/an • prix immo ×${x.propertyPriceFactor} • prix voiture ×${x.carPriceFactor} • taux crédits ${x.loanRateShift >= 0 ? '+' : ''}${(x.loanRateShift * 100).toFixed(1)} pt`; })} />
    </Card></div>
  </>);
}
