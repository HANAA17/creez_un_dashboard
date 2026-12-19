'use client';
import { useData, useStore } from '@/store/useStore';
import { Alert, Card, Field, Grid, NumInput, PageTitle, PctInput, Table } from '@/components/ui';
import type { ScenarioDeltas } from '@/lib/finance/types';

const LBL: Record<keyof ScenarioDeltas, [string, 'pct' | 'x']> = { raisePts: ['Augmentation salariale (points)', 'pct'], bonusFactor: ['Prime (facteur)', 'x'], rateShift: ['Rendement épargne (points)', 'pct'], expenseInflation: ['Inflation dépenses (points/an)', 'pct'], propertyPriceFactor: ['Prix immobilier (facteur)', 'x'], carPriceFactor: ['Prix voiture (facteur)', 'x'], loanRateShift: ['Taux des crédits (points)', 'pct'] };

export default function Hypotheses() {
  const d = useData(), up = useStore(s => s.update), pl = d.planner;
  return (<>
    <PageTitle title="Hypothèses financières centrales" sub="Un seul endroit pour les paramètres fiscaux et de projection. Toutes les pages les utilisent." />
    <Alert tone="warn"><b>À vérifier avant toute décision.</b> Les sources consultées se contredisent sur certains points (frais professionnels, retenue sur intérêts, réforme de l'IR annoncée pour 2027). Les valeurs par défaut sont prudentes mais ne remplacent ni la loi de finances en vigueur, ni l'avis de la DGI ou de votre banque.</Alert>
    <div className="mt-4 grid gap-4 lg:grid-cols-2">
      <Card title="Projection">
        <Grid cols={2}>
          <Field label="Début de projection"><input type="month" className="inp" value={pl.startMonth} onChange={e => e.target.value && up('Début projection', dd => { dd.planner.startMonth = e.target.value; })} /></Field>
          <Field label="Fin de projection"><input type="month" className="inp" value={pl.endMonth} onChange={e => e.target.value && up('Fin projection', dd => { dd.planner.endMonth = e.target.value; })} /></Field>
          <Field label="Rendement brut global des poches"><PctInput value={pl.globalSavingsRate} min={0} max={0.3} onChange={v => up('Rendement global', dd => { dd.planner.globalSavingsRate = v; })} /></Field>
          <Field label="Retenue sur intérêts" hint="30 % libératoire pour un particulier selon les sources consultées"><PctInput value={pl.interestTaxRate} min={0} max={0.6} onChange={v => up('Retenue intérêts', dd => { dd.planner.interestTaxRate = v; })} /></Field>
          <Field label="Part de l'excédent mensuel épargnée"><PctInput value={pl.surplusSharePct} min={0} max={1} onChange={v => up('Part excédent', dd => { dd.planner.surplusSharePct = v; })} /></Field>
          <Field label="Poche recevant l'excédent / absorbant les écarts"><select className="inp" value={pl.flexPocketId} onChange={e => up('Poche flexible', dd => { dd.planner.flexPocketId = e.target.value; dd.planner.surplusPocketId = e.target.value; })}>{d.pockets.filter(p => !p.locked).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
          <Field label="Plafond d'endettement"><PctInput value={pl.debtCeiling} min={0.05} max={0.7} onChange={v => up('Plafond endettement', dd => { dd.planner.debtCeiling = v; })} /></Field>
          <Field label="Coussin de trésorerie conservé"><NumInput value={pl.minCashBuffer} min={0} suffix="DH" onChange={v => up('Coussin', dd => { dd.planner.minCashBuffer = v; })} /></Field>
          <Field label="Réserve de sécurité souhaitée"><NumInput value={d.profile.safetyReserve} min={0} suffix="DH" onChange={v => up('Réserve souhaitée', dd => { dd.profile.safetyReserve = v; const r = dd.pockets.find(p => p.id === 'reserve'); if (r) r.targetAmount = v; })} /></Field>
        </Grid>
        <p className="mt-3 text-xs text-slate-500">L'excédent = net + prime − dépenses − crédits − épargne planifiée. Si négatif, il réduit la poche flexible (jamais la réserve).</p>
      </Card>
      <Card title="Écarts des scénarios">
        <Table head={['Paramètre', 'Prudent', 'Central', 'Optimiste']}>
          {(Object.keys(LBL) as (keyof ScenarioDeltas)[]).map(k => <tr key={k}><td className="td text-xs">{LBL[k][0]}</td>{(['prudent', 'central', 'optimiste'] as const).map(s => <td key={s} className="td w-28">{LBL[k][1] === 'pct' ? <PctInput value={pl.deltas[s][k]} min={-0.5} max={0.5} onChange={v => up(`Scénario ${s}`, dd => { dd.planner.deltas[s][k] = v; })} /> : <NumInput value={pl.deltas[s][k]} min={0} max={3} step={0.01} onChange={v => up(`Scénario ${s}`, dd => { dd.planner.deltas[s][k] = v; })} />}</td>)}</tr>)}</Table>
      </Card>
    </div>
    <div className="mt-4"><Card title="Barème de l'impôt sur le revenu par année">
      <div className="space-y-6">{d.taxYears.map((ty, yi) => <div key={ty.year}><div className="mb-1 flex items-center justify-between"><h4 className="font-semibold">{ty.year}</h4><span className="max-w-xl text-xs text-slate-500">{ty.note}</span></div>
        <Table head={['Tranche jusqu\'à (DH/an)', 'Taux', 'Somme à déduire']}>{ty.brackets.map((b, bi) => <tr key={bi}><td className="td w-48">{b.upTo === null ? <span className="text-slate-400">au-delà</span> : <NumInput value={b.upTo} min={0} onChange={v => up(`Barème ${ty.year}`, dd => { dd.taxYears[yi].brackets[bi].upTo = v; })} />}</td><td className="td w-32"><PctInput value={b.rate} min={0} max={0.6} onChange={v => up(`Barème ${ty.year}`, dd => { dd.taxYears[yi].brackets[bi].rate = v; })} /></td><td className="td w-40"><NumInput value={b.deduction} min={0} onChange={v => up(`Barème ${ty.year}`, dd => { dd.taxYears[yi].brackets[bi].deduction = v; })} /></td></tr>)}</Table>
        <Grid cols={4}><Field label="Frais pro (≤ seuil)"><PctInput value={ty.profExpenseRateLow} min={0} max={0.6} onChange={v => up(`Frais pro ${ty.year}`, dd => { dd.taxYears[yi].profExpenseRateLow = v; })} /></Field><Field label="Frais pro (> seuil)"><PctInput value={ty.profExpenseRateHigh} min={0} max={0.6} onChange={v => up(`Frais pro ${ty.year}`, dd => { dd.taxYears[yi].profExpenseRateHigh = v; })} /></Field><Field label="Seuil annuel"><NumInput value={ty.profExpenseThreshold} min={0} onChange={v => up(`Seuil frais pro ${ty.year}`, dd => { dd.taxYears[yi].profExpenseThreshold = v; })} /></Field><Field label="Plafond annuel"><NumInput value={ty.profExpenseCap} min={0} onChange={v => up(`Plafond frais pro ${ty.year}`, dd => { dd.taxYears[yi].profExpenseCap = v; })} /></Field></Grid></div>)}</div>
    </Card></div>
  </>);
}
