import type { Month } from './types';
export const monthOf = (d: string): Month => d.slice(0, 7);
export const toIdx = (m: Month) => { const [y, mm] = m.split('-').map(Number); return y * 12 + (mm - 1); };
export const fromIdx = (i: number): Month => `${Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, '0')}`;
export const addMonths = (m: Month, n: number): Month => fromIdx(toIdx(m) + n);
export const diffMonths = (a: Month, b: Month) => toIdx(b) - toIdx(a);
export const monthRange = (a: Month, b: Month): Month[] => { const r: Month[] = []; for (let i = toIdx(a); i <= toIdx(b); i++) r.push(fromIdx(i)); return r; };
export const yearOf = (m: Month) => Number(m.slice(0, 4));
export const todayMonth = (): Month => new Date().toISOString().slice(0, 7);
