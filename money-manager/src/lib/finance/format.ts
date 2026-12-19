const nf = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const fmtMAD = (v: number, decimals = false) => `${(decimals ? nf2 : nf).format(Math.round((decimals ? v * 100 : v)) / (decimals ? 100 : 1) || 0)} DH`;
export const fmtNum = (v: number) => nf.format(Math.round(v));
export const fmtPct = (v: number, d = 1) => `${(v * 100).toFixed(d).replace('.', ',')} %`;
export const fmtDate = (iso: string) => { const [y, m, d] = iso.split('-'); return d ? `${d}/${m}/${y}` : `${m}/${y}`; };
const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
export const fmtMonth = (m: string) => { const [y, mm] = m.split('-'); return `${MONTHS[Number(mm) - 1]} ${y}`; };
export const fmtMonthShort = (m: string) => { const [y, mm] = m.split('-'); return `${MONTHS[Number(mm) - 1]} ${y.slice(2)}`; };
