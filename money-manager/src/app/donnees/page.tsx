'use client';
import { useRef, useState } from 'react';
import { Download, FileSpreadsheet, FileText, RotateCcw, Upload, Undo2 } from 'lucide-react';
import { useData, useProjection, useStore, newId } from '@/store/useStore';
import { Alert, Card, Field, Grid, PageTitle, Table } from '@/components/ui';
import { appDataGuard, decryptJson, download, encryptJson, exportPdf, exportXlsx, parseTransactionRows, readSheet, type ImportResult } from '@/lib/io';
import { fmtMAD } from '@/lib/finance/format';
import type { AppData } from '@/lib/finance/types';

export default function Donnees() {
  const d = useData(), p = useProjection(), { history, undoTo, reset, replaceAll, update } = useStore();
  const [pass, setPass] = useState(''), [msg, setMsg] = useState<{ t: 'pos' | 'neg' | 'info'; m: string } | null>(null), [imp, setImp] = useState<ImportResult | null>(null);
  const jsonRef = useRef<HTMLInputElement>(null), csvRef = useRef<HTMLInputElement>(null);
  const wrap = (fn: () => Promise<void>) => async () => { try { await fn(); } catch (e) { setMsg({ t: 'neg', m: `Échec : ${e instanceof Error ? e.message : String(e)}` }); } };
  const saveJson = wrap(async () => { const raw = JSON.stringify(d, null, 1); download(`money-manager-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`, pass ? await encryptJson(raw, pass) : raw, 'application/json'); setMsg({ t: 'pos', m: pass ? 'Sauvegarde chiffrée téléchargée. Conservez le mot de passe : il est irrécupérable.' : 'Sauvegarde téléchargée (non chiffrée : protégez ce fichier).' }); });
  const loadJson = async (f: File) => { try { let text = await f.text(); if (text.includes('moneyManagerEncrypted')) { if (!pass) throw new Error('fichier chiffré : saisissez le mot de passe ci-dessus'); text = await decryptJson(text, pass); } const o = JSON.parse(text); const r = appDataGuard.safeParse(o); if (!r.success) throw new Error('structure invalide'); if (confirm('Remplacer toutes vos données actuelles par cette sauvegarde ? (annulable via l\'historique)')) { replaceAll(o as AppData, 'Restauration d\'une sauvegarde'); setMsg({ t: 'pos', m: 'Sauvegarde restaurée.' }); } } catch (e) { setMsg({ t: 'neg', m: `Import impossible : ${e instanceof Error ? e.message : String(e)}` }); } };
  const loadCsv = async (f: File) => { try { setImp(parseTransactionRows(await readSheet(f), d.categories)); } catch (e) { setMsg({ t: 'neg', m: `Lecture impossible : ${e instanceof Error ? e.message : String(e)}` }); } };
  return (<>
    <PageTitle title="Données & sauvegarde" sub="Stockage local (IndexedDB de ce navigateur) avec sauvegarde automatique à chaque modification. Aucune donnée n'est envoyée sur Internet." />
    {msg && <div className="mb-4"><Alert tone={msg.t}>{msg.m}</Alert></div>}
    <Grid cols={3}>
      <Card title="Exports"><div className="flex flex-col gap-2"><button className="btn justify-center" onClick={wrap(async () => { await exportXlsx(d, p); })}><FileSpreadsheet size={16} />Exporter en Excel</button><button className="btn justify-center" onClick={wrap(async () => { await exportPdf(d, p); })}><FileText size={16} />Exporter en PDF</button></div><p className="mt-2 text-xs text-slate-500">Excel : hypothèses, budget, dépenses, poches, placements, trésorerie, crédits.</p></Card>
      <Card title="Sauvegarde complète (JSON)"><Field label="Mot de passe (optionnel — chiffre le fichier en AES-256)"><input type="password" className="inp" value={pass} onChange={e => setPass(e.target.value)} autoComplete="new-password" /></Field>
        <div className="mt-3 flex gap-2"><button className="btn" onClick={saveJson}><Download size={14} />Sauvegarder</button><button className="btn-ghost" onClick={() => jsonRef.current?.click()}><Upload size={14} />Restaurer</button><input ref={jsonRef} hidden type="file" accept=".json" onChange={e => { const f = e.target.files?.[0]; if (f) void loadJson(f); e.target.value = ''; }} /></div></Card>
      <Card title="Importer des dépenses (CSV / Excel)"><p className="text-xs text-slate-500">Colonnes : <b>Date</b> (JJ/MM/AAAA ou AAAA-MM-JJ), <b>Catégorie</b> (nom existant), <b>Montant</b>, Libellé (optionnel).</p>
        <button className="btn-ghost mt-3" onClick={() => csvRef.current?.click()}><Upload size={14} />Choisir un fichier</button><input ref={csvRef} hidden type="file" accept=".csv,.xlsx,.xls" onChange={e => { const f = e.target.files?.[0]; if (f) void loadCsv(f); e.target.value = ''; }} /></Card>
    </Grid>
    {imp && <div className="mt-4"><Card title="Aperçu de l'import" action={<button className="btn-ghost !py-1" onClick={() => setImp(null)}>Fermer</button>}>
      <p className="text-sm"><b className="text-pos">{imp.valid.length}</b> ligne(s) valide(s) — total {fmtMAD(imp.valid.reduce((a, x) => a + x.amount, 0))} • <b className={imp.errors.length ? 'text-neg' : ''}>{imp.errors.length}</b> erreur(s)</p>
      {imp.errors.length > 0 && <ul className="mt-2 max-h-40 list-disc overflow-auto pl-5 text-xs text-neg">{imp.errors.map((e, i) => <li key={i}>Ligne {e.line} : {e.msg}</li>)}</ul>}
      <button className="btn mt-3" disabled={!imp.valid.length} onClick={() => { update(`Import de ${imp.valid.length} dépenses`, dd => { imp.valid.forEach(v => dd.transactions.push({ id: newId(), ...v })); }); setMsg({ t: 'pos', m: `${imp.valid.length} dépense(s) importée(s). Les lignes en erreur ont été ignorées.` }); setImp(null); }}>Importer les lignes valides</button></Card></div>}
    <div className="mt-4"><Card title="Historique des modifications" action={<button className="btn-ghost !py-1 text-neg" onClick={() => { if (confirm('Revenir aux valeurs initiales ? Vous pourrez annuler via l\'historique.')) reset(); }}><RotateCcw size={14} />Réinitialiser</button>}>
      <div className="max-h-96 overflow-auto"><Table head={['Date', 'Modification', '']}>{history.length === 0 && <tr><td className="td text-slate-400" colSpan={3}>Aucune modification enregistrée.</td></tr>}
        {history.map(h => <tr key={h.id}><td className="td whitespace-nowrap">{new Date(h.ts).toLocaleString('fr-FR')}</td><td className="td">{h.label}</td><td className="td"><button className="btn-ghost !py-1" onClick={() => undoTo(h.id)}><Undo2 size={14} />Revenir avant</button></td></tr>)}</Table></div>
      <p className="mt-2 text-xs text-slate-500">Les 40 dernières modifications sont conservées avec l'état précédent complet.</p>
    </Card></div>
    <div className="mt-4"><Alert tone="info"><b>Protection des données :</b> tout reste dans votre navigateur. Sur un appareil partagé, utilisez une session verrouillée et chiffrez vos sauvegardes JSON. Effacer les données du site supprime la base locale : exportez régulièrement.</Alert></div>
  </>);
}
