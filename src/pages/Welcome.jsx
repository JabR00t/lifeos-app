/* Page de bienvenue : présentation de LifeOS et de ses cinq piliers */
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight, Check, Lock, Sun, Moon as MoonIcon, Timer, Droplets, BookOpen, Sparkles } from 'lucide-react'
import Logo from '../components/layout/Logo'
import { NAV } from '../lib/nav'
import { useSettings } from '../store'
import { QUOTES } from '../data/content'
import { dayNumber } from '../lib/date'
import { Ring, cx } from '../components/ui'

const PILLARS = [
  { ...NAV[1], text: 'Pomodoro, tâches prioritaires et calendrier des échéances.', items: ['Minuteur 25 / 5', 'Tâches et priorités', 'Calendrier mensuel'] },
  { ...NAV[2], text: 'Hydratation, sommeil et activité physique, à ton rythme.', items: ['Verres d’eau', 'Sommeil sur 7 jours', 'Séances de sport'] },
  { ...NAV[3], text: 'Ta bibliothèque, tes objectifs de lecture et ton journal.', items: ['Couvertures automatiques', 'Objectifs annuels', 'Citations favorites'] },
  { ...NAV[4], text: 'Prières du jour avec horaires réels, Coran et objectifs.', items: ['Horaires par ville', 'Pages du Coran', 'Verset du jour'] },
  { ...NAV[5], text: 'Objectifs à court et long terme, habitudes de la semaine.', items: ['Suivi des habitudes', 'Progression', 'Bilan hebdomadaire'] },
]
const ease = [0.2, 0.8, 0.2, 1]

/* Aperçu de l'application, composé de vraies mini-cartes */
function Preview() {
  const float = (d) => ({ animate: { y: [0, -6, 0] }, transition: { duration: 6, repeat: Infinity, ease: 'easeInOut', delay: d } })
  const card = 'absolute rounded-2xl border border-line bg-surface p-4 shadow-soft'
  return (
    <div className="relative mx-auto h-[420px] w-full max-w-[460px]" aria-hidden="true">
      <div className="absolute inset-6 rounded-[2.5rem] bg-accent-soft/70" />
      <motion.div {...float(0)} className={cx(card, 'left-0 top-6 w-56')}>
        <p className="flex items-center gap-2 text-[12px] text-muted"><Timer size={14} className="text-accent" />Concentration</p>
        <p className="mt-2 font-serif text-[46px] leading-none tabular-nums">24:12</p>
        <div className="mt-3 h-1.5 rounded-full bg-surface-2"><div className="h-full w-1/3 rounded-full bg-accent" /></div>
      </motion.div>
      <motion.div {...float(1.2)} className={cx(card, 'right-0 top-0 w-48')}>
        <p className="flex items-center gap-2 text-[12px] text-muted"><Droplets size={14} className="text-accent" />Hydratation</p>
        <div className="mt-3 grid grid-cols-4 gap-1.5">{Array.from({ length: 8 }, (_, i) => <span key={i} className={cx('h-7 rounded-md', i < 6 ? 'bg-accent/70' : 'bg-surface-2')} />)}</div>
        <p className="mt-2 text-[12px] text-ink-2">6 / 8 verres</p>
      </motion.div>
      <motion.div {...float(2.1)} className={cx(card, 'bottom-10 left-8 flex w-60 items-center gap-4')}>
        <Ring value={68} size={76} stroke={7}><span className="font-serif text-[20px]">68%</span></Ring>
        <div><p className="text-[12px] text-muted">Lecture</p><p className="font-medium leading-tight">Atomic Habits</p><p className="text-[12px] text-muted">210 / 320 pages</p></div>
      </motion.div>
      <motion.div {...float(0.6)} className={cx(card, 'bottom-0 right-2 w-52')}>
        <p className="flex items-center gap-2 text-[12px] text-muted"><Sparkles size={14} className="text-accent" />Habitudes</p>
        <div className="mt-3 flex gap-1.5">{[1, 1, 0, 1, 1, 1, 0].map((v, i) => <span key={i} className={cx('grid size-6 place-items-center rounded-md', v ? 'bg-accent text-accent-ink' : 'border border-line')}>{v ? <Check size={12} strokeWidth={3} /> : null}</span>)}</div>
      </motion.div>
    </div>
  )
}

export default function Welcome() {
  const { theme, setTheme } = useSettings()
  const isDark = theme === 'dark' || (theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches)
  const q = QUOTES[dayNumber() % QUOTES.length]
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Logo />
        <div className="flex items-center gap-2">
          <button onClick={() => setTheme(isDark ? 'light' : 'dark')} aria-label={isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
            className="grid size-10 place-items-center rounded-xl border border-line bg-surface text-ink-2 transition hover:text-accent">{isDark ? <Sun size={17} /> : <MoonIcon size={17} />}</button>
          <Link to="/app" className="hidden h-10 items-center rounded-xl border border-line bg-surface px-4 text-[14px] font-medium transition hover:border-accent/50 sm:inline-flex">Ouvrir l’app</Link>
        </div>
      </header>

      {/* Héros */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-8 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:pt-16">
        <div>
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-[12.5px] font-medium text-ink-2">
            <span className="size-1.5 rounded-full bg-accent" />Ton carnet de vie, au même endroit
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.05, ease }}
            className="font-serif text-[54px] leading-[1] tracking-[-.015em] sm:text-[76px]">
            Une vie équilibrée,<br /><em className="text-accent">cinq piliers.</em>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.12, ease }}
            className="mt-6 max-w-lg text-[17px] leading-relaxed text-ink-2">
            Études, santé, lecture, spiritualité et développement personnel : LifeOS réunit tes objectifs du quotidien dans une interface calme, pensée pour avancer un pas à la fois.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2, ease }} className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/app" className="group inline-flex h-12 items-center gap-2 rounded-2xl bg-accent px-6 text-[15px] font-medium text-accent-ink shadow-sm transition hover:bg-accent-strong">
              Commencer <ArrowRight size={18} className="transition group-hover:translate-x-1" />
            </Link>
            <a href="#piliers" onClick={(e) => { e.preventDefault(); document.getElementById('piliers')?.scrollIntoView({ behavior: 'smooth' }) }}
              className="inline-flex h-12 items-center rounded-2xl px-5 text-[15px] font-medium text-ink-2 transition hover:bg-surface-2 hover:text-ink">Découvrir les piliers</a>
          </motion.div>
          <p className="mt-6 flex items-center gap-2 text-[13px] text-muted"><Lock size={14} />Aucune inscription · tes données restent sur ton appareil</p>
        </div>
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.15, ease }}><Preview /></motion.div>
      </section>

      {/* Piliers */}
      <section id="piliers" className="border-t border-line bg-surface/50 py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="text-[13px] font-medium text-accent">Les cinq piliers</p>
          <h2 className="mt-2 max-w-2xl font-serif text-[40px] leading-tight sm:text-[48px]">Tout ce qui compte, sans rien de superflu.</h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PILLARS.map((p, i) => (
              <motion.div key={p.to} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.5, delay: i * 0.06, ease }}>
                <Link to={p.to} className="group flex h-full flex-col rounded-[var(--radius-card)] border border-line bg-surface p-6 shadow-soft transition hover:-translate-y-1 hover:border-accent/40">
                  <span className="grid size-11 place-items-center rounded-xl bg-accent-soft text-accent"><p.icon size={20} strokeWidth={1.9} /></span>
                  <h3 className="mt-5 text-[18px] font-semibold">{p.label}</h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-ink-2">{p.text}</p>
                  <ul className="mt-4 space-y-1.5">{p.items.map((x) => <li key={x} className="flex items-center gap-2 text-[13px] text-muted"><Check size={14} className="text-accent" />{x}</li>)}</ul>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-accent">Ouvrir <ArrowRight size={15} className="transition group-hover:translate-x-1" /></span>
                </Link>
              </motion.div>
            ))}
            <motion.div initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.5, delay: 0.3, ease }}
              className="flex flex-col justify-between rounded-[var(--radius-card)] bg-accent p-6 text-accent-ink">
              <BookOpen size={22} />
              <div className="mt-8">
                <p className="font-serif text-[28px] leading-snug">« {q.text} »</p>
                <p className="mt-3 text-[13px] opacity-80">{q.source} · citation du jour</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-8 text-[13px] text-muted sm:px-8">
        <span>LifeOS · Ton bien-être, notre priorité</span>
        <Link to="/app" className="font-medium text-accent hover:underline">Ouvrir le tableau de bord →</Link>
      </footer>
    </div>
  )
}
