'use client';
import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useData, useProjection, useStore, newId } from '@/store/useStore';
import { Alert, Badge, Card, Field, Formulas, Grid, Kpi, MonthInput, NumInput, PageTitle, PctInput, Progress, StatusTag, Table } from '@/components/ui';
import { fmtDate, fmtMAD, fmtMonth, fmtPct } from '@/lib/finance/format';
import { CAPITAL_GARANTI, placementReturn } from '@/lib/finance/placements';
import { accountBalances } from '@/lib/finance/accounts';
import { deriveImmoSavings } from '@/lib/finance/savings';
import Link from 'next/link';
import type { PlacementKind, Status } from '@/lib/finance/types';

const KIND: Record<PlacementKind, string> = { DAT: 'Dépôt à terme (DAT)', CARNET: 'Compte sur carnet', OPCVM_MONETAIRE: 'OPCVM monétaire', AUTRE: 'Autre placement' };

export default function Epargne() {
  const d = useData(), p = useProjection(), up = useStore(s => s.update), cur = p.rows[0];
  const [mv, setMv] = useState({ pocketId: 'libre', date: new Date().toISOString().slice(0, 10), type: 'versement' as 'versement' | 'retrait', amount: 0, note: '', status: 'previsionnel' as Status });
  const [pl, setPl] = useState({ name: '', kind: 'DAT' as PlacementKind, pocketId: 'placements', amount: 0, rate: 0.03, start: new Date().toISOString().slice(0, 10), end: '' });
  const contrib = (id: string) => d.categories.filter(c => c.pocketId === id && c.kind === 'epargne').reduce((a, c) => a + c.planned, 0);
  const at = (id: string, m: string | null) => (p.rows.find(r => r.month === (m ?? d.planner.endMonth)) ?? p.rows[p.rows.length - 1]).pockets[id];
  const accTotal = Object.values(accountBalances(d)).reduce((a, b) => a + b, 0), sv = deriveImmoSavings(d, accTotal, new Date().toISOString().slice(0, 7) < d.budgetStart ? d.budgetStart : new Date().toISOString().slice(0, 7));
  const totalPl = d.placements.reduce((a, x) => a + x.amount, 0), totalNet = d.placements.reduce((a, x) => a + placementReturn(x, d.planner.interestTaxRate).net, 0);
  return (<>
    <PageTitle title="Épargne & placements" sub="Six poches indépendantes. Les versements mensuels viennent des lignes « Épargne » du budget (aucune saisie en double)." />
    <Grid cols={4}><Kpi label="Patrimoine financier" value={fmtMAD(cur.wealth)} tag={<StatusTag k="pockets.initial" />} /><Kpi label="Placements (capital)" value={fmtMAD(totalPl)} /><Kpi label="Intérêts nets estimés des placements" value={fmtMAD(totalNet)} tone="pos" /><Kpi label={`Patrimoine prévu en ${fmtMonth(d.planner.endMonth)}`} value={fmtMAD(p.rows.at(-1)!.wealth)} sub={`Scénario ${d.planner.scenario}`} /></Grid>
    <Card title="Assistant : retrouver votre épargne réelle (immobilier et voiture)" className="mt-4">
      <p className="mb-3 text-xs text-slate-500">Principe : l'argent sur vos comptes = épargne + argent déjà réservé aux dépenses (reports des rubriques). En retirant ce qui est réservé, on retrouve l'épargne. Saisissez la réserve et l'épargne voiture que <b>vous connaissez</b> (ci-dessous) : l'immobilier est le solde.</p>
      <Table head={['Étape', 'Montant', 'Où le corriger']}>
        <tr><td className="td">① Argent réel sur les comptes (banque + portefeuille + WebPay)</td><td className="td num font-medium">{fmtMAD(sv.accounts, true)}</td><td className="td text-xs"><Link href="/comptes" className="underline">Comptes & espèces</Link></td></tr>
        <tr><td className="td">② − Reports des rubriques du budget (argent déjà réservé aux dépenses)</td><td className="td num">− {fmtMAD(sv.carriesTotal, true)}</td><td className="td text-xs"><Link href="/budget" className="underline">Budget : « report de départ »</Link></td></tr>
        <tr><td className="td">③ − Réserve de sécurité réelle</td><td className="td num">− {fmtMAD(sv.reserve, true)}</td><td className="td text-xs">carte « Réserve » ci-dessous</td></tr>
        <tr><td className="td">④ − Épargne voiture réelle</td><td className="td num">− {fmtMAD(sv.auto, true)}</td><td className="td text-xs">carte « Épargne automobile »</td></tr>
        <tr><td className="td">⑤ − Autres poches (précaution, placements, libre)</td><td className="td num">− {fmtMAD(sv.others, true)}</td><td className="td text-xs">cartes correspondantes</td></tr>
        <tr className="bg-slate-50 font-semibold dark:bg-white/5"><td className="td">= Épargne immobilière déduite</td><td className={`td num ${sv.immo < 0 ? 'text-neg' : 'text-pos'}`}>{fmtMAD(sv.immo, true)}</td><td className="td text-xs">actuellement saisie : {fmtMAD(d.pockets.find(p => p.id === 'immo')?.initialBalance ?? 0)}</td></tr>
      </Table>
      {sv.immo < 0 ? <div className="mt-3"><Alert tone="neg">Le résultat est négatif : vos poches et reports déclarés dépassent l'argent réel sur les comptes. Vérifiez les soldes des comptes ou les montants saisis.</Alert></div> : null}
      <div className="mt-3 flex flex-wrap items-center gap-3"><button className="btn" disabled={sv.immo < 0 || Math.abs(sv.immo - (d.pockets.find(p => p.id === 'immo')?.initialBalance ?? 0)) < 0.005} onClick={() => up("Épargne immobilière déduite des comptes", dd => { dd.pockets.find(p => p.id === 'immo')!.initialBalance = Math.round(sv.immo * 100) / 100; })}>Appliquer : épargne immobilière = {fmtMAD(Math.max(0, sv.immo))}</button>
        <span className="text-xs text-slate-500">Rien n'est modifié sans ce clic. Attention : si le versement immobilier de décembre est encore à payer, cet argent est inclus ici ; s'il est déjà payé, il n'est plus sur le compte.</span></div>
    </Card>
    <div className="mt-4 grid gap-4 lg:grid-cols-2">
      {d.pockets.map(k => {
        const proj = at(k.id, k.targetDate), pct = k.targetAmount ? proj / k.targetAmount : 0, now = cur.pockets[k.id];
        return (<Card key={k.id} title={k.name} action={k.locked ? <span className="text-xs text-slate-500">🔒 exclue de l'apport</span> : null}>
          <div className="flex items-end justify-between"><div><div className="num text-xl font-bold">{fmtMAD(now)}</div><div className="text-xs text-slate-500">solde actuel • versement budget {fmtMAD(contrib(k.id))}/mois</div></div><div className="text-right"><div className="num font-semibold text-pos">{fmtMAD(proj)}</div><div className="text-xs text-slate-500">prévisionnel {k.targetDate ? fmtMonth(k.targetDate) : fmtMonth(d.planner.endMonth)}</div></div></div>
          {k.targetAmount > 0 && <div className="mt-3"><div className="mb-1 flex justify-between text-xs"><span>Objectif {fmtMAD(k.targetAmount)}</span><span>{fmtPct(pct, 0)} prévu</span></div><Progress v={pct} tone={pct >= 1 ? 'bg-pos' : 'bg-sky-500'} /></div>}
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Field label="Solde initial liquide" tag={<StatusTag k="pockets.initial" />}><NumInput value={k.initialBalance} suffix="DH" onChange={v => up(`Solde initial ${k.name}`, dd => { dd.pockets.find(x => x.id === k.id)!.initialBalance = v; })} /></Field>
            <Field label="Versement mensuel complémentaire"><NumInput value={k.monthlyExtra} min={0} suffix="DH" onChange={v => up(`Versement ${k.name}`, dd => { dd.pockets.find(x => x.id === k.id)!.monthlyExtra = v; })} /></Field>
            <Field label="Taux annuel brut" hint={k.annualRate === null ? `Taux global (${fmtPct(d.planner.globalSavingsRate)})` : ''}><PctInput value={k.annualRate ?? d.planner.globalSavingsRate} min={0} max={0.3} onChange={v => up(`Taux ${k.name}`, dd => { dd.pockets.find(x => x.id === k.id)!.annualRate = v; })} /></Field>
            <Field label="Objectif (DH)"><NumInput value={k.targetAmount} min={0} onChange={v => up(`Objectif ${k.name}`, dd => { dd.pockets.find(x => x.id === k.id)!.targetAmount = v; })} /></Field>
            <Field label="Date cible"><MonthInput value={k.targetDate ?? d.planner.endMonth} onChange={v => up(`Date cible ${k.name}`, dd => { dd.pockets.find(x => x.id === k.id)!.targetDate = v; })} /></Field>
          </div>
          {k.movements.length > 0 && <div className="mt-3"><Table head={['Date', 'Type', 'Montant', 'Nature', '']}>{k.movements.map(m => <tr key={m.id}><td className="td">{fmtDate(m.date)}</td><td className="td">{m.type}</td><td className={`td num ${m.type === 'retrait' ? 'text-neg' : 'text-pos'}`}>{fmtMAD(m.amount)}</td><td className="td"><Badge s={m.status} /></td><td className="td"><button aria-label="Supprimer" onClick={() => up('Suppression mouvement', dd => { const q = dd.pockets.find(x => x.id === k.id)!; q.movements = q.movements.filter(y => y.id !== m.id); })}><Trash2 size={14} className="text-neg" /></button></td></tr>)}</Table></div>}
        </Card>);
      })}
    </div>
    <div className="mt-4"><Card title="Versement exceptionnel ou retrait">
      <div className="grid grid-cols-2 items-end gap-2 sm:grid-cols-6">
        <Field label="Poche"><select className="inp" value={mv.pocketId} onChange={e => setMv({ ...mv, pocketId: e.target.value })}>{d.pockets.map(k => <option key={k.id} value={k.id}>{k.name}</option>)}</select></Field>
        <Field label="Date"><input type="date" className="inp" value={mv.date} onChange={e => setMv({ ...mv, date: e.target.value })} /></Field>
        <Field label="Type"><select className="inp" value={mv.type} onChange={e => setMv({ ...mv, type: e.target.value as 'versement' | 'retrait' })}><option value="versement">Versement</option><option value="retrait">Retrait</option></select></Field>
        <Field label="Montant"><NumInput value={mv.amount} min={0} suffix="DH" onChange={v => setMv({ ...mv, amount: v })} /></Field>
        <Field label="Nature"><select className="inp" value={mv.status} onChange={e => setMv({ ...mv, status: e.target.value as Status })}><option value="reel">Réel</option><option value="previsionnel">Prévisionnel</option></select></Field>
        <button className="btn justify-center" disabled={!mv.amount} onClick={() => { up('Mouvement épargne', dd => { dd.pockets.find(x => x.id === mv.pocketId)!.movements.push({ id: newId(), date: mv.date, type: mv.type, amount: mv.amount, note: mv.note, status: mv.status }); }); setMv({ ...mv, amount: 0 }); }}><Plus size={14} />Ajouter</button></div>
      <Formulas lines={["Solde(m) = solde(m−1) × (1 + taux net / 12) + versements du mois (budget + complément) + mouvements − retraits", `Taux net = taux brut × (1 − retenue sur intérêts ${fmtPct(d.planner.interestTaxRate, 0)}) ; taux brut = taux de la poche ou taux global`, 'Les soldes affichés incluent les placements rattachés à la poche.']} />
    </Card></div>
    <div className="mt-4"><Card title="Placements">
      <Alert tone="info"><b>Important :</b> un OPCVM monétaire n'est <u>pas</u> un placement à capital garanti : sa valeur peut baisser, même faiblement. Les rendements saisis sont des hypothèses, pas des promesses. Le montant d'un placement s'ajoute à la poche choisie : réduisez le solde liquide de cette poche si l'argent en provient.</Alert>
      <div className="mt-3 grid grid-cols-2 items-end gap-2 sm:grid-cols-4 lg:grid-cols-7">
        <Field label="Nom"><input className="inp" value={pl.name} onChange={e => setPl({ ...pl, name: e.target.value })} /></Field>
        <Field label="Type"><select className="inp" value={pl.kind} onChange={e => setPl({ ...pl, kind: e.target.value as PlacementKind })}>{Object.entries(KIND).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
        <Field label="Poche"><select className="inp" value={pl.pocketId} onChange={e => setPl({ ...pl, pocketId: e.target.value })}>{d.pockets.map(k => <option key={k.id} value={k.id}>{k.name}</option>)}</select></Field>
        <Field label="Montant investi"><NumInput value={pl.amount} min={0} suffix="DH" onChange={v => setPl({ ...pl, amount: v })} /></Field>
        <Field label="Taux annuel brut"><PctInput value={pl.rate} min={0} max={0.3} onChange={v => setPl({ ...pl, rate: v })} /></Field>
        <Field label="Début"><input type="date" className="inp" value={pl.start} onChange={e => setPl({ ...pl, start: e.target.value })} /></Field>
        <Field label="Échéance"><input type="date" className="inp" value={pl.end} onChange={e => setPl({ ...pl, end: e.target.value })} /></Field>
      </div>
      <button className="btn mt-3" disabled={!pl.name || !pl.amount || (pl.end !== '' && pl.end < pl.start)} onClick={() => { up('Ajout placement', dd => { dd.placements.push({ id: newId(), name: pl.name, kind: pl.kind, pocketId: pl.pocketId, amount: pl.amount, rate: pl.rate, start: pl.start, end: pl.end || null, taxRate: null }); }); setPl({ ...pl, name: '', amount: 0 }); }}><Plus size={14} />Ajouter le placement</button>
      {pl.end !== '' && pl.end < pl.start && <p className="mt-1 text-xs text-neg">L'échéance doit être postérieure au début.</p>}
      <div className="mt-4"><Table head={['Nom', 'Type', 'Capital', 'Taux brut', 'Début', 'Échéance', 'Intérêts bruts', 'Retenue', 'Intérêts nets', 'Rendement net annualisé', 'Capital garanti ?', '']}>
        {d.placements.length === 0 && <tr><td className="td text-slate-400" colSpan={12}>Aucun placement saisi.</td></tr>}
        {d.placements.map(x => { const r = placementReturn(x, d.planner.interestTaxRate); return <tr key={x.id}><td className="td">{x.name}</td><td className="td">{KIND[x.kind]}</td><td className="td num">{fmtMAD(x.amount)}</td><td className="td num">{fmtPct(x.rate, 2)}</td><td className="td">{fmtDate(x.start)}</td><td className="td">{x.end ? fmtDate(x.end) : 'Sans échéance'}</td>
          <td className="td num">{x.end ? fmtMAD(r.gross) : '—'}</td><td className="td num">{x.end ? fmtMAD(r.tax) : '—'}</td><td className="td num text-pos">{x.end ? fmtMAD(r.net) : '—'}</td><td className="td num">{x.end ? fmtPct(r.netRate, 2) : fmtPct(x.rate * (1 - d.planner.interestTaxRate), 2)}</td>
          <td className="td">{CAPITAL_GARANTI[x.kind] ? <span className="text-xs text-pos">Oui (selon l'établissement)</span> : <span className="text-xs font-semibold text-neg">Non garanti</span>}</td>
          <td className="td"><button aria-label="Supprimer" onClick={() => up('Suppression placement', dd => { dd.placements = dd.placements.filter(y => y.id !== x.id); })}><Trash2 size={14} className="text-neg" /></button></td></tr>; })}</Table></div>
      <Formulas lines={['Intérêts bruts = capital × taux × jours / 365 (intérêts simples)', `Retenue = intérêts bruts × ${fmtPct(d.planner.interestTaxRate, 0)} (hypothèse modifiable dans Hypothèses ; à confirmer auprès de la banque)`, 'Rendement net annualisé = intérêts nets / capital × 365 / jours', "Pour un OPCVM, le taux saisi est un rendement espéré, jamais garanti."]} />
    </Card></div>
  </>);
}
