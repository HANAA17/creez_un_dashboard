import { z } from 'zod';
import type { AppData, BudgetCategory, Transaction } from './finance/types';
import type { Projection } from './finance/treasury';
import { fmtMAD } from './finance/format';

const norm = (s: unknown) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export interface ImportResult { valid: Omit<Transaction, 'id'>[]; errors: { line: number; msg: string }[] }
const rowSchema = z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date invalide'), amount: z.number().positive('montant doit être > 0').max(1e8, 'montant trop grand'), categoryId: z.string().min(1) });

function parseDate(v: unknown): string | null {
  if (v instanceof Date && !isNaN(+v)) return v.toISOString().slice(0, 10);
  if (typeof v === 'number' && v > 20000 && v < 80000) return new Date(Math.round((v - 25569) * 86400000)).toISOString().slice(0, 10); // numéro de série Excel
  const s = String(v ?? '').trim(); let m;
  if ((m = s.match(/^(\d{4})-(\d{2})-(\d{2})/))) return `${m[1]}-${m[2]}-${m[3]}`;
  if ((m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/))) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  return null;
}
function parseAmount(v: unknown): number | null {
  if (typeof v === 'number') return v;
  const s = String(v ?? '').replace(/\s|\u00a0|DH|MAD/gi, '').replace(',', '.'); const n = Number(s); return s === '' || isNaN(n) ? null : n;
}
/** Colonnes reconnues (insensible à la casse/accents) : date, catégorie, montant, libellé. */
export function parseTransactionRows(rows: Record<string, unknown>[], categories: BudgetCategory[]): ImportResult {
  const out: ImportResult = { valid: [], errors: [] };
  const key = (r: Record<string, unknown>, names: string[]) => Object.keys(r).find(k => names.includes(norm(k)));
  rows.forEach((r, i) => {
    const line = i + 2, kd = key(r, ['date']), kc = key(r, ['categorie', 'category']), ka = key(r, ['montant', 'amount', 'depense']), kl = key(r, ['libelle', 'label', 'description']);
    if (!kd || !kc || !ka) { out.errors.push({ line, msg: 'colonnes requises : Date, Catégorie, Montant' }); return; }
    const date = parseDate(r[kd]), amount = parseAmount(r[ka]), cat = categories.find(c => norm(c.name) === norm(r[kc]) && c.kind === 'depense');
    if (!date) return void out.errors.push({ line, msg: `date illisible « ${String(r[kd])} »` });
    if (amount === null) return void out.errors.push({ line, msg: `montant illisible « ${String(r[ka])} »` });
    if (!cat) return void out.errors.push({ line, msg: `catégorie inconnue « ${String(r[kc])} »` });
    const res = rowSchema.safeParse({ date, amount, categoryId: cat.id });
    if (!res.success) return void out.errors.push({ line, msg: res.error.issues.map(x => x.message).join(', ') });
    out.valid.push({ date, amount, categoryId: cat.id, label: kl ? String(r[kl] ?? '') : '' });
  });
  return out;
}
export async function readSheet(file: File): Promise<Record<string, unknown>[]> {
  const XLSX = await import('xlsx'); const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array', cellDates: true, raw: file.name.toLowerCase().endsWith('.csv') ? false : undefined });
  return XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '' });
}
export const appDataGuard = z.object({ version: z.number(), profile: z.any(), salary: z.any(), taxYears: z.array(z.any()), categories: z.array(z.any()), pockets: z.array(z.any()), property: z.any(), car: z.any(), planner: z.any() }).passthrough();

// ---- Chiffrement optionnel des sauvegardes (AES-GCM, clé dérivée PBKDF2) ----
const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u)), unb64 = (s: string) => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function key(pass: string, salt: Uint8Array) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt as BufferSource, iterations: 250000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
export async function encryptJson(text: string, pass: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(pass, salt), new TextEncoder().encode(text)));
  return JSON.stringify({ moneyManagerEncrypted: 1, salt: b64(salt), iv: b64(iv), data: b64(ct) });
}
export async function decryptJson(payload: string, pass: string) {
  const o = JSON.parse(payload); const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(o.iv) as BufferSource }, await key(pass, unb64(o.salt)), unb64(o.data) as BufferSource);
  return new TextDecoder().decode(pt);
}
export function download(name: string, content: BlobPart, type: string) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([content], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export async function exportXlsx(d: AppData, p: Projection) {
  const XLSX = await import('xlsx'), wb = XLSX.utils.book_new();
  const add = (n: string, rows: unknown[][]) => XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), n);
  add('Hypothèses', [['Paramètre', 'Valeur'], ['Salaire brut', d.salary.grossMonthly], ['Net déclaré', d.salary.declaredNetMonthly], ['Augmentation', d.salary.raiseRate], ['Prime annuelle', d.salary.annualBonus], ['Rendement global', d.planner.globalSavingsRate], ['Retenue intérêts', d.planner.interestTaxRate], ['Plafond endettement', d.planner.debtCeiling], ['Scénario', d.planner.scenario]]);
  add('Budget', [['Catégorie', 'Type', 'Budget mensuel'], ...d.categories.map(c => [c.name, c.kind, c.planned])]);
  add('Dépenses', [['Date', 'Catégorie', 'Montant', 'Libellé', 'Compte'], ...d.transactions.map(t => [t.date, d.categories.find(c => c.id === t.categoryId)?.name ?? '', t.amount, t.label, d.accounts.find(a => a.id === (t.accountId ?? 'banque'))?.name ?? ''])]);
  add('Comptes', [['Compte', 'Solde de départ'], ...d.accounts.map(a => [a.name, a.initialBalance])]);
  add('Mouvements', [['Date', 'Type', 'Montant', 'De', 'Vers', 'Libellé'], ...d.movements.map(m => [m.date, m.type, m.amount, m.from ?? '', m.to ?? '', m.label])]);
  add('Poches', [['Poche', 'Solde initial', 'Objectif', 'Date cible'], ...d.pockets.map(k => [k.name, k.initialBalance, k.targetAmount, k.targetDate ?? ''])]);
  add('Placements', [['Nom', 'Type', 'Montant', 'Taux', 'Début', 'Échéance'], ...d.placements.map(x => [x.name, x.kind, x.amount, x.rate, x.start, x.end ?? ''])]);
  add('Trésorerie', [['Mois', 'Net', 'Prime', 'Dépenses', 'Versements', 'Crédits', 'Épargne disponible', 'Réserve', 'Patrimoine', 'Événements'], ...p.rows.map(r => [r.month, Math.round(r.net), Math.round(r.bonus), Math.round(r.expenses), Math.round(r.contributions + r.flexAdjust), Math.round(r.debtService), Math.round(r.liquid), Math.round(r.reserve), Math.round(r.wealth), r.events.join(' | ')])]);
  add('Crédits', [['Élément', 'Valeur'], ['Crédit immobilier estimé', Math.round(p.mortgage)], ['Mensualité immobilière', Math.round(p.mortgagePayment)], ['Crédit auto', Math.round(p.carLoan)], ['Mensualité auto', Math.round(p.carPaymentMonthly)], ['Endettement à la demande', p.dtiAtRequest], ['Endettement maximal', p.peakDti]]);
  const { writeFile } = XLSX; writeFile(wb, `money-manager-${new Date().toISOString().slice(0, 10)}.xlsx`);
}
export async function exportPdf(d: AppData, p: Projection) {
  const { jsPDF } = await import('jspdf'), autoTable = (await import('jspdf-autotable')).default;
  const doc = new jsPDF(); const f = (n: number) => fmtMAD(n).replace(/\u202f|\u00a0/g, ' ');
  doc.setFontSize(18); doc.text('MoneyManager — Synthèse financière', 14, 18); doc.setFontSize(9); doc.text(`Édité le ${new Date().toLocaleDateString('fr-FR')} • scénario ${d.planner.scenario} • montants estimés ou prévisionnels, non comptables`, 14, 25);
  const r0 = p.rows[0], r1 = p.rows.at(-1)!;
  autoTable(doc, { startY: 30, head: [['Indicateur', 'Valeur']], body: [['Net mensuel', f(r0.net)], ['Patrimoine financier', f(r0.wealth)], ['Réserve de sécurité', f(r0.reserve)], [`Patrimoine prévu ${r1.month}`, f(r1.wealth)], ['Apport à la dernière échéance', f(p.apport)], ['Crédit immobilier estimé', f(p.mortgage)], ['Mensualité immobilière', f(p.mortgagePayment)], ['Crédit auto estimé', f(p.carLoan)], ['Endettement à la demande', `${(p.dtiAtRequest * 100).toFixed(1)} %`], ['Endettement maximal', `${(p.peakDti * 100).toFixed(1)} %`]] });
  autoTable(doc, { head: [['Catégorie', 'Type', 'Budget / mois']], body: d.categories.map(c => [c.name, c.kind, f(c.planned)]) });
  autoTable(doc, { head: [['Mois', 'Net', 'Épargne dispo.', 'Événements']], body: p.rows.filter((_, i) => i % 3 === 0 || p.rows[i].events.length > 0).map(r => [r.month, f(r.net), f(r.liquid), r.events.join(', ')]), styles: { fontSize: 8 } });
  if (p.alerts.length) autoTable(doc, { head: [['Alertes']], body: p.alerts.map(a => [`${a.month} — ${a.msg}`]), styles: { fontSize: 8 } });
  doc.save(`money-manager-${new Date().toISOString().slice(0, 10)}.pdf`);
}
