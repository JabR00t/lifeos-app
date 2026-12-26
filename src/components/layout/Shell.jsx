/* Structure de l'application : barre latérale (ordinateur), barre du haut et barre d'onglets (mobile). */
import { Suspense } from 'react'
import { NavLink, Outlet, useLocation, Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Sun, Moon as MoonIcon, MonitorSmartphone } from 'lucide-react'
import { NAV, SETTINGS } from '../../lib/nav'
import { useSettings } from '../../store'
import { cx, Toaster } from '../ui'
import Logo from './Logo'

const THEMES = [
  { value: 'light', icon: Sun, label: 'Clair' },
  { value: 'dark', icon: MoonIcon, label: 'Sombre' },
  { value: 'auto', icon: MonitorSmartphone, label: 'Automatique' },
]
function ThemeSwitch({ compact }) {
  const { theme, setTheme } = useSettings()
  if (compact) {
    const i = THEMES.findIndex((t) => t.value === theme), next = THEMES[(i + 1) % 3], Cur = THEMES[i].icon
    return (
      <button onClick={() => setTheme(next.value)} aria-label={`Thème : ${THEMES[i].label}. Passer en ${next.label.toLowerCase()}`}
        className="grid size-9 place-items-center rounded-xl border border-line bg-surface text-ink-2 transition hover:text-accent active:scale-90"><Cur size={17} /></button>
    )
  }
  return (
    <div className="flex rounded-xl bg-surface-2 p-1" role="radiogroup" aria-label="Thème">
      {THEMES.map(({ value, icon: Icon, label }) => (
        <button key={value} role="radio" aria-checked={theme === value} aria-label={label} title={label} onClick={() => setTheme(value)}
          className={cx('relative grid h-8 flex-1 place-items-center rounded-lg transition', theme === value ? 'text-ink' : 'text-muted hover:text-ink')}>
          {theme === value && <motion.span layoutId="theme-pill" className="absolute inset-0 rounded-lg bg-surface shadow-sm" transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }} />}
          <Icon size={15} className="relative" />
        </button>
      ))}
    </div>
  )
}

function SideLink({ to, label, icon: Icon, end }) {
  return (
    <NavLink to={to} end={end}
      className={({ isActive }) => cx('group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium transition',
        isActive ? 'text-ink' : 'text-muted hover:bg-surface-2 hover:text-ink')}>
      {({ isActive }) => (<>
        {isActive && <motion.span layoutId="side-active" className="absolute inset-0 rounded-xl bg-accent-soft" transition={{ type: 'spring', bounce: 0.15, duration: 0.5 }} />}
        <Icon size={18} strokeWidth={isActive ? 2.1 : 1.8} className={cx('relative shrink-0', isActive ? 'text-accent' : 'text-muted group-hover:text-ink')} />
        <span className="relative truncate">{label}</span>
      </>)}
    </NavLink>
  )
}

export default function Shell() {
  const loc = useLocation()
  const name = useSettings((s) => s.name)
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[264px_1fr]">
      {/* Barre latérale (ordinateur) */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line bg-surface/60 px-4 py-6 backdrop-blur lg:flex">
        <Link to="/" className="mb-8 px-2" aria-label="LifeOS — page d’accueil"><Logo /></Link>
        <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[.14em] text-muted">Mes piliers</p>
        <nav className="flex flex-col gap-0.5">{NAV.map((n) => <SideLink key={n.to} {...n} />)}</nav>
        <div className="mt-auto flex flex-col gap-3">
          <SideLink {...SETTINGS} />
          <ThemeSwitch />
          <div className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-[13px] font-semibold text-accent-ink">{(name || 'L').slice(0, 1).toUpperCase()}</span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-[13px] font-medium">{name || 'Mon espace'}</p>
              <p className="text-[11.5px] text-muted">Données sur cet appareil</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Barre du haut (mobile) */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-bg/85 px-4 py-3 backdrop-blur lg:hidden">
        <Link to="/" aria-label="LifeOS — page d’accueil"><Logo small /></Link>
        <div className="flex items-center gap-2">
          <ThemeSwitch compact />
          <NavLink to={SETTINGS.to} aria-label="Paramètres" className="grid size-9 place-items-center rounded-xl border border-line bg-surface text-ink-2"><SETTINGS.icon size={17} /></NavLink>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1200px] px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-14 lg:pt-10">
        <AnimatePresence mode="wait">
          <motion.div key={loc.pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
            <Suspense fallback={<div className="h-[60vh]" />}><Outlet /></Suspense>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Barre d'onglets (mobile) */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t border-line bg-surface/90 px-1 pb-[max(env(safe-area-inset-bottom),6px)] pt-1.5 backdrop-blur lg:hidden" aria-label="Piliers">
        {NAV.map(({ to, short, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => cx('flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10.5px] font-medium transition', isActive ? 'text-accent' : 'text-muted')}>
            {({ isActive }) => (<><span className={cx('grid h-7 w-12 place-items-center rounded-full transition', isActive && 'bg-accent-soft')}><Icon size={18} strokeWidth={isActive ? 2.2 : 1.8} /></span>{short}</>)}
          </NavLink>
        ))}
      </nav>
      <Toaster />
    </div>
  )
}
