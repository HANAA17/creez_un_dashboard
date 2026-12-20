'use client';
import Link from 'next/link';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ReferenceLine, Tooltip, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { useData, useProjection } from '@/store/useStore';
import { Alert, Card, Grid, Kpi, PageTitle, Progress, StatusTag, chartColors } from '@/components/ui';
import { axis, kfmt, money, tipStyle } from '@/components/charts';
import { fmtMAD, fmtMonthShort, fmtPct } from '@/lib/finance/format';
import { debtScenarios, pickPrudent } from '@/lib/finance/scenarios';
import { useMemo } from 'react';
import { placementValueAt } from '@/lib/finance/placements';
import { accountBalances } from '@/lib/finance/accounts';

export default function Dashboard() {
  const d = useData(), p = useProjection(), cur = p.rows[0], r1 = p.rows[1] ?? cur;
  const spend = d.categories.filter(c => c.kind === 'depense').reduce((a, c) => a + c.planned, 0);
  const saving = d.categories.filter(c => c.kind === 'epargne').reduce((a, c) => a + c.planned, 0);
  const placements = d.placements.reduce((a, x) => a + placementValueAt(x, cur.month, d.planner.interestTaxRate), 0);
  const scen = useMemo(() => debtScenarios(d), [d]);
  const best = pickPrudent(scen);
  const propNeed = d.property.payments.reduce((a, x) => a + x.amount, 0) + d.property.acquisitionFees;
  const car = d.car.scenarios.find(s => s.id === d.car.active)!;
  const immoPct = (p.rows.find(r => r.month === cur.month)!.liquid) / propNeed;
  const carPct = (car.resale + (cur.pockets['auto'] ?? 0)) / car.price;
  const bal = accountBalances(d), cashTotal = Object.values(bal).reduce((a, b) => a + b, 0);
  const debtNow = d.otherLoans.length ? 0 : 0;
  const pie = d.categories.map(c => ({ name: c.name, value: c.planned }));
  const rows = p.rows.map(r => ({ ...r, label: fmtMonthShort(r.month), revenus: r.net + r.bonus + r.extra, depenses: r.expenses + r.debtService, ...Object.fromEntries(d.pockets.map(k => [k.id, Math.max(0, r.pockets[k.id])])) }));
  const events = p.rows.filter(r => r.events.some(e => /Échéance|Achat|Mise en place/.test(e)));
  return (
    <>
      <PageTitle title="Tableau de bord" sub={`Scénario ${d.planner.scenario} • projection ${fmtMonthShort(d.planner.startMonth)} → ${fmtMonthShort(d.planner.endMonth)} • montants en MAD`} />
      {p.alerts.map((a, i) => <div key={i} className="mb-3"><Alert tone="neg"><b>{fmtMonthShort(a.month)}</b> — {a.msg} <Link href="/immobilier" className="underline">Voir le projet</Link></Alert></div>)}
      {!scen.some(s => s.withinCeiling) && <div className="mb-4"><Alert tone="warn">Avec vos hypothèses actuelles, aucun scénario crédit ne respecte le plafond d'endettement de {fmtPct(d.planner.debtCeiling, 0)}. Le taux le plus bas est {fmtPct(Math.min(...scen.map(s => s.peakDti)), 0)}. <Link href="/credits" className="underline">Analyser les scénarios</Link></Alert></div>}
      <Grid cols={4}>
        <Kpi label="Salaire net mensuel" value={fmtMAD(cur.net)} sub={`Brut ${fmtMAD(d.salary.grossMonthly)} • après augmentation ${fmtMAD(r1.net)}`} tag={<StatusTag k="salary.declaredNetMonthly" />} />
        <Kpi label="Dépenses mensuelles (hors épargne)" value={fmtMAD(spend)} sub={`${fmtPct(spend / cur.net, 0)} du net`} />
        <Kpi label="Épargne mensuelle planifiée" value={fmtMAD(saving)} tone="pos" sub={`Taux d'épargne ${fmtPct(saving / cur.net, 1)}`} tag={<StatusTag k="capacity" />} />
        <Kpi label="Patrimoine financier" value={fmtMAD(cur.wealth)} sub={`dont disponible ${fmtMAD(cur.liquid)}`} tag={<StatusTag k="pockets.initial" />} />
        <Kpi label="Total des placements" value={fmtMAD(placements)} sub={d.placements.length ? `${d.placements.length} placement(s)` : 'Aucun placement saisi'} />
        <Kpi label="Réserve de sécurité" value={fmtMAD(cur.reserve)} tone={cur.reserve >= d.profile.safetyReserve ? 'pos' : 'neg'} sub={`Objectif ${fmtMAD(d.profile.safetyReserve)}`} />
        <Kpi label="Endettement actuel" value={fmtPct(debtNow)} sub="Aucun crédit en cours" />
        <Kpi label="Crédit immobilier estimé" value={fmtMAD(p.mortgage)} tone={p.mortgage > 0 ? 'warn' : 'pos'} sub={`Mensualité ${fmtMAD(p.mortgagePayment)} • ${fmtPct(p.dtiAtRequest, 0)} d'endettement`} />
      </Grid>
      <div className="mt-4"><Card title="Comptes du quotidien" action={<Link href="/comptes" className="text-xs underline">Gérer</Link>}><div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">{d.accounts.map(a => <div key={a.id}><div className="text-xs text-slate-500">{a.name}</div><div className="num font-semibold">{fmtMAD(bal[a.id])}</div></div>)}<div><div className="text-xs text-slate-500">Total</div><div className="num font-bold text-pos">{fmtMAD(cashTotal)}</div></div></div></Card></div>
      <div className="mt-4"><Grid cols={2}>
        <Card title="Objectif immobilier — Moubina"><div className="flex justify-between text-sm"><span>Épargne disponible / besoin total {fmtMAD(propNeed)}</span><b className="num">{fmtPct(immoPct, 0)}</b></div><div className="mt-2"><Progress v={immoPct} /></div><p className="mt-2 text-xs text-slate-500">Apport projeté à l'échéance finale : {fmtMAD(p.apport)} • reste à financer : {fmtMAD(p.mortgage)}</p></Card>
        <Card title="Objectif automobile — Renault Boreal"><div className="flex justify-between text-sm"><span>Revente C3 + épargne auto / prix {fmtMAD(car.price)}</span><b className="num">{fmtPct(carPct, 0)}</b></div><div className="mt-2"><Progress v={carPct} tone="bg-sky-500" /></div><p className="mt-2 text-xs text-slate-500">Crédit estimé : {fmtMAD(p.carLoan)} • mensualité {fmtMAD(p.carPaymentMonthly)}</p></Card>
      </Grid></div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card title="Évolution du patrimoine (disponible + réserve)">
          <ResponsiveContainer width="100%" height={260}><AreaChart data={rows}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f033" /><XAxis dataKey="label" {...axis} interval={3} /><YAxis {...axis} tickFormatter={kfmt} /><Tooltip contentStyle={tipStyle} formatter={money} />
            <Area type="monotone" dataKey="reserve" name="Réserve" stackId="1" stroke="#64748b" fill="#64748b55" /><Area type="monotone" dataKey="liquid" name="Disponible" stackId="1" stroke="#2f5fb3" fill="#2f5fb355" /><Legend /></AreaChart></ResponsiveContainer></Card>
        <Card title="Projection de trésorerie jusqu'en 2029">
          <ResponsiveContainer width="100%" height={260}><LineChart data={rows}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f033" /><XAxis dataKey="label" {...axis} interval={3} /><YAxis {...axis} tickFormatter={kfmt} /><Tooltip contentStyle={tipStyle} formatter={money} /><Line dataKey="liquid" name="Épargne disponible" stroke="#12a150" strokeWidth={2} dot={false} />
            {events.map(e => <ReferenceLine key={e.month} x={fmtMonthShort(e.month)} stroke="#dc3a3a" strokeDasharray="4 2" />)}<Legend /></LineChart></ResponsiveContainer>
          <p className="text-xs text-slate-500">Lignes rouges : échéances immobilières, achat voiture, mise en place du crédit.</p></Card>
        <Card title="Revenus vs dépenses (mensuel)">
          <ResponsiveContainer width="100%" height={260}><BarChart data={rows.slice(1)}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f033" /><XAxis dataKey="label" {...axis} interval={3} /><YAxis {...axis} tickFormatter={kfmt} /><Tooltip contentStyle={tipStyle} formatter={money} /><Bar dataKey="revenus" name="Revenus nets" fill="#12a150" radius={[3, 3, 0, 0]} /><Bar dataKey="depenses" name="Dépenses + crédits" fill="#2f5fb3" radius={[3, 3, 0, 0]} /><Legend /></BarChart></ResponsiveContainer></Card>
        <Card title="Répartition du budget mensuel">
          <ResponsiveContainer width="100%" height={260}><PieChart><Pie data={pie} dataKey="value" nameKey="name" innerRadius={55} outerRadius={95} paddingAngle={2}>{pie.map((_, i) => <Cell key={i} fill={chartColors[i % chartColors.length]} />)}</Pie><Tooltip contentStyle={tipStyle} formatter={money} /><Legend wrapperStyle={{ fontSize: 11 }} /></PieChart></ResponsiveContainer></Card>
        <Card title="Évolution de l'épargne par poche">
          <ResponsiveContainer width="100%" height={260}><AreaChart data={rows}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f033" /><XAxis dataKey="label" {...axis} interval={3} /><YAxis {...axis} tickFormatter={kfmt} /><Tooltip contentStyle={tipStyle} formatter={money} />
            {d.pockets.map((k, i) => <Area key={k.id} type="monotone" dataKey={k.id} name={k.name} stackId="1" stroke={chartColors[i]} fill={chartColors[i] + '66'} />)}<Legend wrapperStyle={{ fontSize: 11 }} /></AreaChart></ResponsiveContainer></Card>
        <Card title="Comparaison des scénarios de crédit" action={<span className="text-xs text-slate-500">Plus prudent : <b>{best.id}</b></span>}>
          <ResponsiveContainer width="100%" height={260}><BarChart data={scen.map(s => ({ n: `Scénario ${s.id}`, mensualites: Math.round(s.cumulPayment), dti: Math.round(s.peakDti * 100) }))}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f033" /><XAxis dataKey="n" {...axis} /><YAxis yAxisId="l" {...axis} tickFormatter={kfmt} /><YAxis yAxisId="r" orientation="right" {...axis} unit=" %" /><Tooltip contentStyle={tipStyle} />
            <Bar yAxisId="l" dataKey="mensualites" name="Mensualités cumulées (DH)" fill="#2f5fb3" radius={[3, 3, 0, 0]} /><Bar yAxisId="r" dataKey="dti" name="Endettement max (%)" fill="#d98a0b" radius={[3, 3, 0, 0]} /><Legend /></BarChart></ResponsiveContainer></Card>
      </div>
      <p className="mt-6 text-xs text-slate-400">Les estimations ne sont pas des données comptables. Cliquez sur une étiquette Réel / Estimé / Prévisionnel pour la corriger. Aucune décision financière n'est prise à votre place.</p>
    </>
  );
}
