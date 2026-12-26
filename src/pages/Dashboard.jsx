/* Tableau de bord : la journée en un coup d'œil, calculée à partir des données de chaque pilier */
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowUpRight, CalendarClock, Flag, Quote, Leaf } from 'lucide-react'
import PageHeader from '../components/layout/PageHeader'
import { Card, Ring, Progress, Empty, Badge, cx } from '../components/ui'
import { NAV } from '../lib/nav'
import { useSettings, useProductivity, useHealth, useReading, useSpiritual, useGrowth, dayOf, PRAYERS } from '../store'
import { todayKey, fmtFull, fmtDayMonth, greeting, dayNumber, addDays } from '../lib/date'
import { QUOTES, HEALTH_TIPS } from '../data/content'

export default function Dashboard() {
  const name = useSettings((s) => s.name)
  const prod = useProductivity(), health = useHealth(), reading = useReading(), spi = useSpiritual(), growth = useGrowth()
  const k = todayKey()
  const water = dayOf(health.days, k).water
  const pages = reading.log[k] || 0
  const prayers = PRAYERS.filter((p) => spi.days[k]?.prayers?.[p.key]).length
  const habitsDone = growth.habits.filter((h) => h.days[k]).length
  const tasksDone = prod.tasks.filter((t) => t.done).length
  const sessions = prod.sessions[k] || 0

  /* Chaque indicateur du jour, avec son objectif réel */
  const tiles = [
    { nav: NAV[1], label: 'Tâches terminées', value: `${tasksDone}/${prod.tasks.length}`, pct: prod.tasks.length ? (tasksDone / prod.tasks.length) * 100 : 0, hint: `${sessions} session${sessions > 1 ? 's' : ''} de concentration` },
    { nav: NAV[2], label: 'Hydratation', value: `${water}/${health.waterGoal}`, pct: (water / health.waterGoal) * 100, hint: 'verres aujourd’hui' },
    { nav: NAV[3], label: 'Lecture', value: `${pages}/${reading.dailyGoal}`, pct: (pages / reading.dailyGoal) * 100, hint: 'pages aujourd’hui' },
    { nav: NAV[4], label: 'Prières', value: `${prayers}/5`, pct: (prayers / 5) * 100, hint: 'accomplies aujourd’hui' },
    { nav: NAV[5], label: 'Habitudes', value: `${habitsDone}/${growth.habits.length}`, pct: growth.habits.length ? (habitsDone / growth.habits.length) * 100 : 0, hint: 'cochées aujourd’hui' },
  ]
  const score = Math.round(tiles.reduce((a, t) => a + Math.min(100, t.pct), 0) / tiles.length)
  const deadlines = prod.events.filter((e) => e.type === 'deadline' && !e.done).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4)
  const priority = prod.tasks.filter((t) => !t.done).sort((a, b) => ({ high: 0, normal: 1, low: 2 }[a.priority] - { high: 0, normal: 1, low: 2 }[b.priority])).slice(0, 4)
  const quote = QUOTES[dayNumber() % QUOTES.length], tip = HEALTH_TIPS[dayNumber() % HEALTH_TIPS.length]
  const msg = score >= 80 ? 'Une très belle journée, bravo.' : score >= 50 ? 'Tu es sur la bonne voie, continue.' : score > 0 ? 'Chaque petit pas compte.' : 'Ta journée commence, choisis un premier pas.'

  return (
    <>
      <PageHeader eyebrow={<span className="capitalize">{fmtFull(k)}</span>} title={`${greeting()}${name ? `, ${name}` : ''}`}>
        Voici où tu en es aujourd’hui dans tes cinq piliers.
      </PageHeader>

      {/* Indicateurs du jour */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        {tiles.map((t, i) => (
          <motion.div key={t.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05, duration: 0.4 }} className={cx(i === 4 && 'col-span-2 lg:col-span-1')}>
            <Link to={t.nav.to} className="group flex h-full flex-col rounded-[var(--radius-card)] border border-line bg-surface p-4 shadow-soft transition hover:-translate-y-0.5 hover:border-accent/40 sm:p-5">
              <div className="flex items-center justify-between">
                <span className="grid size-9 place-items-center rounded-lg bg-accent-soft text-accent"><t.nav.icon size={17} strokeWidth={1.9} /></span>
                <ArrowUpRight size={16} className="text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
              </div>
              <p className="mt-4 text-[12.5px] text-muted">{t.label}</p>
              <p className="font-serif text-[32px] leading-none tabular-nums">{t.value}</p>
              <Progress value={t.pct} className="mt-3 h-1.5" />
              <p className="mt-2 text-[12px] text-muted">{t.hint}</p>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        {/* Score de la journée */}
        <Card title="Ta journée" subtitle="Moyenne de tes cinq indicateurs du jour">
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
            <Ring value={score} size={150} stroke={12}>
              <div><p className="font-serif text-[40px] leading-none">{score}%</p><p className="mt-1 text-[11.5px] text-muted">équilibre</p></div>
            </Ring>
            <div className="w-full flex-1 space-y-3">
              <p className="text-[15px] font-medium">{msg}</p>
              {tiles.map((t) => (
                <div key={t.label} className="grid grid-cols-[110px_1fr_42px] items-center gap-3 text-[13px]">
                  <span className="truncate text-ink-2">{t.nav.short}</span>
                  <Progress value={t.pct} className="h-1.5" />
                  <span className="text-right tabular-nums text-muted">{Math.min(100, Math.round(t.pct))}%</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Échéances et priorités */}
        <Card title="À venir" action={<Link to="/app/productivite" className="text-[13px] font-medium text-accent hover:underline">Calendrier</Link>}>
          <h3 className="mb-2 flex items-center gap-2 text-[13px] font-medium text-muted"><CalendarClock size={15} />Échéances</h3>
          {deadlines.length ? (
            <ul className="mb-5 space-y-2">
              {deadlines.map((e) => {
                const late = e.date < k, soon = e.date <= addDays(k, 2)
                return (
                  <li key={e.id} className="flex items-center justify-between gap-3 rounded-xl bg-surface-2/60 px-3.5 py-2.5">
                    <span className="truncate text-[14px] font-medium">{e.title}</span>
                    <Badge tone={late ? 'danger' : soon ? 'sand' : 'neutral'}>{late ? 'En retard' : e.date === k ? 'Aujourd’hui' : fmtDayMonth(e.date)}</Badge>
                  </li>
                )
              })}
            </ul>
          ) : <div className="mb-5"><Empty>Aucune échéance à venir.</Empty></div>}
          <h3 className="mb-2 flex items-center gap-2 text-[13px] font-medium text-muted"><Flag size={15} />Tâches prioritaires</h3>
          {priority.length ? (
            <ul className="space-y-1.5">
              {priority.map((t) => (
                <li key={t.id} className="flex items-center gap-3 text-[14px]">
                  <span className={cx('size-2 shrink-0 rounded-full', t.priority === 'high' ? 'bg-danger' : t.priority === 'normal' ? 'bg-sand' : 'bg-muted/50')} />
                  <span className="truncate">{t.title}</span>
                </li>
              ))}
            </ul>
          ) : <Empty>Toutes tes tâches sont terminées.</Empty>}
        </Card>
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <Card className="bg-accent-soft/60">
          <Quote size={22} className="text-accent" />
          <p className="mt-3 font-serif text-[28px] leading-snug">{quote.text}</p>
          <p className="mt-2 text-[13px] text-muted">{quote.source} · citation du jour</p>
        </Card>
        <Card>
          <p className="flex items-center gap-2 text-[13px] font-medium text-accent"><Leaf size={15} />Conseil bien-être</p>
          <p className="mt-3 text-[17px] leading-relaxed">{tip}</p>
          <p className="mt-2 text-[12.5px] text-muted">Une idée à adapter à tes envies, pas une recommandation médicale.</p>
        </Card>
      </div>
    </>
  )
}
