import type { AppData, AccountMovement } from './types';

export const DEFAULT_ACCOUNT = 'banque';
const accOf = (t: { accountId?: string }) => t.accountId ?? DEFAULT_ACCOUNT;

/** Solde = initial + virements reçus + transferts entrants − transferts sortants − frais − dépenses payées avec ce compte ± ajustements. */
export function accountBalances(d: Pick<AppData, 'accounts' | 'movements' | 'transactions'>): Record<string, number> {
  const b: Record<string, number> = Object.fromEntries(d.accounts.map(a => [a.id, a.initialBalance]));
  const add = (id: string | undefined, v: number) => { if (id !== undefined && id in b) b[id] += v; };
  for (const m of d.movements) {
    if (m.type === 'recu' || m.type === 'ajustement') add(m.to, m.amount);
    else if (m.type === 'transfert') { add(m.from, -m.amount); add(m.to, m.amount); }
    else if (m.type === 'frais') add(m.from, -m.amount);
  }
  for (const t of d.transactions) add(accOf(t), -t.amount);
  return b;
}
export interface StatementLine { date: string; label: string; delta: number; balance: number; kind: string; id: string; source: 'movement' | 'expense' }
/** Relevé d'un compte avec solde courant (ordre chronologique). */
export function statement(d: Pick<AppData, 'accounts' | 'movements' | 'transactions' | 'categories'>, accountId: string): StatementLine[] {
  const name = (id?: string) => d.accounts.find(a => a.id === id)?.name ?? '?';
  const lines: Omit<StatementLine, 'balance'>[] = [];
  for (const m of d.movements) {
    if (m.type === 'recu' && m.to === accountId) lines.push({ date: m.date, label: `Virement reçu — ${m.label}`, delta: m.amount, kind: 'Virement reçu', id: m.id, source: 'movement' });
    if (m.type === 'ajustement' && m.to === accountId) lines.push({ date: m.date, label: `Ajustement — ${m.label}`, delta: m.amount, kind: 'Ajustement', id: m.id, source: 'movement' });
    if (m.type === 'frais' && m.from === accountId) lines.push({ date: m.date, label: `Frais — ${m.label}`, delta: -m.amount, kind: 'Frais', id: m.id, source: 'movement' });
    if (m.type === 'transfert' && m.from === accountId) lines.push({ date: m.date, label: `Vers ${name(m.to)}${m.label ? ' — ' + m.label : ''}`, delta: -m.amount, kind: 'Transfert sortant', id: m.id, source: 'movement' });
    if (m.type === 'transfert' && m.to === accountId) lines.push({ date: m.date, label: `Depuis ${name(m.from)}${m.label ? ' — ' + m.label : ''}`, delta: m.amount, kind: 'Transfert entrant', id: m.id, source: 'movement' });
  }
  for (const t of d.transactions) if (accOf(t) === accountId) lines.push({ date: t.date, label: `${d.categories.find(c => c.id === t.categoryId)?.name ?? 'Dépense'}${t.label ? ' — ' + t.label : ''}`, delta: -t.amount, kind: 'Dépense', id: t.id, source: 'expense' });
  lines.sort((a, b) => a.date.localeCompare(b.date));
  let bal = d.accounts.find(a => a.id === accountId)?.initialBalance ?? 0;
  return lines.map(l => ({ ...l, balance: (bal += l.delta) }));
}
/** Contrôle d'une saisie de mouvement ; retourne un message d'erreur ou null. */
export function validateMovement(d: Pick<AppData, 'accounts'>, m: Omit<AccountMovement, 'id'>): string | null {
  const ok = (id?: string) => !!id && d.accounts.some(a => a.id === id);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(m.date)) return 'Date invalide.';
  if (!isFinite(m.amount) || m.amount === 0) return 'Le montant doit être différent de zéro.';
  if (m.type !== 'ajustement' && m.amount < 0) return 'Le montant doit être positif.';
  if (m.type === 'transfert') { if (!ok(m.from) || !ok(m.to)) return 'Choisissez le compte source et le compte destination.'; if (m.from === m.to) return 'La source et la destination doivent être différentes.'; }
  if ((m.type === 'recu' || m.type === 'ajustement') && !ok(m.to)) return 'Choisissez le compte concerné.';
  if (m.type === 'frais' && !ok(m.from)) return 'Choisissez le compte concerné.';
  return null;
}
