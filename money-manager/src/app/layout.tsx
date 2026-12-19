import type { Metadata } from 'next';
import './globals.css';
import { Shell } from '@/components/Shell';
export const metadata: Metadata = { title: 'MoneyManager — Pilotage financier personnel', description: 'Application locale de gestion financière personnelle (Maroc, MAD).' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="fr"><body><Shell>{children}</Shell></body></html>;
}
