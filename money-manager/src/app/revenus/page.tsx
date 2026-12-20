'use client';
import { useMemo, useState } from 'react';
import { useData, useStore, newId } from '@/store/useStore';
import { Alert, Badge, Card, Field, Formulas, Grid, MonthInput, NumInput, PageTitle, PctInput, StatusTag, Table } from '@/components/ui';
import { fmtMAD, fmtMonth, fmtPct } from '@/lib/finance/format';
import { bonusNet, calibrationOffset, netAt, netFromGross, taxYearFor } from '@/lib/finance/tax';
import { monthRange, yearOf } from '@/lib/finance/dates';
import { Plus, Trash2 } from 'lucide-react';

export default function Revenus() {
  const d = useData(), up = useStore(s => s.update), s = d.salary;
  const ty = taxYearFor(d.taxYears, yearOf(d.planner.startMonth));
  const now = netFromGross(s.grossMonthly, s, ty), offset = calibrationOffset(s, ty);
  const gapNet = s.declaredNetMonthly - now.netComputed;
  const set = (label: string, fn: (x: typeof s) => void) => up(label, dd => fn(dd.salary));
  const sims = [0.03, 0.05, 0.07, 0.1].map(r => { const g = s.grossMonthly * (1 + r), p = netFromGross(g, s, taxYearFor(d.taxYears, yearOf(s.raiseMonth))); const net = p.netComputed + offset; return { r, g, p, net, dNet: net - (now.netComputed + offset), dGross: g - s.grossMonthly }; });
  const months = useMemo(() => monthRange(d.planner.startMonth, d.planner.endMonth), [d.planner.startMonth, d.planner.endMonth]);
  const hist = months.map(m => ({ m, net: netAt(s, d.taxYears, m).net, bonus: Number(m.slice(5)) === s.bonusMonth && m !== d.planner.startMonth ? bonusNet(s, d.taxYears, m) : 0, extra: d.extraIncomes.filter(x => x.month === m).reduce((a, x) => a + x.amount, 0), real: d.incomeActuals[m] }));
  const years = [...new Set(hist.map(h => h.m.slice(0, 4)))].map(y => { const h = hist.filter(x => x.m.startsWith(y)); return { y, proj: h.reduce((a, x) => a + x.net + x.bonus + x.extra, 0), real: h.reduce((a, x) => a + (x.real ?? 0), 0), n: h.length }; });
  const [ex, setEx] = useState({ month: d.planner.startMonth, label: '', amount: 0 });
  const eff = (p: typeof now) => p.gross ? (p.incomeTax / p.gross) : 0;
  return (<>
    <PageTitle title="Salaire & revenus" sub="Calcul du net à partir du brut selon les retenues salariales (CNSS, AMO, CIMR) et l'impôt sur le revenu. Les cotisations patronales sont affichées à part." />
    <Alert tone="warn">Le barème et les frais professionnels sont des <b>hypothèses à vérifier</b> (voir page Hypothèses). Le net calculé est une estimation : il est calé sur votre net déclaré tant que l'option de calage est active.</Alert>
    <div className="mt-4 grid gap-4 lg:grid-cols-2">
      <Card title="Hypothèses de rémunération">
        <Grid cols={2}>
          <Field label="Salaire brut mensuel (DH)" tag={<StatusTag k="salary.grossMonthly" />}><NumInput value={s.grossMonthly} min={0} onChange={v => set('Salaire brut', x => { x.grossMonthly = v; })} /></Field>
          <Field label="Net mensuel déclaré (DH)" tag={<StatusTag k="salary.declaredNetMonthly" />}><NumInput value={s.declaredNetMonthly} min={0} onChange={v => set('Net déclaré', x => { x.declaredNetMonthly = v; })} /></Field>
          <Field label="Augmentation prévue" tag={<StatusTag k="salary.raiseRate" />}><PctInput value={s.raiseRate} min={0} max={1} onChange={v => set('Augmentation', x => { x.raiseRate = v; })} /></Field>
          <Field label="Mois d'effet de l'augmentation"><MonthInput value={s.raiseMonth} onChange={v => set('Mois augmentation', x => { x.raiseMonth = v; })} /></Field>
          <Field label="Prime annuelle (DH)" tag={<StatusTag k="salary.annualBonus" />} hint="Décembre 2025 : ≈ 42 500 DH nets perçus (75 798 DH bruts)"><NumInput value={s.annualBonus} min={0} onChange={v => set('Prime', x => { x.annualBonus = v; })} /></Field>
          <Field label="Mois de versement de la prime (1-12)"><NumInput value={s.bonusMonth} min={1} max={12} onChange={v => set('Mois prime', x => { x.bonusMonth = Math.round(v); })} /></Field>
          <Field label="Cotisation CNSS salariale"><PctInput value={s.cnssRate} min={0} max={0.2} onChange={v => set('CNSS', x => { x.cnssRate = v; })} /></Field>
          <Field label="Plafond mensuel base CNSS (DH)"><NumInput value={s.cnssCeiling} min={0} onChange={v => set('Plafond CNSS', x => { x.cnssCeiling = v; })} /></Field>
          <Field label="Cotisation AMO salariale"><PctInput value={s.amoRate} min={0} max={0.2} onChange={v => set('AMO', x => { x.amoRate = v; })} /></Field>
          <Field label="CIMR salariale (retenue)" hint="10 % retenus sur vos bulletins 2026"><PctInput value={s.cimrEmployeeRate} min={0} max={0.2} onChange={v => set('CIMR salariale', x => { x.cimrEmployeeRate = v; })} /></Field>
          <Field label="CIMR patronale (hors net)" hint="13 % sur vos bulletins ; coût employeur"><PctInput value={s.cimrEmployerRate} min={0} max={0.3} onChange={v => set('CIMR patronale', x => { x.cimrEmployerRate = v; })} /></Field>
          <Field label="Indemnité gasoil en espèces (DH/mois)" tag={<StatusTag k="salary.cashAllowance" />} hint="Hors bulletin : comptée en trésorerie, pas dans le taux d'endettement"><NumInput value={s.monthlyCashAllowance} min={0} onChange={v => set('Indemnité espèces', x => { x.monthlyCashAllowance = v; })} /></Field>
          <Field label="Mutuelle salariale (déductible)"><PctInput value={s.mutualEmployeeRate} min={0} max={0.1} onChange={v => set('Mutuelle salariale', x => { x.mutualEmployeeRate = v; })} /></Field>
          <Field label="Mutuelle patronale (hors net)"><PctInput value={s.mutualEmployerRate} min={0} max={0.2} onChange={v => set('Mutuelle patronale', x => { x.mutualEmployerRate = v; })} /></Field>
          <Field label="Personnes à charge (0-6)"><NumInput value={s.dependents} min={0} max={6} onChange={v => set('Personnes à charge', x => { x.dependents = Math.round(v); })} /></Field>
        </Grid>
        <div className="mt-3 flex flex-wrap gap-4 text-sm"><label className="flex items-center gap-2"><input type="checkbox" checked={s.bonusIsNet} onChange={e => set('Prime nette/brute', x => { x.bonusIsNet = e.target.checked; })} />La prime saisie est un montant net</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={s.calibrateOnDeclaredNet} onChange={e => set('Calage net', x => { x.calibrateOnDeclaredNet = e.target.checked; })} />Caler le calcul sur le net déclaré</label></div>
      </Card>
      <Card title={`Du brut au net — ${ty.year}`}>
        <Table head={['Ligne', 'Mensuel', 'Nature']}>
          {[['Salaire brut', now.gross, ''], ['− CNSS (salariale)', -now.cnss, 'retenue'], ['− AMO (salariale)', -now.amo, 'retenue'], ['− CIMR (salariale)', -now.cimrEmployee, 'retenue'], ['− Mutuelle (salariale)', -now.mutualEmployee, 'retenue'], ['− Impôt sur le revenu', -now.incomeTax, 'retenue']].map(([l, v, n]) => <tr key={String(l)}><td className="td">{l}</td><td className="td num text-right">{fmtMAD(Number(v), true)}</td><td className="td text-xs text-slate-400">{n}</td></tr>)}
          <tr className="font-semibold"><td className="td">= Net calculé</td><td className="td num text-right">{fmtMAD(now.netComputed, true)}</td><td className="td"><Badge s="estime" /></td></tr>
          <tr><td className="td">Écart avec le net déclaré</td><td className={`td num text-right ${Math.abs(gapNet) > 500 ? 'text-warn' : ''}`}>{fmtMAD(gapNet, true)}</td><td className="td text-xs text-slate-400">{s.calibrateOnDeclaredNet ? 'ajouté au net' : 'ignoré'}</td></tr>
          <tr className="font-semibold"><td className="td">= Net retenu</td><td className="td num text-right">{fmtMAD(now.netComputed + offset, true)}</td><td className="td"><Badge s={s.calibrateOnDeclaredNet ? 'reel' : 'estime'} /></td></tr>
          <tr className="text-slate-500"><td className="td">CIMR + mutuelle patronales</td><td className="td num text-right">{fmtMAD(now.cimrEmployer + now.mutualEmployer, true)}</td><td className="td text-xs">patronales (hors net)</td></tr>
        </Table>
        <p className="mt-2 text-xs text-slate-500">Frais professionnels déduits : {fmtMAD(now.profExpenses, true)} • net imposable : {fmtMAD(now.netTaxable, true)} • taux effectif d'IR : {fmtPct(eff(now))}</p>
        <Formulas lines={[`CNSS = min(brut ; ${s.cnssCeiling}) × ${fmtPct(s.cnssRate, 2)} ; AMO = brut × ${fmtPct(s.amoRate, 2)}`, `Frais pro = min(brut × taux ; plafond annuel/12) — taux ${fmtPct(ty.profExpenseRateLow, 0)} si brut annuel ≤ ${ty.profExpenseThreshold}, sinon ${fmtPct(ty.profExpenseRateHigh, 0)}, plafond ${ty.profExpenseCap}`, 'Net imposable = brut − frais pro − CNSS − AMO − CIMR salariale', 'IR annuel = net imposable annuel × taux de tranche − somme à déduire ; IR mensuel = IR annuel / 12 − charges de famille', 'Net = brut − CNSS − AMO − CIMR − IR (+ écart de calage constant si activé)']} />
      </Card>
    </div>
    <div className="mt-4"><Card title="Simulation d'augmentation — avant / après">
      <Table head={['Augmentation', 'Brut', 'Net mensuel', 'Gain net / mois', 'Gain net / an', 'IR mensuel', 'Part du gain brut absorbée']}>
        <tr><td className="td">Actuel</td><td className="td num">{fmtMAD(s.grossMonthly)}</td><td className="td num">{fmtMAD(now.netComputed + offset)}</td><td className="td">—</td><td className="td">—</td><td className="td num">{fmtMAD(now.incomeTax)}</td><td className="td">—</td></tr>
        {sims.map(x => <tr key={x.r} className={Math.abs(x.r - s.raiseRate) < 1e-9 ? 'bg-emerald-50 dark:bg-emerald-500/10' : ''}><td className="td font-medium">+{fmtPct(x.r, 0)}</td><td className="td num">{fmtMAD(x.g)}</td><td className="td num">{fmtMAD(x.net)}</td><td className="td num text-pos">+{fmtMAD(x.dNet)}</td><td className="td num text-pos">+{fmtMAD(x.dNet * 12)}</td><td className="td num">{fmtMAD(x.p.incomeTax)}</td><td className="td num">{fmtPct(1 - x.dNet / x.dGross, 0)}</td></tr>)}
      </Table>
      <p className="mt-2 text-xs text-slate-500">La dernière colonne montre l'effet de la fiscalité et des cotisations : la part de chaque dirham brut supplémentaire qui n'arrive pas dans votre net.</p>
    </Card></div>
    <div className="mt-4 grid gap-4 lg:grid-cols-2">
      <Card title="Revenus exceptionnels et indemnités" action={<span className="text-xs text-slate-400">ajoutés à la trésorerie</span>}>
        <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4"><MonthInput value={ex.month} onChange={v => setEx({ ...ex, month: v })} /><input className="inp" placeholder="Libellé" value={ex.label} onChange={e => setEx({ ...ex, label: e.target.value })} /><NumInput value={ex.amount} onChange={v => setEx({ ...ex, amount: v })} suffix="DH" />
          <button className="btn" disabled={!ex.label || !ex.amount} onClick={() => { up('Ajout revenu exceptionnel', dd => { dd.extraIncomes.push({ id: newId(), month: ex.month, label: ex.label, amount: ex.amount, status: 'previsionnel' }); }); setEx({ ...ex, label: '', amount: 0 }); }}><Plus size={14} />Ajouter</button></div>
        <Table head={['Mois', 'Libellé', 'Montant', '']}>{d.extraIncomes.length === 0 && <tr><td className="td text-slate-400" colSpan={4}>Aucun revenu exceptionnel.</td></tr>}
          {d.extraIncomes.map(x => <tr key={x.id}><td className="td">{fmtMonth(x.month)}</td><td className="td">{x.label}</td><td className="td num">{fmtMAD(x.amount)}</td><td className="td"><button aria-label="Supprimer" onClick={() => up('Suppression revenu', dd => { dd.extraIncomes = dd.extraIncomes.filter(y => y.id !== x.id); })}><Trash2 size={14} className="text-neg" /></button></td></tr>)}</Table>
      </Card>
      <Card title="Totaux annuels (prévision vs réel saisi)">
        <Table head={['Année', 'Mois', 'Revenus prévus (net + prime)', 'Revenus réels saisis']}>{years.map(y => <tr key={y.y}><td className="td font-medium">{y.y}</td><td className="td">{y.n}</td><td className="td num">{fmtMAD(y.proj)}</td><td className="td num">{y.real ? fmtMAD(y.real) : '—'}</td></tr>)}</Table>
      </Card>
    </div>
    <div className="mt-4"><Card title="Historique mensuel des revenus" action={<span className="text-xs text-slate-500">Saisissez le net réellement perçu pour distinguer réel et prévu</span>}>
      <div className="max-h-96 overflow-auto"><Table head={['Mois', 'Net prévu', 'Prime prévue', 'Exceptionnel', 'Net réel perçu', 'Écart']}>
        {hist.map(h => <tr key={h.m}><td className="td">{fmtMonth(h.m)}</td><td className="td num">{fmtMAD(h.net)}</td><td className="td num">{h.bonus ? fmtMAD(h.bonus) : '—'}</td><td className="td num">{h.extra ? fmtMAD(h.extra) : '—'}</td>
          <td className="td w-40"><NumInput value={h.real ?? 0} onChange={v => up('Net réel perçu', dd => { if (v > 0) dd.incomeActuals[h.m] = v; else delete dd.incomeActuals[h.m]; })} suffix="DH" /></td><td className={`td num ${h.real ? (h.real - h.net >= 0 ? 'text-pos' : 'text-neg') : ''}`}>{h.real ? fmtMAD(h.real - h.net) : '—'}</td></tr>)}
      </Table></div>
    </Card></div>
  </>);
}
