/* Santé & Bien-être : hydratation, sommeil et activité physique (suivi manuel) */
import { useState } from 'react'
import { motion } from 'motion/react'
import { Droplets, MoonStar, Footprints, Plus, Minus, Pencil, Leaf, Activity } from 'lucide-react'
import PageHeader from '../components/layout/PageHeader'
import { Card, Button, IconButton, Segmented, Stat, Empty, Modal, Field, Bars, ConfirmButton, Progress, toast, cx } from '../components/ui'
import { useHealth, dayOf } from '../store'
import { NAV } from '../lib/nav'
import { todayKey, lastDays, weekdayShort, fmtShort, fmtLong, minutesToText, dayNumber, isValidKey } from '../lib/date'
import { HEALTH_TIPS } from '../data/content'

const QUALITY = [{ value: 'poor', label: 'Mauvaise' }, { value: 'fair', label: 'Moyenne' }, { value: 'good', label: 'Bonne' }, { value: 'great', label: 'Très bonne' }]

function Glass({ filled, n, onClick }) {
  return (
    <button onClick={onClick} aria-pressed={filled} aria-label={`${n} verre${n > 1 ? 's' : ''}`}
      className={cx('group flex flex-col items-center gap-1 rounded-xl py-2 transition hover:bg-surface-2', filled ? 'text-accent' : 'text-muted')}>
      <svg viewBox="0 0 32 42" className="h-10 w-8" aria-hidden="true">
        <motion.path d="M7.5 18H24.5L22 37H10Z" fill="currentColor" initial={false} animate={{ opacity: filled ? 0.55 : 0 }} transition={{ duration: 0.3 }} />
        <path d="M4 5H28L24 39H8Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
      <span className="text-[10.5px] tabular-nums">{n}</span>
    </button>
  )
}

function SportModal({ sport, onClose }) {
  const { addSport, updateSport, removeSport } = useHealth()
  const [name, setName] = useState(sport.name || ''), [minutes, setMinutes] = useState(sport.minutes || ''), [date, setDate] = useState(sport.date || todayKey())
  const save = (e) => {
    e.preventDefault(); const n = name.trim(), m = parseInt(minutes, 10)
    if (!n || !(m >= 1 && m <= 1440) || !isValidKey(date) || date > todayKey()) return
    sport.id ? updateSport(sport.id, { name: n, minutes: m, date }) : addSport({ name: n, minutes: m, date })
    toast(sport.id ? 'Séance modifiée.' : 'Séance enregistrée, bravo !'); onClose()
  }
  return (
    <Modal open onClose={onClose} title={sport.id ? 'Modifier la séance' : 'Nouvelle séance'}>
      <form onSubmit={save} className="space-y-4">
        <Field label="Activité"><input className="field" autoFocus value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="Ex : marche, course, vélo, yoga" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Durée (minutes)"><input className="field" type="number" min={1} max={1440} required value={minutes} onChange={(e) => setMinutes(e.target.value)} /></Field>
          <Field label="Date"><input className="field" type="date" max={todayKey()} required value={date} onChange={(e) => setDate(e.target.value)} /></Field>
        </div>
        <div className="flex flex-wrap gap-2 pt-2">
          {sport.id && <ConfirmButton onConfirm={() => { removeSport(sport.id); toast('Séance supprimée.'); onClose() }} />}
          <span className="flex-1" />
          <Button type="button" variant="ghost" onClick={onClose}>Annuler</Button>
          <Button type="submit">Enregistrer</Button>
        </div>
      </form>
    </Modal>
  )
}

export default function Health() {
  const { days, waterGoal, sports, patchDay, setWaterGoal } = useHealth()
  const [edit, setEdit] = useState(null)
  const k = todayKey(), d = dayOf(days, k), week = lastDays(7)
  const setWater = (w) => { const v = Math.max(0, Math.min(99, w)); patchDay(k, { water: v }); if (d.water < waterGoal && v >= waterGoal) toast('Objectif d’hydratation atteint !') }
  const sleepVals = week.map((x) => dayOf(days, x).sleep).filter((v) => typeof v === 'number')
  const avgSleep = sleepVals.length ? Math.round(sleepVals.reduce((a, b) => a + b, 0) / sleepVals.length) : null
  const recent = sports.filter((s) => week.includes(s.date))
  const minutes = recent.reduce((a, s) => a + s.minutes, 0)
  const activeDays = week.filter((x) => recent.some((s) => s.date === x))
  const tip = HEALTH_TIPS[dayNumber() % HEALTH_TIPS.length]

  return (
    <>
      <PageHeader eyebrow="Équilibre" icon={NAV[2].icon} title="Santé & Bien-être">Observe tes habitudes, à ton rythme, sans pression.</PageHeader>
      <div className="mb-5 grid gap-3 sm:grid-cols-3 sm:gap-4">
        <Stat icon={Droplets} label="Hydratation" value={`${d.water}/${waterGoal}`} hint="verres aujourd’hui" />
        <Stat icon={MoonStar} label="Sommeil" value={minutesToText(d.sleep)} hint={avgSleep ? `moyenne 7 jours : ${minutesToText(avgSleep)}` : 'dernière nuit'} />
        <Stat icon={Footprints} label="Activité" value={`${minutes} min`} hint={`${activeDays.length}/7 jours actifs`} />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
        <div className="space-y-5">
          <Card title="Hydratation" subtitle="Touche un verre pour l’enregistrer">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <p><span className="font-serif text-[56px] leading-none tabular-nums">{d.water}</span><span className="ml-1 text-muted">/ {waterGoal} verres</span></p>
              <div className="flex items-center gap-2">
                <IconButton icon={Minus} label="Retirer un verre" disabled={d.water === 0} onClick={() => setWater(d.water - 1)} size={40} />
                <Button icon={Plus} onClick={() => setWater(d.water + 1)}>Un verre</Button>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-4 gap-1 sm:grid-cols-8">
              {Array.from({ length: waterGoal }, (_, i) => <Glass key={i} n={i + 1} filled={i < d.water} onClick={() => setWater(d.water === i + 1 ? i : i + 1)} />)}
            </div>
            <Progress value={(d.water / waterGoal) * 100} className="mt-3" />
            <div className="mt-4 flex items-center gap-2 text-[13px] text-ink-2">
              Objectif personnel
              <IconButton icon={Minus} label="Diminuer l’objectif" size={28} disabled={waterGoal <= 1} onClick={() => setWaterGoal(waterGoal - 1)} />
              <span className="w-6 text-center font-semibold tabular-nums">{waterGoal}</span>
              <IconButton icon={Plus} label="Augmenter l’objectif" size={28} disabled={waterGoal >= 20} onClick={() => setWaterGoal(waterGoal + 1)} />
              verres
            </div>
          </Card>

          <Card title="Sommeil" subtitle="Ta dernière nuit">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="font-serif text-[48px] leading-none tabular-nums">{minutesToText(d.sleep)}</p>
              <div className="flex items-center gap-2">
                <IconButton icon={Minus} label="Retirer 30 minutes" size={40} disabled={!d.sleep} onClick={() => patchDay(k, { sleep: Math.max(0, (d.sleep || 0) - 30) })} />
                <IconButton icon={Plus} label="Ajouter 30 minutes" size={40} disabled={d.sleep >= 1440} onClick={() => patchDay(k, { sleep: Math.min(1440, (d.sleep ?? 420) + (d.sleep == null ? 0 : 30)) })} />
                {d.sleep != null && <Button variant="ghost" size="sm" onClick={() => patchDay(k, { sleep: null, quality: '' })}>Effacer</Button>}
              </div>
            </div>
            <p className="label mt-5">Qualité ressentie</p>
            <Segmented value={d.quality} onChange={(q) => patchDay(k, { quality: q })} options={QUALITY} className="flex-wrap" />
            <div className="mt-6 flex items-center justify-between text-[13px]"><span className="font-medium">7 derniers jours</span><span className="text-muted">{avgSleep ? `Moyenne ${minutesToText(avgSleep)}` : 'Aucune donnée'}</span></div>
            <div className="mt-3">
              <Bars goal={480} format={(v) => (v / 60).toFixed(1).replace('.0', '') + 'h'}
                data={week.map((x) => ({ key: x, label: weekdayShort(x), value: dayOf(days, x).sleep || 0, highlight: x === k }))} />
            </div>
            <p className="mt-2 text-[12px] text-muted">La ligne pointillée marque 8 h, un repère et non une règle.</p>
          </Card>
        </div>

        <div className="space-y-5">
          <Card title="Activité physique" action={<Button size="sm" variant="soft" icon={Plus} onClick={() => setEdit({})}>Ajouter</Button>}>
            <div className="grid grid-cols-7 gap-1.5">
              {week.map((x) => {
                const on = activeDays.includes(x)
                return (
                  <div key={x} className="flex flex-col items-center gap-1.5" title={`${fmtLong(x)} : ${on ? 'actif' : 'aucune séance'}`}>
                    <span className={cx('text-[11px] capitalize', x === k ? 'font-semibold text-ink' : 'text-muted')}>{weekdayShort(x)}</span>
                    <motion.span initial={false} animate={{ scale: on ? 1 : 0.9 }} className={cx('grid size-9 place-items-center rounded-full', on ? 'bg-accent text-accent-ink' : 'border border-dashed border-line text-muted')}>
                      {on ? <Activity size={15} /> : <span className="size-1 rounded-full bg-current" />}
                    </motion.span>
                    <span className="text-[10.5px] text-muted">{fmtShort(x)}</span>
                  </div>
                )
              })}
            </div>
            <p className="mt-4 text-[13px] text-muted">{recent.length} séance{recent.length > 1 ? 's' : ''} cette semaine · {minutes} minutes</p>
            <div className="mt-3">
              {sports.length ? (
                <ul className="-mx-2">
                  {[...sports].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8).map((s) => (
                    <li key={s.id} className="group flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-surface-2/60">
                      <span className="grid size-9 place-items-center rounded-lg bg-accent-soft text-accent"><Footprints size={16} /></span>
                      <div className="min-w-0 flex-1"><p className="truncate text-[14.5px] font-medium">{s.name}</p><p className="text-[12px] capitalize text-muted">{fmtLong(s.date)}</p></div>
                      <span className="text-[13.5px] font-medium tabular-nums">{s.minutes} min</span>
                      <IconButton icon={Pencil} label={`Modifier ${s.name}`} size={30} className="opacity-60 group-hover:opacity-100" onClick={() => setEdit(s)} />
                    </li>
                  ))}
                </ul>
              ) : <Empty icon={Footprints}>Aucune séance enregistrée.</Empty>}
            </div>
          </Card>

          <Card className="bg-accent-soft/60">
            <p className="flex items-center gap-2 text-[13px] font-medium text-accent"><Leaf size={15} />Une idée pour aujourd’hui</p>
            <p className="mt-3 font-serif text-[28px] leading-snug">{tip}</p>
            <p className="mt-3 text-[12.5px] text-muted">À adapter à tes besoins. Ce n’est pas un conseil médical.</p>
          </Card>
        </div>
      </div>
      {edit && <SportModal sport={edit} onClose={() => setEdit(null)} />}
    </>
  )
}
