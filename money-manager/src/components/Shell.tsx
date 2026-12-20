'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { LayoutDashboard, Wallet, PiggyBank, Home, Car, Landmark, SlidersHorizontal, Settings2, Database, Moon, Sun, Menu, X, Receipt, Check, Banknote } from 'lucide-react';
import clsx from 'clsx';
import { useStore } from '@/store/useStore';

const NAV = [
  { href: '/', label: 'Tableau de bord', icon: LayoutDashboard }, { href: '/revenus', label: 'Salaire & revenus', icon: Wallet },
  { href: '/budget', label: 'Budget mensuel', icon: Receipt }, { href: '/comptes', label: 'Comptes & espèces', icon: Banknote }, { href: '/epargne', label: 'Épargne & placements', icon: PiggyBank },
  { href: '/immobilier', label: 'Projet Moubina', icon: Home }, { href: '/auto', label: 'Projet Boreal', icon: Car },
  { href: '/credits', label: 'Crédits & endettement', icon: Landmark }, { href: '/planificateur', label: 'Planificateur', icon: SlidersHorizontal },
  { href: '/hypotheses', label: 'Hypothèses', icon: Settings2 }, { href: '/donnees', label: 'Données & sauvegarde', icon: Database },
];
export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname(), [open, setOpen] = useState(false);
  const theme = useStore(s => s.theme), setTheme = useStore(s => s.setTheme), hydrated = useStore(s => s.hydrated), savedAt = useStore(s => s.savedAt);
  const scenario = useStore(s => s.data.planner.scenario), update = useStore(s => s.update);
  useEffect(() => setOpen(false), [path]);
  const nav = (
    <nav className="flex flex-col gap-1 p-3">
      {NAV.map(n => { const active = n.href === '/' ? path === '/' : path.startsWith(n.href); return (
        <Link key={n.href} href={n.href} className={clsx('flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition', active ? 'bg-white/15 text-white' : 'text-navy-100/80 hover:bg-white/10 hover:text-white')}><n.icon size={18} />{n.label}</Link>); })}
    </nav>
  );
  return (
    <div className="min-h-screen lg:flex">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-navy-900 lg:flex dark:bg-navy-950 dark:border-r dark:border-white/10">
        <div className="px-6 py-5 text-lg font-bold text-white">Money<span className="text-emerald-400">Manager</span><div className="text-[11px] font-normal text-navy-300">Pilotage financier • Maroc</div></div>{nav}
        <div className="mt-auto p-4 text-[11px] text-navy-300">Données stockées localement sur cet appareil. Aucun envoi sur Internet.</div>
      </aside>
      {open && <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setOpen(false)}><aside className="h-full w-64 bg-navy-900" onClick={e => e.stopPropagation()}><div className="flex items-center justify-between px-6 py-5 text-lg font-bold text-white">MoneyManager<button onClick={() => setOpen(false)}><X /></button></div>{nav}</aside></div>}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-200 bg-white/80 px-4 py-3 backdrop-blur dark:border-white/10 dark:bg-navy-950/80">
          <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Menu"><Menu /></button>
          <div className="ml-auto flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-slate-500">Scénario
              <select className="inp !w-auto !py-1" value={scenario} onChange={e => update('Changement de scénario', d => { d.planner.scenario = e.target.value as typeof scenario; })}>
                <option value="prudent">Prudent</option><option value="central">Central</option><option value="optimiste">Optimiste</option></select></label>
            <span className="hidden items-center gap-1 text-xs text-slate-400 sm:flex"><Check size={14} className="text-pos" />{savedAt ? `Enregistré ${new Date(savedAt).toLocaleTimeString('fr-FR')}` : 'Sauvegarde automatique'}</span>
            <button className="btn-ghost !px-2.5" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Thème">{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}</button>
          </div>
        </header>
        <main className="mx-auto max-w-7xl p-4 sm:p-6">{hydrated ? children : <p className="text-sm text-slate-500">Chargement de vos données…</p>}</main>
      </div>
    </div>
  );
}
