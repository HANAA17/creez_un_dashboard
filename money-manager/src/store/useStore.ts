'use client';
import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { get as idbGet, set as idbSet, del as idbDel } from 'idb-keyval';
import { useMemo } from 'react';
import type { AppData } from '@/lib/finance/types';
import { defaultData } from '@/lib/finance/defaults';
import { project } from '@/lib/finance/treasury';

export interface HistoryEntry { id: string; ts: number; label: string; snapshot: string }
interface State {
  data: AppData; history: HistoryEntry[]; theme: 'light' | 'dark'; hydrated: boolean; savedAt: number | null; selectedMonth: string;
  update: (label: string, fn: (d: AppData) => void) => void;
  replaceAll: (d: AppData, label: string) => void;
  undoTo: (id: string) => void;
  reset: () => void;
  setTheme: (t: 'light' | 'dark') => void;
  setMonth: (m: string) => void;
}
const storage: StateStorage = {
  getItem: async k => (typeof indexedDB === 'undefined' ? null : (await idbGet(k)) ?? null),
  setItem: async (k, v) => { if (typeof indexedDB !== 'undefined') await idbSet(k, v); },
  removeItem: async k => { if (typeof indexedDB !== 'undefined') await idbDel(k); },
};
const uid = () => Math.random().toString(36).slice(2, 10);
export const newId = uid;
const todayM = () => new Date().toISOString().slice(0, 7);

export const useStore = create<State>()(persist((set, get) => ({
  data: defaultData(), history: [], theme: 'light', hydrated: false, savedAt: null, selectedMonth: todayM(),
  update: (label, fn) => {
    const before = get().data, next: AppData = structuredClone(before); fn(next);
    set(s => ({ data: next, savedAt: Date.now(), history: [{ id: uid(), ts: Date.now(), label, snapshot: JSON.stringify(before) }, ...s.history].slice(0, 40) }));
  },
  replaceAll: (d, label) => set(s => ({ data: d, savedAt: Date.now(), history: [{ id: uid(), ts: Date.now(), label, snapshot: JSON.stringify(s.data) }, ...s.history].slice(0, 40) })),
  undoTo: id => { const e = get().history.find(h => h.id === id); if (e) set(s => ({ data: JSON.parse(e.snapshot), savedAt: Date.now(), history: [{ id: uid(), ts: Date.now(), label: `Annulation : ${e.label}`, snapshot: JSON.stringify(s.data) }, ...s.history.filter(h => h.id !== id)].slice(0, 40) })); },
  reset: () => set(s => ({ data: defaultData(), savedAt: Date.now(), history: [{ id: uid(), ts: Date.now(), label: 'Réinitialisation aux valeurs initiales', snapshot: JSON.stringify(s.data) }, ...s.history].slice(0, 40) })),
  setTheme: t => { set({ theme: t }); document.documentElement.classList.toggle('dark', t === 'dark'); },
  setMonth: m => set({ selectedMonth: m }),
}), {
  name: 'money-manager-v1', storage: createJSONStorage(() => storage), version: 5,
  // v5 : 1er paiement immobilier en 3 versements ; v4 : indemnité gasoil en espèces + prime déc. 2026 ; v3 : prime en décembre (bulletins 2025) ; v2 : paramètres salariaux recalés sur les bulletins de paie 2026 (CIMR/mutuelle salariales, brut réel)
  migrate: (st: unknown, v: number) => { const o = st as { data?: AppData };
    if (v < 5 && o?.data?.property) { const ps = o.data.property.payments; const p1 = ps.find(p => p.id === 'p1'); if (p1 && p1.amount === 520000 && p1.date === '2027-08') o.data.property.payments = [...defaultData().property.payments.slice(0, 3), ...ps.filter(p => p.id !== 'p1')]; } if (v < 4 && o?.data) { const def = defaultData(); o.data.salary = { ...def.salary, annualBonus: def.salary.annualBonus }; if (!o.data.extraIncomes?.some(x => x.id === 'prime-2026')) o.data.extraIncomes = [...(o.data.extraIncomes ?? []), ...def.extraIncomes]; o.data.statuses = { ...o.data.statuses, ...def.statuses }; } return o as State; },
  partialize: s => ({ data: s.data, history: s.history, theme: s.theme }),
  merge: (persisted, current) => {
    const p = persisted as Partial<State> | undefined; if (!p?.data) return current;
    const def = defaultData(); return { ...current, ...p, data: { ...def, ...p.data, salary: { ...def.salary, ...p.data.salary }, planner: { ...def.planner, ...p.data.planner } } };
  },
  onRehydrateStorage: () => s => { if (s) { useStore.setState({ hydrated: true }); if (typeof document !== 'undefined') document.documentElement.classList.toggle('dark', s.theme === 'dark'); } else useStore.setState({ hydrated: true }); },
}));

export const useData = () => useStore(s => s.data);
export function useProjection() {
  const data = useData();
  return useMemo(() => project(data), [data]);
}
