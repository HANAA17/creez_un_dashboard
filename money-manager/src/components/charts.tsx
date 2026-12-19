'use client';
import { ResponsiveContainer, CartesianGrid, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { fmtMAD, fmtNum } from '@/lib/finance/format';
export const axis = { stroke: '#94a3b8', fontSize: 11, tickLine: false, axisLine: false } as const;
export const tipStyle = { borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 };
export const money = (v: unknown) => fmtMAD(Number(v));
export const kfmt = (v: number) => Math.abs(v) >= 1e6 ? `${(v / 1e6).toFixed(1)} M` : Math.abs(v) >= 1e3 ? `${fmtNum(v / 1e3)} k` : String(v);
export { ResponsiveContainer, CartesianGrid, XAxis, YAxis, Tooltip, Legend };
