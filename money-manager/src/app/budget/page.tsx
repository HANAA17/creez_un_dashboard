'use client';
import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, Tooltip, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { Plus, Trash2 } from 'lucide-react';
import { useData, useStore, newId } from '@/store/useStore';
import { Alert, Card, Field, Formulas, Grid, Kpi, MonthInput, NumInput, PageTitle, Table, chartColors } from '@/components/ui';
import { axis, kfmt, money, tipStyle } from '@/components/charts';
import { fmtDate, fmtMAD } from '@/lib/finance/format';
import { netAt } from '@/lib/finance/tax';
import { monthRange } from '@/lib/finance/dates';
import { categoryCarry, firstActivityMonth, realSavings } from '@/lib/finance/savings';

export default function Budget() {
  const d = useData(), up = useStore(s => s.update), month = useStore(s => s.selectedMonth), setMonth = useStore(s => s.setMonth);
  const net = netAt(d.salary, d.taxYears, month).net + d.salary.monthlyCashAllowance; // net bulletin + espèces
  const planSpend = d.categories.filter(c => c.kind === 'depense').reduce((a, c) => a + c.planned, 0), planSave = d.categories.filter(c => c.kind === 'epargne').reduce((a, c) => a + c.planned, 0);
  const remaining = net - planSpend - planSave;
  const actualBy = (cid: string, m: string) => d.transactions.filter(t => t.categoryId === cid && t.date.slice(0, 7) === m).reduce((a, t) => a + t.amount, 0);
  const lines = d.categories.map(c => { const act = actualBy(c.id, month), cr = categoryCarry(d, c.id, month), avail = c.planned + cr; return { c, act, cr, avail, gap: avail - act }; });
  const totalAct = lines.filter(l => l.c.kind === 'depense').reduce((a, l) => a + l.act, 0);
  const over = lines.filter(l => l.c.kind === 'depense' && l.gap < 0);
  const [tx, setTx] = useState({ date: new Date().toISOString().slice(0, 10), categoryId: d.categories[0]?.id ?? '', amount: 0, label: '', accountId: 'banque' });
  const [nc, setNc] = useState({ name: '', planned: 0, kind: 'depense' as 'depense' | 'epargne', pocketId: 'libre' });
  const [filter, setFilter] = useState('');
  const txs = useMemo(() => d.transactions.filter(t => t.date.slice(0, 7) === month && (!filter || t.categoryId === filter)).sort((a, b) => b.date.localeCompare(a.date)), [d.transactions, month, filter]);
  const first = firstActivityMonth(d) ?? month, rs = realSavings(d, first < month ? first : month, month), cur = rs[rs.length - 1];
  const cumSaved = rs.reduce((a, r) => a + r.saved, 0), cumPlanned = rs.reduce((a, r) => a + r.planned, 0), isNow = month === new Date().toISOString().slice(0, 7);
  const chart = lines.filter(l => l.c.kind === 'depense').map(l => ({ n: l.c.name, Budget: l.avail, Réel: l.act }));
  return (<>
    <PageTitle title="Budget mensuel" sub="Budget prévisionnel, dépenses réelles, écarts, reports. Le « reste disponible » est calculé : net − toutes les lignes du budget." right={<div className="w-44"><MonthInput value={month} onChange={setMonth} /></div>} />
    <Grid cols={4}>
      <Kpi label="Revenu du mois (net + espèces)" value={fmtMAD(net)} sub={`dont ${fmtMAD(d.salary.monthlyCashAllowance)} en espèces hors bulletin`} /><Kpi label="Budget dépenses / réel" value={`${fmtMAD(planSpend)} / ${fmtMAD(totalAct)}`} tone={totalAct > planSpend ? 'neg' : undefined} />
      <Kpi label="Épargne planifiée" value={fmtMAD(planSave)} tone="pos" /><Kpi label="Reste disponible (calculé)" value={fmtMAD(remaining)} tone={remaining < 0 ? 'neg' : remaining < 300 ? 'warn' : 'pos'} sub="net − dépenses − épargne" />
    </Grid>
    {remaining < 0 && <div className="mt-3"><Alert tone="neg">Le budget dépasse le net de {fmtMAD(-remaining)}. Réduisez une ligne ou augmentez le net.</Alert></div>}
    {over.length > 0 && <div className="mt-3"><Alert tone="warn">Dépassements en {month} : {over.map(o => `${o.c.name} (+${fmtMAD(-o.gap)})`).join(', ')}.</Alert></div>}
    <div className="mt-4"><Card title="Catégories — budget vs réel">
      <Table head={['Rubrique', 'Type', 'Budget / mois', 'Report de départ', 'Report', 'Réel du mois', 'Reste de la rubrique', 'Report ?', '']}>
        {lines.map(l => <tr key={l.c.id}>
          <td className="td"><input className="inp !py-1" value={l.c.name} onChange={e => up('Renommer catégorie', dd => { dd.categories.find(x => x.id === l.c.id)!.name = e.target.value; })} /></td>
          <td className="td text-xs">{l.c.kind === 'epargne' ? <span title="Alimente une poche d'épargne">Épargne → {d.pockets.find(p => p.id === l.c.pocketId)?.name}</span> : 'Dépense'}</td>
          <td className="td w-36"><NumInput value={l.c.planned} min={0} suffix="DH" onChange={v => up(`Budget ${l.c.name}`, dd => { dd.categories.find(x => x.id === l.c.id)!.planned = v; })} /></td>
          <td className="td w-32">{l.c.kind === 'depense' ? <NumInput value={l.c.openingCarry ?? 0} suffix="DH" onChange={v => up(`Report de départ ${l.c.name}`, dd => { dd.categories.find(x => x.id === l.c.id)!.openingCarry = v; })} /> : <span className="text-xs text-slate-400">—</span>}</td>
          <td className="td num text-xs">{l.c.rollover ? fmtMAD(l.cr) : '—'}</td><td className="td num">{l.c.kind === 'depense' ? fmtMAD(l.act) : '—'}</td>
          <td className={`td num font-medium ${l.c.kind === 'depense' ? (l.gap < 0 ? 'text-neg' : 'text-pos') : ''}`}>{l.c.kind === 'depense' ? fmtMAD(l.gap) : '—'}</td>
          <td className="td"><input type="checkbox" disabled={l.c.kind === 'epargne'} checked={l.c.rollover} onChange={e => up('Report de solde', dd => { dd.categories.find(x => x.id === l.c.id)!.rollover = e.target.checked; })} /></td>
          <td className="td"><button aria-label="Supprimer" onClick={() => { if (confirm(`Supprimer « ${l.c.name} » et ses dépenses saisies ?`)) up(`Suppression ${l.c.name}`, dd => { dd.categories = dd.categories.filter(x => x.id !== l.c.id); dd.transactions = dd.transactions.filter(t => t.categoryId !== l.c.id); }); }}><Trash2 size={14} className="text-neg" /></button></td></tr>)}
        <tr className="bg-slate-50 font-semibold dark:bg-white/5"><td className="td">Reste disponible</td><td className="td" /><td className="td num">{fmtMAD(remaining)}</td><td className="td" colSpan={6} /></tr>
      </Table>
      <div className="mt-3 flex flex-wrap items-end gap-3 text-xs text-slate-500"><div className="w-44"><Field label="Début du suivi des reports"><MonthInput value={d.budgetStart} onChange={v => up('Début du suivi', dd => { dd.budgetStart = v; })} /></Field></div><button className="btn-ghost" onClick={() => up('Report sur toutes les rubriques', dd => { dd.categories.filter(c => c.kind === 'depense').forEach(c => { c.rollover = true; }); })}>Activer le report sur toutes les rubriques de dépense</button><span>Le « report de départ » est l\'argent déjà mis de côté dans la rubrique au début du suivi (ex. : 2 000 DH déjà réservés pour les voyages).</span></div>
      <div className="mt-4 grid grid-cols-2 items-end gap-2 sm:grid-cols-5"><Field label="Nouvelle catégorie"><input className="inp" value={nc.name} onChange={e => setNc({ ...nc, name: e.target.value })} /></Field><Field label="Budget"><NumInput value={nc.planned} min={0} suffix="DH" onChange={v => setNc({ ...nc, planned: v })} /></Field>
        <Field label="Type"><select className="inp" value={nc.kind} onChange={e => setNc({ ...nc, kind: e.target.value as 'depense' | 'epargne' })}><option value="depense">Dépense</option><option value="epargne">Épargne</option></select></Field>
        <Field label="Poche (si épargne)"><select className="inp" disabled={nc.kind === 'depense'} value={nc.pocketId} onChange={e => setNc({ ...nc, pocketId: e.target.value })}>{d.pockets.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
        <button className="btn justify-center" disabled={!nc.name.trim()} onClick={() => { up('Ajout catégorie', dd => { dd.categories.push({ id: newId(), name: nc.name.trim(), kind: nc.kind, planned: nc.planned, rollover: false, pocketId: nc.kind === 'epargne' ? nc.pocketId : undefined }); }); setNc({ ...nc, name: '', planned: 0 }); }}><Plus size={14} />Ajouter</button></div>
      <Formulas lines={['Reste disponible = net du mois − Σ budgets des catégories (dépenses et épargne)', 'Écart = (budget + report) − dépenses réelles ; négatif = dépassement', 'Report (si activé) : solde non dépensé des mois précédents, cumulé depuis la première dépense saisie', "Les lignes « Épargne » alimentent automatiquement la poche liée : le versement mensuel n'est saisi qu'ici."]} />
    </Card></div>
    <div className="mt-4"><Card title="Épargne réelle — ce qui reste vraiment après les dépenses" action={<span className="text-xs text-slate-500">{isNow ? 'mois en cours : provisoire' : ''}</span>}>
      <Grid cols={4}>
        <Kpi label={`Revenus de ${month}`} value={fmtMAD(cur.income)} sub={cur.incomeReal ? 'net réel saisi + espèces' : 'net estimé + espèces'} />
        <Kpi label="Dépenses réelles saisies" value={fmtMAD(cur.spent)} sub={`budget ${fmtMAD(planSpend)}`} />
        <Kpi label="Épargne réelle du mois" value={fmtMAD(cur.saved)} tone={cur.saved >= cur.planned ? 'pos' : 'warn'} sub={`planifiée ${fmtMAD(cur.planned)} • écart ${fmtMAD(cur.gap)}`} />
        <Kpi label={`Épargne réelle cumulée (${rs.length} mois)`} value={fmtMAD(cumSaved)} tone={cumSaved >= cumPlanned ? 'pos' : 'warn'} sub={`planifiée ${fmtMAD(cumPlanned)} • depuis ${first < month ? first : month}`} />
      </Grid>
      {d.transactions.length === 0 && <div className="mt-3"><Alert tone="info">Aucune dépense saisie : l'épargne réelle est pour l'instant égale au revenu. Saisissez vos dépenses (ici ou dans Comptes & espèces) pour obtenir le vrai montant.</Alert></div>}
      <div className="mt-3 max-h-64 overflow-auto"><Table head={['Mois', 'Revenus', 'Dépenses réelles', 'Épargne réelle', 'Épargne planifiée', 'Écart']}>{[...rs].reverse().map(r => <tr key={r.month}><td className="td">{r.month}</td><td className="td num">{fmtMAD(r.income)}{!r.incomeReal && <span className="ml-1 text-[10px] text-slate-400">est.</span>}</td><td className="td num">{fmtMAD(r.spent)}</td><td className="td num font-medium">{fmtMAD(r.saved)}</td><td className="td num">{fmtMAD(r.planned)}</td><td className={`td num ${r.gap >= 0 ? 'text-pos' : 'text-neg'}`}>{fmtMAD(r.gap)}</td></tr>)}</Table></div>
      <Formulas lines={['Épargne réelle du mois = revenus du mois − dépenses réellement saisies (toutes les rubriques de dépense)', "Le reste de chaque rubrique (budget − réel) est ce qui n'a pas été dépensé : il s'ajoute à l'épargne. Un dépassement la réduit.", 'Revenus = net réel saisi dans Salaire & revenus (sinon net estimé du bulletin) + indemnité en espèces', "Fiable seulement si toutes vos dépenses sont saisies. Pour vérifier, comparez avec la variation de vos soldes dans Comptes & espèces. Ce calcul n'ajoute rien aux poches d'épargne : il vous informe."]} />
    </Card></div>
    <div className="mt-4 grid gap-4 lg:grid-cols-2">
      <Card title="Saisir une dépense réelle">
        <div className="grid grid-cols-2 gap-2"><Field label="Date"><input type="date" className="inp" value={tx.date} onChange={e => setTx({ ...tx, date: e.target.value })} /></Field>
          <Field label="Catégorie"><select className="inp" value={tx.categoryId} onChange={e => setTx({ ...tx, categoryId: e.target.value })}>{d.categories.filter(c => c.kind === 'depense').map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
          <Field label="Payé avec"><select className="inp" value={tx.accountId} onChange={e => setTx({ ...tx, accountId: e.target.value })}>{d.accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></Field>
          <Field label="Montant (DH)"><NumInput value={tx.amount} min={0} onChange={v => setTx({ ...tx, amount: v })} /></Field><Field label="Libellé"><input className="inp" value={tx.label} onChange={e => setTx({ ...tx, label: e.target.value })} /></Field></div>
        <button className="btn mt-3" disabled={!tx.amount || !tx.categoryId || !tx.date} onClick={() => { up('Saisie dépense', dd => { dd.transactions.push({ id: newId(), date: tx.date, categoryId: tx.categoryId, amount: tx.amount, label: tx.label, accountId: tx.accountId }); }); setTx({ ...tx, amount: 0, label: '' }); setMonth(tx.date.slice(0, 7)); }}><Plus size={14} />Enregistrer</button>
        <div className="mt-4 flex items-center justify-between"><h4 className="text-xs font-semibold uppercase text-slate-500">Dépenses de {month}</h4><select className="inp !w-auto !py-1" value={filter} onChange={e => setFilter(e.target.value)}><option value="">Toutes catégories</option>{d.categories.filter(c => c.kind === 'depense').map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <div className="max-h-64 overflow-auto"><Table head={['Date', 'Catégorie', 'Compte', 'Libellé', 'Montant', '']}>{txs.length === 0 && <tr><td className="td text-slate-400" colSpan={6}>Aucune dépense saisie ce mois-ci.</td></tr>}
          {txs.map(t => <tr key={t.id}><td className="td">{fmtDate(t.date)}</td><td className="td">{d.categories.find(c => c.id === t.categoryId)?.name ?? '—'}</td><td className="td text-xs">{d.accounts.find(a => a.id === (t.accountId ?? 'banque'))?.name ?? '—'}</td><td className="td">{t.label}</td><td className="td num">{fmtMAD(t.amount)}</td><td className="td"><button aria-label="Supprimer" onClick={() => up('Suppression dépense', dd => { dd.transactions = dd.transactions.filter(x => x.id !== t.id); })}><Trash2 size={14} className="text-neg" /></button></td></tr>)}</Table></div>
      </Card>
      <Card title="Dépenses par catégorie">
        <ResponsiveContainer width="100%" height={230}><BarChart data={chart} layout="vertical" margin={{ left: 20 }}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f033" /><XAxis type="number" {...axis} tickFormatter={kfmt} /><YAxis type="category" dataKey="n" {...axis} width={110} /><Tooltip contentStyle={tipStyle} formatter={money} /><Legend /><Bar dataKey="Budget" fill="#94a3b8" /><Bar dataKey="Réel" fill="#2f5fb3" /></BarChart></ResponsiveContainer>
        <ResponsiveContainer width="100%" height={200}><PieChart><Pie data={lines.filter(l => l.act > 0).map(l => ({ name: l.c.name, value: l.act }))} dataKey="value" nameKey="name" outerRadius={80} label={(e: { name?: string }) => e.name}>{lines.map((_, i) => <Cell key={i} fill={chartColors[i % 8]} />)}</Pie><Tooltip contentStyle={tipStyle} formatter={money} /></PieChart></ResponsiveContainer>
      </Card>
    </div>
  </>);
}
