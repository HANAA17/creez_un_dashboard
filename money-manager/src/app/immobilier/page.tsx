'use client';
import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, Legend, Line, ComposedChart, ReferenceLine, Tooltip, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { useData, useProjection, useStore, newId } from '@/store/useStore';
import { Alert, Badge, Card, Field, Formulas, Grid, Kpi, MonthInput, NumInput, PageTitle, PctInput, StatusTag, Table } from '@/components/ui';
import { axis, kfmt, money, tipStyle } from '@/components/charts';
import { fmtMAD, fmtMonth, fmtMonthShort, fmtPct } from '@/lib/finance/format';
import { summarize } from '@/lib/finance/loan';

export default function Immobilier() {
  const d = useData(), p = useProjection(), up = useStore(s => s.update), pr = d.property, cr = p.mortgageCredit;
  const total = pr.payments.reduce((a, x) => a + x.amount, 0), need = total + pr.acquisitionFees;
  const [override, setOverride] = useState<number | null>(null);
  const principal = override ?? Math.round(p.mortgage);
  const rows = p.rows.map(r => ({ ...r, label: fmtMonthShort(r.month) }));
  const sums = pr.durations.map(y => pr.rateGrid.map(rate => summarize({ principal, annualRate: rate, months: y * 12, insuranceRate: cr.insuranceRate, feeRate: cr.feeRate, feeFixed: cr.feeFixed })));
  const cur = summarize({ principal, annualRate: cr.rate, months: cr.years * 12, insuranceRate: cr.insuranceRate, feeRate: cr.feeRate, feeFixed: cr.feeFixed });
  const setCr = (label: string, fn: (c: typeof pr.credit) => void) => up(label, dd => fn(dd.property.credit));
  const dueRows = pr.payments.map(x => { const r = p.rows.find(q => q.month === x.date); return { x, liquid: r?.liquid, alert: p.alerts.find(a => a.month === x.date) }; });
  return (<>
    <PageTitle title="Projet immobilier — Moubina" sub="Échéancier, projection de trésorerie jusqu'à la dernière échéance, apport disponible et crédit nécessaire." />
    {p.alerts.map((a, i) => <div className="mb-3" key={i}><Alert tone="neg"><b>{fmtMonth(a.month)}</b> — {a.msg} Pistes : décaler l'échéance, augmenter l'épargne, ou prévoir un financement relais (à valider avec la banque).</Alert></div>)}
    <Grid cols={4}>
      <Kpi label="Prix total" value={fmtMAD(total)} tag={<StatusTag k="property.payments" />} sub={`+ frais prévus ${fmtMAD(pr.acquisitionFees)} = ${fmtMAD(need)}`} />
      <Kpi label="Apport disponible à la dernière échéance" value={fmtMAD(p.apport)} tone="pos" sub={`après coussin ${fmtMAD(d.planner.minCashBuffer)} • réserve ${fmtMAD(d.profile.safetyReserve)} préservée`} />
      <Kpi label="Crédit immobilier nécessaire" value={fmtMAD(p.mortgage)} tone={p.mortgage > 0 ? 'warn' : 'pos'} sub={`${fmtPct(p.mortgage / need, 0)} du besoin total`} />
      <Kpi label="Mensualité estimée" value={fmtMAD(p.mortgagePayment)} sub={`${fmtPct(cr.rate)} • ${cr.years} ans • assurance incluse`} />
    </Grid>
    <div className="mt-4 grid gap-4 lg:grid-cols-2">
      <Card title="Échéancier de paiement">
        <Table head={['Échéance', 'Mois', 'Montant (DH)', 'Nature', 'Épargne dispo. ce mois', '']}>
          {pr.payments.map((x, i) => <tr key={x.id}>
            <td className="td"><input className="inp !py-1" value={x.label} onChange={e => up('Échéance', dd => { dd.property.payments[i].label = e.target.value; })} /></td>
            <td className="td w-40"><MonthInput value={x.date} onChange={v => up('Date échéance', dd => { dd.property.payments[i].date = v; })} /></td>
            <td className="td w-40"><NumInput value={x.amount} min={0} onChange={v => up('Montant échéance', dd => { dd.property.payments[i].amount = v; })} /></td>
            <td className="td"><select className="inp !py-1" value={x.status} onChange={e => up('Nature échéance', dd => { dd.property.payments[i].status = e.target.value as typeof x.status; })}><option value="reel">Payé / réel</option><option value="estime">Estimé</option><option value="previsionnel">Prévisionnel</option></select></td>
            <td className="td num">{dueRows[i].liquid !== undefined ? <span className={dueRows[i].alert ? 'text-neg' : 'text-pos'}>{fmtMAD(dueRows[i].liquid!)}</span> : '—'}</td>
            <td className="td"><button aria-label="Supprimer" disabled={pr.payments.length <= 1} onClick={() => up('Suppression échéance', dd => { dd.property.payments.splice(i, 1); })}><Trash2 size={14} className="text-neg" /></button></td></tr>)}
        </Table>
        <p className="mt-2 text-xs text-slate-500">« Payé / réel » sur une échéance du mois de départ ({fmtMonth(d.planner.startMonth)}) signifie qu'elle est <b>déjà déduite</b> des soldes que vous avez saisis : elle ne sera pas retirée une seconde fois. Laissez « Prévisionnel » si elle reste à payer.</p>
        <button className="btn-ghost mt-3" onClick={() => up('Ajout échéance', dd => { dd.property.payments.push({ id: newId(), label: 'Nouvelle échéance', date: dd.planner.endMonth, amount: 0, status: 'previsionnel' }); })}><Plus size={14} />Ajouter une échéance</button>
        <div className="mt-4 grid grid-cols-2 gap-2"><Field label="Frais d'acquisition provisionnels" tag={<StatusTag k="property.fees" />}><NumInput value={pr.acquisitionFees} min={0} suffix="DH" onChange={v => up('Frais acquisition', dd => { dd.property.acquisitionFees = v; })} /></Field>
          <Field label="Mois de paiement des frais"><MonthInput value={pr.feesMonth} onChange={v => up('Mois frais', dd => { dd.property.feesMonth = v; })} /></Field>
          <Field label="Mise en place du crédit (= dernière échéance)" hint="Le crédit finance le solde que l'apport ne couvre pas"><MonthInput value={pr.drawdownMonth} onChange={v => up('Mois crédit', dd => { dd.property.drawdownMonth = v; })} /></Field>
          <Field label="Coussin de trésorerie conservé"><NumInput value={d.planner.minCashBuffer} min={0} suffix="DH" onChange={v => up('Coussin', dd => { dd.planner.minCashBuffer = v; })} /></Field></div>
      </Card>
      <Card title="Hypothèses du crédit immobilier (Attijariwafa Bank — à confirmer)">
        <Grid cols={2}>
          <Field label="Taux annuel" tag={<StatusTag k="credit.rates" />}><PctInput value={pr.credit.rate} min={0} max={0.2} onChange={v => setCr('Taux immo', c => { c.rate = v; })} /></Field>
          <Field label="Durée (ans, max 10 souhaité)"><NumInput value={pr.credit.years} min={1} max={30} onChange={v => setCr('Durée immo', c => { c.years = Math.round(v); })} /></Field>
          <Field label="Assurance emprunteur (annuel / capital)"><PctInput value={pr.credit.insuranceRate} min={0} max={0.05} onChange={v => setCr('Assurance immo', c => { c.insuranceRate = v; })} /></Field>
          <Field label="Frais de dossier (% du capital)"><PctInput value={pr.credit.feeRate} min={0} max={0.05} onChange={v => setCr('Frais dossier', c => { c.feeRate = v; })} /></Field>
          <Field label="Frais fixes (DH)"><NumInput value={pr.credit.feeFixed} min={0} onChange={v => setCr('Frais fixes', c => { c.feeFixed = v; })} /></Field>
        </Grid>
        {cr.years > 10 && <div className="mt-3"><Alert tone="warn">La durée dépasse les 10 ans souhaités.</Alert></div>}
        <div className="mt-4 rounded-xl bg-slate-50 p-3 text-sm dark:bg-white/5"><div className="font-semibold">Estimation sur {fmtMAD(p.mortgage)} ({cr.years} ans)</div>
          <div className="mt-1 grid grid-cols-2 gap-1 text-xs"><span>Mensualité hors assurance</span><b className="num text-right">{fmtMAD(p.mortgage ? cur.payment : 0)}</b><span>Frais de dossier</span><b className="num text-right">{fmtMAD(p.mortgageFees)}</b><span>Coût total (intérêts + assurance + frais)</span><b className="num text-right">{fmtMAD(p.mortgageCost)}</b></div></div>
        <Formulas lines={['Besoin à la mise en place = échéance finale + frais d\'acquisition', 'Apport = Σ poches libres (hors réserve de sécurité) − coussin de trésorerie', 'Crédit = (besoin − apport + frais fixes) / (1 − % frais de dossier)', 'Mensualité = C·r / (1 − (1+r)^−n), r = taux / 12 ; assurance = capital × taux d\'assurance / 12', 'Les montants projetés tiennent compte du scénario actif et des intérêts nets.']} />
      </Card>
    </div>
    <div className="mt-4"><Card title="Projection mensuelle de trésorerie jusqu'à la dernière échéance">
      <ResponsiveContainer width="100%" height={280}><ComposedChart data={rows}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f033" /><XAxis dataKey="label" {...axis} interval={2} /><YAxis {...axis} tickFormatter={kfmt} /><Tooltip contentStyle={tipStyle} formatter={money} />
        <Area dataKey="liquid" name="Épargne disponible" stroke="#2f5fb3" fill="#2f5fb333" />{pr.payments.map(x => <ReferenceLine key={x.id} x={fmtMonthShort(x.date)} stroke="#dc3a3a" strokeDasharray="4 2" label={{ value: fmtMAD(x.amount), fontSize: 10, fill: '#dc3a3a' }} />)}<Line dataKey="reserve" name="Réserve de sécurité" stroke="#64748b" dot={false} /><Legend /></ComposedChart></ResponsiveContainer>
      <div className="mt-3 max-h-80 overflow-auto"><Table head={['Mois', 'Net', 'Prime', 'Dépenses', 'Versements', 'Crédits', 'Épargne dispo.', 'Événements']}>
        {p.rows.map(r => <tr key={r.month}><td className="td">{fmtMonth(r.month)}</td><td className="td num">{fmtMAD(r.net)}</td><td className="td num">{r.bonus ? fmtMAD(r.bonus) : '—'}</td><td className="td num">{fmtMAD(r.expenses)}</td><td className="td num">{fmtMAD(r.contributions + r.flexAdjust)}</td><td className="td num">{r.debtService ? fmtMAD(r.debtService) : '—'}</td><td className="td num font-medium">{fmtMAD(r.liquid)}</td><td className="td text-xs">{r.events.join(' • ')}</td></tr>)}</Table></div>
      <div className="mt-2 flex gap-2 text-xs text-slate-500"><Badge s="previsionnel" /> Toutes ces lignes sont des projections issues de vos hypothèses.</div>
    </Card></div>
    <div className="mt-4"><Card title="Simulation de mensualités : taux × durée" action={<div className="flex items-center gap-2 text-xs">Capital simulé <div className="w-36"><NumInput value={principal} min={0} suffix="DH" onChange={v => setOverride(v)} /></div>{override !== null && <button className="btn-ghost !py-1" onClick={() => setOverride(null)}>Recalculer</button>}</div>}>
      <Table head={['Durée', ...pr.rateGrid.map(r => fmtPct(r, 1))]}>
        {pr.durations.map((y, i) => <tr key={y}><td className="td font-semibold">{y} ans</td>{sums[i].map((s, j) => <td key={j} className="td num"><div className="font-medium">{fmtMAD(s.totalMonthly)}<span className="text-[10px] text-slate-400"> /mois</span></div><div className="text-[11px] text-slate-500">coût total {fmtMAD(s.totalCost)}</div><div className="text-[11px] text-slate-400">TEG ≈ {fmtPct(s.teg, 2)}</div></td>)}</tr>)}</Table>
      <Formulas lines={['Mensualité affichée = mensualité d\'amortissement + assurance mensuelle', 'Coût total = intérêts + assurance + frais de dossier', 'TEG ≈ taux actuariel annuel reliant le capital net perçu aux mensualités (indicatif, non contractuel)']} />
    </Card></div>
  </>);
}
