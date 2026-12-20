'use client';
import { useMemo, useState } from 'react';
import { ArrowRightLeft, Banknote, CreditCard, Landmark, Trash2 } from 'lucide-react';
import { useData, useStore, newId } from '@/store/useStore';
import { Alert, Card, Field, Formulas, Grid, Kpi, NumInput, PageTitle, StatusTag, Table } from '@/components/ui';
import { accountBalances, salaryCredits, statement, validateMovement } from '@/lib/finance/accounts';
import { fmtDate, fmtMAD } from '@/lib/finance/format';
import type { AccountMovement } from '@/lib/finance/types';

type Preset = 'retrait' | 'webpay' | 'recu' | 'transfert' | 'depense' | 'frais' | 'ajust';
const PRESETS: { k: Preset; label: string; hint: string }[] = [
  { k: 'retrait', label: 'Retrait banque → portefeuille', hint: 'Retrait au distributeur ou au guichet' },
  { k: 'webpay', label: 'Alimenter WebPay', hint: 'Rechargement de la carte depuis la banque' },
  { k: 'recu', label: 'Virement reçu', hint: 'Salaire, famille, remboursement… (entrée d\'argent)' },
  { k: 'transfert', label: 'Transfert libre', hint: 'Entre deux comptes de votre choix' },
  { k: 'depense', label: 'Dépense', hint: 'Payée avec un compte, classée par rubrique du budget' },
  { k: 'frais', label: 'Frais bancaires', hint: 'Commission, frais de carte…' },
  { k: 'ajust', label: 'Ajuster au solde réel', hint: 'Corrige le solde si vous constatez un écart' },
];
const ICON = { banque: Landmark, especes: Banknote, carte: CreditCard };
const today = () => new Date().toISOString().slice(0, 10);

const total0 = (b: Record<string, number>) => Object.values(b).reduce((a, x) => a + x, 0);
export default function Comptes() {
  const d = useData(), up = useStore(s => s.update);
  const bal = useMemo(() => accountBalances(d), [d]);
  const credits = salaryCredits(d);
  const pocketsTotal = d.pockets.reduce((a, k) => a + k.initialBalance, 0) + d.placements.reduce((a, x) => a + x.amount, 0), gapPockets = total0(bal) - pocketsTotal;
  const total = Object.values(bal).reduce((a, b) => a + b, 0);
  const [p, setP] = useState<Preset>('retrait');
  const [f, setF] = useState({ date: today(), amount: 0, from: 'banque', to: 'especes', account: 'banque', categoryId: d.categories.find(c => c.kind === 'depense')?.id ?? '', label: '', fee: 0, real: 0 });
  const [err, setErr] = useState<string | null>(null), [ok, setOk] = useState<string | null>(null);
  const [view, setView] = useState(d.accounts[0]?.id ?? 'banque');
  const lines = useMemo(() => statement(d, view).reverse(), [d, view]);
  const set = (k: Partial<typeof f>) => { setF({ ...f, ...k }); setErr(null); setOk(null); };
  const choose = (k: Preset) => { setP(k); setErr(null); setOk(null); if (k === 'retrait') setF(x => ({ ...x, from: 'banque', to: 'especes' })); if (k === 'webpay') setF(x => ({ ...x, from: 'banque', to: 'webpay' })); if (k === 'recu') setF(x => ({ ...x, to: 'banque' })); };
  const name = (id: string) => d.accounts.find(a => a.id === id)?.name ?? id;
  const src = p === 'retrait' ? 'banque' : p === 'webpay' ? 'banque' : f.from;
  const dst = p === 'retrait' ? 'especes' : p === 'webpay' ? 'webpay' : f.to;

  const submit = () => {
    let mvt: Omit<AccountMovement, 'id'> | null = null;
    if (p === 'retrait' || p === 'webpay' || p === 'transfert') mvt = { date: f.date, type: 'transfert', amount: f.amount, from: src, to: dst, label: f.label };
    if (p === 'recu') mvt = { date: f.date, type: 'recu', amount: f.amount, to: f.to, label: f.label || 'Virement' };
    if (p === 'frais') mvt = { date: f.date, type: 'frais', amount: f.amount, from: f.account, label: f.label || 'Frais' };
    if (p === 'ajust') { const diff = Math.round((f.real - bal[f.account]) * 100) / 100; if (diff === 0) return setErr('Le solde saisi est déjà celui de l\'application : aucun ajustement nécessaire.'); mvt = { date: f.date, type: 'ajustement', amount: diff, to: f.account, label: f.label || `Solde constaté ${fmtMAD(f.real, true)}` }; }
    if (p === 'depense') {
      if (!f.categoryId) return setErr('Choisissez une rubrique.'); if (!(f.amount > 0)) return setErr('Le montant doit être positif.'); if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date)) return setErr('Date invalide.');
      if (bal[f.account] - f.amount < 0 && !confirm(`Le solde de « ${name(f.account)} » (${fmtMAD(bal[f.account])}) deviendra négatif. Enregistrer quand même ? (vérifiez vos soldes initiaux)`)) return;
      up('Dépense (compte)', dd => { dd.transactions.push({ id: newId(), date: f.date, categoryId: f.categoryId, amount: f.amount, label: f.label, accountId: f.account }); }); setOk('Dépense enregistrée.'); return set({ amount: 0, label: '' });
    }
    const e = validateMovement(d, mvt!); if (e) return setErr(e);
    if (mvt!.type === 'transfert' || mvt!.type === 'frais') { const from = mvt!.from!; const need = mvt!.amount + (p === 'frais' ? 0 : f.fee); if (bal[from] < need && !confirm(`Le solde de « ${name(from)} » (${fmtMAD(bal[from])}) est inférieur à ${fmtMAD(need)}. Enregistrer quand même ? (vérifiez vos soldes initiaux)`)) return; }
    up(PRESETS.find(x => x.k === p)!.label, dd => {
      dd.movements.push({ id: newId(), ...mvt! });
      if (f.fee > 0 && mvt!.type === 'transfert') dd.movements.push({ id: newId(), date: f.date, type: 'frais', amount: f.fee, from: mvt!.from, label: `Frais ${PRESETS.find(x => x.k === p)!.label.toLowerCase()}` });
    });
    setOk('Mouvement enregistré.'); set({ amount: 0, label: '', fee: 0 });
  };

  return (<>
    <PageTitle title="Comptes & espèces" sub="Suivez séparément la banque, le portefeuille et la carte WebPay : retraits, alimentations, virements reçus, transferts et dépenses payées par chaque compte." />
    <Alert tone="info">Ces comptes sont votre <b>argent du quotidien</b>. Ils sont distincts des poches d'épargne (page Épargne) et ne sont pas comptés dans la projection de patrimoine, pour éviter les doublons avec vos 460 000 DH. Un retrait ou un transfert déplace l'argent d'un compte à l'autre sans changer le total.</Alert>
    <div className="mt-4"><Grid cols={4}>
      {d.accounts.map(a => { const I = ICON[a.kind]; return <Kpi key={a.id} label={a.name} value={fmtMAD(bal[a.id], true)} tone={bal[a.id] < 0 ? 'neg' : undefined} tag={<I size={16} className="text-slate-400" />} sub={<button className="underline" onClick={() => setView(a.id)}>voir le relevé</button>} />; })}
      <Kpi label="Total liquidités du quotidien" value={fmtMAD(total, true)} tone="pos" tag={<ArrowRightLeft size={16} className="text-slate-400" />} />
    </Grid></div>
    <div className="mt-4 grid gap-4 lg:grid-cols-5">
      <Card title="Nouvelle opération" className="lg:col-span-3">
        <div className="mb-3 flex flex-wrap gap-2">{PRESETS.map(x => <button key={x.k} className={p === x.k ? 'btn !py-1.5' : 'btn-ghost !py-1.5'} onClick={() => choose(x.k)}>{x.label}</button>)}</div>
        <p className="mb-3 text-xs text-slate-500">{PRESETS.find(x => x.k === p)!.hint}</p>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Date"><input type="date" className="inp" value={f.date} onChange={e => set({ date: e.target.value })} /></Field>
          {p === 'ajust' ? <Field label="Solde réel constaté (DH)"><NumInput value={f.real} onChange={v => set({ real: v })} suffix="DH" /></Field> : <Field label="Montant (DH)"><NumInput value={f.amount} min={0} onChange={v => set({ amount: v })} suffix="DH" /></Field>}
          {(p === 'transfert') && <><Field label="Depuis"><select className="inp" value={f.from} onChange={e => set({ from: e.target.value })}>{d.accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></Field>
            <Field label="Vers"><select className="inp" value={f.to} onChange={e => set({ to: e.target.value })}>{d.accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></Field></>}
          {(p === 'retrait' || p === 'webpay') && <div className="col-span-2 rounded-lg bg-slate-50 px-3 py-2 text-sm dark:bg-white/5">{name(src)} <ArrowRightLeft size={14} className="mx-1 inline" /> {name(dst)}</div>}
          {p === 'recu' && <Field label="Compte crédité"><select className="inp" value={f.to} onChange={e => set({ to: e.target.value })}>{d.accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></Field>}
          {(p === 'depense' || p === 'frais' || p === 'ajust') && <Field label="Compte"><select className="inp" value={f.account} onChange={e => set({ account: e.target.value })}>{d.accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></Field>}
          {p === 'depense' && <Field label="Rubrique du budget"><select className="inp" value={f.categoryId} onChange={e => set({ categoryId: e.target.value })}>{d.categories.filter(c => c.kind === 'depense').map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>}
          {(p === 'retrait' || p === 'webpay' || p === 'transfert') && <Field label="Frais éventuels (DH)" hint="Débités du compte source"><NumInput value={f.fee} min={0} onChange={v => set({ fee: v })} suffix="DH" /></Field>}
          <div className={p === 'recu' || p === 'depense' ? '' : 'col-span-2'}><Field label={p === 'recu' ? 'Expéditeur / motif' : 'Libellé (optionnel)'}><input className="inp" value={f.label} onChange={e => set({ label: e.target.value })} /></Field></div>
        </div>
        {p === 'ajust' && <p className="mt-2 text-xs text-slate-500">Solde actuel dans l'application : <b>{fmtMAD(bal[f.account], true)}</b>. Un ajustement de {fmtMAD(f.real - bal[f.account], true)} sera enregistré (traçable dans le relevé).</p>}
        {err && <div className="mt-3"><Alert tone="neg">{err}</Alert></div>}{ok && <div className="mt-3"><Alert tone="pos">{ok}</Alert></div>}
        <button className="btn mt-4" onClick={submit}>Enregistrer</button>
      </Card>
      <Card title="Soldes de départ" className="lg:col-span-2" action={<StatusTag k="accounts.initial" />}>
        <p className="mb-3 text-xs text-slate-500">Saisissez ce que vous avez aujourd'hui sur chaque compte. Une valeur approximative suffit : l'option « Ajuster au solde réel » corrige les écarts plus tard.</p>
        <div className="space-y-3">{d.accounts.map(a => <Field key={a.id} label={a.name}><NumInput value={a.initialBalance} onChange={v => up(`Solde de départ ${a.name}`, dd => { dd.accounts.find(x => x.id === a.id)!.initialBalance = v; })} suffix="DH" /></Field>)}</div>
        <Formulas lines={['Solde = solde de départ + virements reçus + transferts entrants − transferts sortants − frais − dépenses payées avec ce compte ± ajustements', 'Une dépense saisie ici ou dans Budget mensuel est la même donnée : elle compte une seule fois dans le budget et dans le compte.', "Les dépenses sans compte précisé (anciennes saisies, imports) sont rattachées à la banque."]} />
      </Card>
    </div>
    <div className="mt-4"><Card title="Rapprochement : comptes réels ↔ poches d'épargne">
      <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3"><div><div className="text-xs text-slate-500">Argent réel sur les comptes</div><div className="num text-lg font-bold">{fmtMAD(total0(bal), true)}</div></div><div><div className="text-xs text-slate-500">Épargne déclarée dans les poches (soldes de départ + placements)</div><div className="num text-lg font-bold">{fmtMAD(pocketsTotal, true)}</div></div><div><div className="text-xs text-slate-500">Écart = argent du quotidien non affecté à l'épargne</div><div className={`num text-lg font-bold ${gapPockets < 0 ? 'text-neg' : ''}`}>{fmtMAD(gapPockets, true)}</div></div></div>
      {gapPockets < 0 ? <div className="mt-3"><Alert tone="neg">Vos poches d'épargne déclarent {fmtMAD(-gapPockets)} de plus que l'argent présent sur vos comptes : corrigez les soldes de départ des poches (page Épargne) ou des comptes.</Alert></div>
        : <p className="mt-3 text-xs text-slate-500">Les soldes bancaires sont l'endroit où se trouve l'argent ; les poches indiquent à quoi il est destiné (immobilier, voiture, réserve…). Un écart faible est normal : c'est la monnaie du quotidien. Un écart élevé signifie qu'une partie de l'argent n'est affectée à aucune poche.</p>}
    </Card></div>
    <div className="mt-4"><Card title="Salaire crédité automatiquement" action={<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={d.autoSalary.enabled} onChange={e => up('Salaire automatique', dd => { dd.autoSalary.enabled = e.target.checked; })} />Activé</label>}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4"><Field label="Compte crédité"><select className="inp" value={d.autoSalary.accountId} onChange={e => up('Compte salaire', dd => { dd.autoSalary.accountId = e.target.value; })}>{d.accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></Field>
        <Field label="Jour du mois (1-28)"><NumInput value={d.autoSalary.day} min={1} max={28} onChange={v => up('Jour salaire', dd => { dd.autoSalary.day = Math.round(v); })} /></Field>
        <Field label="À partir de" hint="Mois suivant la date de vos soldes de départ"><input type="month" className="inp" value={d.autoSalary.fromMonth} onChange={e => e.target.value && up('Début salaire auto', dd => { dd.autoSalary.fromMonth = e.target.value; })} /></Field>
        <div className="text-xs text-slate-500">{credits.length ? <>Déjà crédité : <b>{credits.length}</b> mois, total <b>{fmtMAD(credits.reduce((a, c) => a + c.amount, 0), true)}</b>.</> : 'Aucun salaire encore crédité.'}</div></div>
      <p className="mt-2 text-xs text-slate-500">Montant = net du bulletin ({fmtMAD(d.salary.declaredNetMonthly, true)} estimé), remplacé par le net réellement perçu si vous le saisissez dans « Salaire & revenus » (historique mensuel). Important : choisissez « À partir de » après la date de vos soldes de départ, sinon un salaire déjà encaissé serait compté deux fois. Rien n'est enregistré dans la liste des opérations : le calcul se met à jour tout seul.</p>
    </Card></div>
    <div className="mt-4"><Card title="Relevé du compte" action={<select className="inp !w-auto !py-1" value={view} onChange={e => setView(e.target.value)}>{d.accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select>}>
      <div className="max-h-96 overflow-auto"><Table head={['Date', 'Type', 'Détail', 'Mouvement', 'Solde', '']}>
        <tr className="text-slate-500"><td className="td" colSpan={4}>Solde de départ</td><td className="td num">{fmtMAD(d.accounts.find(a => a.id === view)?.initialBalance ?? 0, true)}</td><td /></tr>
        {lines.length === 0 && <tr><td className="td text-slate-400" colSpan={6}>Aucune opération sur ce compte.</td></tr>}
        {lines.map(l => <tr key={l.source + l.id + l.kind}><td className="td whitespace-nowrap">{fmtDate(l.date)}</td><td className="td text-xs">{l.kind}</td><td className="td">{l.label}</td><td className={`td num ${l.delta >= 0 ? 'text-pos' : 'text-neg'}`}>{l.delta >= 0 ? '+' : ''}{fmtMAD(l.delta, true)}</td><td className="td num">{fmtMAD(l.balance, true)}</td>
          <td className="td">{l.source === 'auto' ? <span className="text-[10px] text-slate-400">auto</span> : <button aria-label="Supprimer" onClick={() => { if (confirm('Supprimer cette opération ?')) up('Suppression opération', dd => { if (l.source === 'expense') dd.transactions = dd.transactions.filter(t => t.id !== l.id); else dd.movements = dd.movements.filter(m => m.id !== l.id); }); }}><Trash2 size={14} className="text-neg" /></button>}</td></tr>)}
      </Table></div>
    </Card></div>
  </>);
}
