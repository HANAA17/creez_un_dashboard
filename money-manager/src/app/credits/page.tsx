'use client';
import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Legend, Tooltip, XAxis, YAxis, ResponsiveContainer, ReferenceLine } from 'recharts';
import { useData, useStore, newId } from '@/store/useStore';
import { Alert, Card, Field, Formulas, Grid, Kpi, MonthInput, NumInput, PageTitle, PctInput, Table } from '@/components/ui';
import { axis, kfmt, money, tipStyle } from '@/components/charts';
import { fmtMAD, fmtMonth, fmtPct } from '@/lib/finance/format';
import { debtScenarios, pickPrudent } from '@/lib/finance/scenarios';
import { monthlyInsurance, monthlyPayment, remainingBalance, summarize } from '@/lib/finance/loan';
import { addMonths, diffMonths } from '@/lib/finance/dates';

export default function Credits() {
  const d = useData(), up = useStore(s => s.update), ceil = d.planner.debtCeiling;
  const list = useMemo(() => debtScenarios(d), [d]);
  const best = pickPrudent(list);
  const [sel, setSel] = useState<'A' | 'B' | 'C' | 'D'>('A');
  const cur = list.find(s => s.id === sel)!;
  const [month, setMonth] = useState(addMonths(d.property.drawdownMonth, 1));
  const row = cur.proj.rows.find(r => r.month === month) ?? cur.proj.rows.at(-1)!;
  const mc = cur.proj.mortgageCredit, carCr = d.car.credit;
  const mortSum = summarize({ principal: cur.mortgage, annualRate: mc.rate, months: mc.years * 12, insuranceRate: mc.insuranceRate, feeRate: mc.feeRate, feeFixed: mc.feeFixed });
  const carSum = summarize({ principal: cur.carLoan, annualRate: carCr.rate, months: carCr.years * 12, insuranceRate: carCr.insuranceRate, feeRate: carCr.feeRate, feeFixed: carCr.feeFixed });
  const others = d.otherLoans.map(l => { const k = Math.max(0, diffMonths(l.start, month)); return { l, pay: monthlyPayment(l.principal, l.rate, l.years * 12) + monthlyInsurance(l.principal, l.insuranceRate), crd: remainingBalance(l.principal, l.rate, l.years * 12, k), sum: summarize({ principal: l.principal, annualRate: l.rate, months: l.years * 12, insuranceRate: l.insuranceRate }) }; });
  const net = row.net, debt = row.debtService, free = net - debt;
  const [nl, setNl] = useState({ label: '', principal: 0, rate: 0.07, years: 5, start: d.planner.startMonth });
  return (<>
    <PageTitle title="Crédits & endettement" sub="Consolidation du crédit auto, du crédit immobilier et des autres crédits. Quatre scénarios comparés ; la décision reste la vôtre." />
    <Card title="Recommandation prudente" className="mb-4">
      <p className="text-sm">Scénario <b>{best.id}</b> — {list.find(s => s.id === best.id)!.title}.</p><p className="mt-1 text-xs text-slate-500">{best.reason}</p>
      <Formulas title="Comment le scénario le plus prudent est-il choisi ?" lines={[`Un scénario est « réalisable » s'il n'y a aucune insuffisance d'épargne (échéances couvertes, coussin ${fmtMAD(d.planner.minCashBuffer)} conservé).`, `Il est « conforme » si l'endettement (mensualités / net) reste ≤ ${fmtPct(ceil, 0)} à la demande de crédit et ensuite.`, 'Parmi les scénarios réalisables et conformes : coût total le plus bas (intérêts + assurance + frais + pénalités). Cela évite de bloquer inutilement de la trésorerie.', 'Sinon : endettement maximal le plus faible. Rien n\'est exécuté automatiquement.']} />
    </Card>
    <Card title="Comparaison des scénarios">
      <Table head={['Scénario', 'Crédit auto', 'Crédit immobilier', 'Mensualités cumulées (max)', 'Endettement à la demande', 'Endettement max', 'Épargne min.', 'Coût total (intérêts + frais)', 'Capital restant dû en fin', 'Statut']}>
        {list.map(s => <tr key={s.id} className={s.id === best.id ? 'bg-emerald-50 dark:bg-emerald-500/10' : ''}><td className="td"><button className="text-left font-semibold underline-offset-2 hover:underline" onClick={() => setSel(s.id)}>{s.id} — {s.title}</button><div className="max-w-xs text-[11px] text-slate-500">{s.description}</div></td>
          <td className="td num">{fmtMAD(s.carLoan)}</td><td className="td num">{fmtMAD(s.mortgage)}</td><td className="td num">{fmtMAD(s.cumulPayment)}</td><td className={`td num ${s.dtiAtRequest > ceil ? 'text-neg' : 'text-pos'}`}>{fmtPct(s.dtiAtRequest, 1)}</td><td className={`td num ${s.peakDti > ceil ? 'text-neg' : 'text-pos'}`}>{fmtPct(s.peakDti, 1)}</td><td className="td num">{fmtMAD(s.minLiquid)}</td><td className="td num">{fmtMAD(s.totalInterestAndFees)}</td><td className="td num">{fmtMAD(s.remainingDebt)}</td>
          <td className="td text-xs">{!s.feasible ? <span className="text-neg">Épargne insuffisante</span> : s.withinCeiling ? <span className="text-pos">Conforme</span> : <span className="text-warn">&gt; plafond {fmtPct(ceil, 0)}</span>}{s.id === best.id && <b className="ml-1">★ prudent</b>}</td></tr>)}</Table>
      <div className="mt-4"><ResponsiveContainer width="100%" height={240}><BarChart data={list.map(s => ({ n: `Scénario ${s.id}`, 'Endettement à la demande': Math.round(s.dtiAtRequest * 1000) / 10, 'Endettement max': Math.round(s.peakDti * 1000) / 10 }))}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f033" /><XAxis dataKey="n" {...axis} /><YAxis {...axis} unit=" %" /><Tooltip contentStyle={tipStyle} /><Legend /><ReferenceLine y={ceil * 100} stroke="#dc3a3a" strokeDasharray="4 2" label={{ value: `plafond ${ceil * 100} %`, fontSize: 10, fill: '#dc3a3a' }} /><Bar dataKey="Endettement à la demande" fill="#2f5fb3" /><Bar dataKey="Endettement max" fill="#d98a0b" /></BarChart></ResponsiveContainer></div>
    </Card>
    <div className="mt-4 mb-2 flex flex-wrap items-center gap-3"><h2 className="text-lg font-semibold">Situation consolidée — scénario {sel}</h2>
      <div className="flex gap-1">{(['A', 'B', 'C', 'D'] as const).map(i => <button key={i} className={sel === i ? 'btn !py-1' : 'btn-ghost !py-1'} onClick={() => setSel(i)}>{i}</button>)}</div><div className="w-40"><MonthInput value={month} onChange={setMonth} /></div></div>
    <Grid cols={4}>
      <Kpi label="Mensualités cumulées" value={fmtMAD(debt)} sub={`en ${fmtMonth(row.month)}`} /><Kpi label="Taux d'endettement" value={fmtPct(row.dti, 1)} tone={row.dti > ceil ? 'neg' : 'pos'} sub={`plafond ${fmtPct(ceil, 0)} du net (${fmtMAD(net)})`} />
      <Kpi label="Revenu disponible après crédits" value={fmtMAD(free)} sub="net mensuel − mensualités" /><Kpi label="Capacité d'emprunt supplémentaire" value={fmtMAD(cur.extraBorrowing)} sub="sur 10 ans, au plafond d'endettement" tone={cur.extraBorrowing > 0 ? 'pos' : 'neg'} />
    </Grid>
    <div className="mt-4"><Card title="Détail des crédits">
      <Table head={['Crédit', 'Capital', 'Taux', 'Durée', 'Mensualité (+ assurance)', 'Capital restant dû à la date', 'Intérêts totaux', 'Coût total']}>
        <tr><td className="td">Crédit automobile</td><td className="td num">{fmtMAD(cur.carLoan)}</td><td className="td num">{fmtPct(carCr.rate + d.planner.deltas[d.planner.scenario].loanRateShift)}</td><td className="td">{carCr.years} ans</td><td className="td num">{fmtMAD(cur.carPayment)}</td><td className="td num">{fmtMAD(row.carBalance)}</td><td className="td num">{fmtMAD(carSum.totalInterest)}</td><td className="td num">{fmtMAD(carSum.totalCost)}</td></tr>
        <tr><td className="td">Crédit immobilier</td><td className="td num">{fmtMAD(cur.mortgage)}</td><td className="td num">{fmtPct(mc.rate)}</td><td className="td">{mc.years} ans</td><td className="td num">{fmtMAD(cur.mortgagePayment)}</td><td className="td num">{fmtMAD(row.mortgageBalance)}</td><td className="td num">{fmtMAD(mortSum.totalInterest)}</td><td className="td num">{fmtMAD(mortSum.totalCost)}</td></tr>
        {others.map(o => <tr key={o.l.id}><td className="td">{o.l.label}</td><td className="td num">{fmtMAD(o.l.principal)}</td><td className="td num">{fmtPct(o.l.rate)}</td><td className="td">{o.l.years} ans</td><td className="td num">{fmtMAD(o.pay)}</td><td className="td num">{fmtMAD(o.crd)}</td><td className="td num">{fmtMAD(o.sum.totalInterest)}</td><td className="td num">{fmtMAD(o.sum.totalCost)}</td></tr>)}
      </Table>
      <Formulas lines={['Endettement = Σ mensualités (auto + immo + autres) / net mensuel', 'Revenu disponible = net − Σ mensualités', "Capacité supplémentaire = capital empruntable sur 10 ans avec (plafond × net − mensualités existantes)", "Le plafond d'endettement (hypothèse) est modifiable dans Hypothèses ; les banques regardent souvent 40 % du revenu net, à confirmer avec Attijariwafa Bank."]} />
    </Card></div>
    <div className="mt-4"><Card title="Autres crédits éventuels">
      <div className="grid grid-cols-2 items-end gap-2 sm:grid-cols-6"><Field label="Libellé"><input className="inp" value={nl.label} onChange={e => setNl({ ...nl, label: e.target.value })} /></Field><Field label="Capital"><NumInput value={nl.principal} min={0} onChange={v => setNl({ ...nl, principal: v })} /></Field><Field label="Taux"><PctInput value={nl.rate} min={0} max={0.3} onChange={v => setNl({ ...nl, rate: v })} /></Field><Field label="Durée (ans)"><NumInput value={nl.years} min={1} max={30} onChange={v => setNl({ ...nl, years: Math.round(v) })} /></Field><Field label="Début"><MonthInput value={nl.start} onChange={v => setNl({ ...nl, start: v })} /></Field>
        <button className="btn justify-center" disabled={!nl.label || !nl.principal} onClick={() => { up('Ajout crédit', dd => { dd.otherLoans.push({ id: newId(), label: nl.label, principal: nl.principal, rate: nl.rate, years: nl.years, start: nl.start, insuranceRate: 0 }); }); setNl({ ...nl, label: '', principal: 0 }); }}><Plus size={14} />Ajouter</button></div>
      {d.otherLoans.map(l => <div key={l.id} className="mt-2 flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-white/10"><span>{l.label} — {fmtMAD(l.principal)} à {fmtPct(l.rate)} sur {l.years} ans dès {fmtMonth(l.start)}</span><button aria-label="Supprimer" onClick={() => up('Suppression crédit', dd => { dd.otherLoans = dd.otherLoans.filter(x => x.id !== l.id); })}><Trash2 size={14} className="text-neg" /></button></div>)}
    </Card></div>
    {cur.proj.alerts.length > 0 && <div className="mt-4"><Alert tone="neg">{cur.proj.alerts.map(a => `${fmtMonth(a.month)} : ${a.msg}`).join(' ')}</Alert></div>}
  </>);
}
