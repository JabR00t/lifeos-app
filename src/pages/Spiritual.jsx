/* Spiritualité : prières du jour (horaires réels par ville), lecture du Coran, objectifs et verset */
import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { MoonStar, BookOpenText, Target, Plus, Minus, Pencil, RefreshCw, MapPin, Clock, Sparkles } from 'lucide-react'
import PageHeader from '../components/layout/PageHeader'
import { Card, Button, IconButton, Stat, Empty, Modal, Field, Bars, Check2, CheckMark, Badge, ConfirmButton, Progress, toast, cx } from '../components/ui'
import { useSpiritual, PRAYERS } from '../store'
import { NAV } from '../lib/nav'
import { todayKey, lastDays, weekdayShort } from '../lib/date'

const CITIES = ['Casablanca', 'Rabat', 'Marrakech', 'Fès', 'Tanger', 'Agadir', 'Meknès', 'Oujda', 'Tétouan', 'Laâyoune']
/* Horaires de secours (Casablanca, 12/12/2026) si l'API est inaccessible */
const FALLBACK = { Fajr: '05:51', Dhuhr: '12:29', Asr: '15:05', Maghrib: '17:28', Isha: '18:47' }

/* Horaires du jour via l'API Aladhan, méthode officielle « Morocco » (id 21). Mis en cache pour la journée. */
function usePrayerTimes(city) {
  const [state, setState] = useState({ status: 'loading' })
  useEffect(() => {
    const k = todayKey(), cacheKey = `lifeos:prayer:${city}:${k}`
    try { const c = JSON.parse(sessionStorage.getItem(cacheKey)); if (c) { setState({ status: 'ok', ...c }); return } } catch { /* cache illisible : on recharge */ }
    const ctl = new AbortController(); setState({ status: 'loading' })
    const [y, m, d] = k.split('-')
    fetch(`https://api.aladhan.com/v1/timingsByCity/${d}-${m}-${y}?city=${encodeURIComponent(city)}&country=Morocco&method=21`, { signal: ctl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((r) => {
        if (r.code !== 200 || !r.data?.timings) throw new Error()
        const h = r.data.date?.hijri
        const data = { times: Object.fromEntries(PRAYERS.map((p) => [p.api, String(r.data.timings[p.api]).slice(0, 5)])), hijri: h ? `${h.day} ${h.month.en} ${h.year}` : '' }
        sessionStorage.setItem(cacheKey, JSON.stringify(data)); setState({ status: 'ok', ...data })
      })
      .catch((e) => { if (e?.name !== 'AbortError') setState({ status: 'fallback', times: FALLBACK }) })
    return () => ctl.abort()
  }, [city])
  return state
}

/* Verset aléatoire (arabe + traduction Hamidullah) via Al Quran Cloud */
function useVerse() {
  const [v, setV] = useState({ status: 'loading' }), [n, setN] = useState(0)
  useEffect(() => {
    const ctl = new AbortController(), id = 1 + Math.floor(Math.random() * 6236); setV({ status: 'loading' })
    const get = (ed) => fetch(`https://api.alquran.cloud/v1/ayah/${id}/${ed}`, { signal: ctl.signal }).then((r) => (r.ok ? r.json() : Promise.reject())).then((r) => { if (r.code !== 200) throw new Error(); return r.data })
    Promise.all([get('quran-uthmani'), get('fr.hamidullah').catch(() => null)])
      .then(([ar, fr]) => setV({ status: 'ok', ar: ar.text, fr: fr?.text, ref: `${ar.surah.englishName} · ${ar.surah.number}:${ar.numberInSurah}` }))
      .catch((e) => { if (e?.name !== 'AbortError') setV({ status: 'error' }) })
    return () => ctl.abort()
  }, [n])
  return [v, () => setN((x) => x + 1)]
}

function GoalModal({ goal, onClose }) {
  const { addGoal, updateGoal, removeGoal } = useSpiritual()
  const [text, setText] = useState(goal.text || '')
  const save = (e) => { e.preventDefault(); const t = text.trim(); if (!t) return; goal.id ? updateGoal(goal.id, { text: t }) : addGoal(t); toast(goal.id ? 'Objectif modifié.' : 'Objectif ajouté.'); onClose() }
  return (
    <Modal open onClose={onClose} title={goal.id ? 'Modifier l’objectif' : 'Nouvel objectif'}>
      <form onSubmit={save} className="space-y-4">
        <Field label="Objectif"><input className="field" autoFocus value={text} maxLength={120} onChange={(e) => setText(e.target.value)} placeholder="Ex : apprendre une nouvelle sourate" /></Field>
        <div className="flex flex-wrap gap-2 pt-2">
          {goal.id && <ConfirmButton onConfirm={() => { removeGoal(goal.id); toast('Objectif supprimé.'); onClose() }} />}
          <span className="flex-1" />
          <Button type="button" variant="ghost" onClick={onClose}>Annuler</Button>
          <Button type="submit">Enregistrer</Button>
        </div>
      </form>
    </Modal>
  )
}

export default function Spiritual() {
  const { city, setCity, days, goals, togglePrayer, addPages, updateGoal } = useSpiritual()
  const [edit, setEdit] = useState(null), [, tick] = useState(0)
  const k = todayKey(), day = days[k] || { prayers: {}, pages: 0 }
  const times = usePrayerTimes(city), [verse, nextVerse] = useVerse()
  const done = PRAYERS.filter((p) => day.prayers[p.key]).length
  const total = Object.values(days).reduce((a, d) => a + (d.pages || 0), 0)
  useEffect(() => { const id = setInterval(() => tick((x) => x + 1), 30000); return () => clearInterval(id) }, [])
  /* Prochaine prière de la journée */
  const now = new Date(), mins = now.getHours() * 60 + now.getMinutes()
  const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }
  const next = times.times && PRAYERS.find((p) => toMin(times.times[p.api]) > mins)
  const inText = next && (() => { const d = toMin(times.times[next.api]) - mins; return d >= 60 ? `${Math.floor(d / 60)} h ${String(d % 60).padStart(2, '0')}` : `${d} min` })()

  return (
    <>
      <PageHeader eyebrow="Foi" icon={NAV[4].icon} title="Spiritualité">Cultive ta foi, un jour à la fois.</PageHeader>
      <div className="mb-5 grid gap-3 sm:grid-cols-3 sm:gap-4">
        <Stat icon={MoonStar} label="Prières" value={`${done}/5`} hint="aujourd’hui" />
        <Stat icon={BookOpenText} label="Coran" value={day.pages} hint={`pages aujourd’hui · ${total} au total`} />
        <Stat icon={Target} label="Objectifs" value={`${goals.filter((g) => g.done).length}/${goals.length}`} hint="accomplis" />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr]">
        <div className="space-y-5">
          <Card title="Prières du jour" subtitle={times.hijri ? `${times.hijri} H` : undefined}
            action={
              <label className="relative flex items-center">
                <MapPin size={14} className="pointer-events-none absolute left-3 text-muted" />
                <select className="field h-9 w-auto py-0 pl-8 text-[13.5px]" value={city} onChange={(e) => setCity(e.target.value)} aria-label="Ville">{CITIES.map((c) => <option key={c}>{c}</option>)}</select>
              </label>
            }>
            {next && (
              <div className="mb-4 flex items-center gap-3 rounded-2xl bg-accent-soft/70 px-4 py-3">
                <Clock size={18} className="text-accent" />
                <p className="text-[14px]">Prochaine prière : <b className="font-semibold">{next.name}</b> à {times.times[next.api]} <span className="text-muted">· dans {inText}</span></p>
              </div>
            )}
            <ul className="space-y-1.5">
              {PRAYERS.map((p, i) => {
                const on = !!day.prayers[p.key], isNext = next?.key === p.key
                return (
                  <motion.li key={p.key} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                    <button onClick={() => { togglePrayer(k, p.key); if (!on && done === 4) toast('Les cinq prières sont accomplies aujourd’hui.') }} aria-pressed={on}
                      className={cx('flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition', on ? 'border-accent/30 bg-accent-soft/50' : isNext ? 'border-sand/50 bg-sand-soft/40' : 'border-line hover:border-accent/30')}>
                      <CheckMark checked={on} />
                      <span className={cx('flex-1 text-[15px] font-medium', on && 'text-ink-2')}>{p.name}</span>
                      {isNext && <Badge tone="sand">Prochaine</Badge>}
                      <span className="font-serif text-[20px] tabular-nums text-ink-2">{times.times?.[p.api] || '··:··'}</span>
                    </button>
                  </motion.li>
                )
              })}
            </ul>
            <Progress value={done * 20} className="mt-4" />
            <p className="mt-3 text-[12px] text-muted">
              {times.status === 'fallback' ? 'Horaires indicatifs (Casablanca, 12/12/2026) : connexion indisponible. Vérifie les horaires officiels.' : `Horaires du jour pour ${city}, méthode officielle du Maroc (Aladhan).`}
            </p>
          </Card>

          <Card title="Lecture du Coran" subtitle={`${total} pages enregistrées au total`}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p><span className="font-serif text-[56px] leading-none tabular-nums">{day.pages}</span><span className="ml-2 text-muted">pages aujourd’hui</span></p>
              <div className="flex items-center gap-2">
                <IconButton icon={Minus} label="Retirer une page" size={40} disabled={!day.pages} onClick={() => addPages(k, -1)} />
                <Button icon={Plus} onClick={() => addPages(k, 1)}>Une page</Button>
              </div>
            </div>
            <div className="mt-5"><Bars height={120} data={lastDays(7).map((d) => ({ key: d, label: weekdayShort(d), value: days[d]?.pages || 0, highlight: d === k }))} /></div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card title="Mes objectifs" action={<Button size="sm" variant="soft" icon={Plus} onClick={() => setEdit({})}>Ajouter</Button>}>
            {goals.length ? (
              <ul className="-mx-2">
                {goals.map((g) => (
                  <li key={g.id} className="group flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-surface-2/60">
                    <Check2 checked={g.done} label={g.text} onChange={() => updateGoal(g.id, { done: !g.done })} />
                    <p className={cx('min-w-0 flex-1 text-[14.5px] [overflow-wrap:anywhere]', g.done && 'text-muted line-through')}>{g.text}</p>
                    <IconButton icon={Pencil} label={`Modifier ${g.text}`} size={30} className="opacity-60 group-hover:opacity-100" onClick={() => setEdit(g)} />
                  </li>
                ))}
              </ul>
            ) : <Empty icon={Target}>Aucun objectif pour le moment.</Empty>}
          </Card>

          <Card title="Un verset" action={<IconButton icon={RefreshCw} label="Autre verset" onClick={nextVerse} />}>
            {verse.status === 'loading' && <div className="space-y-2" aria-label="Chargement"><div className="h-20 animate-pulse rounded-2xl bg-surface-2" /><div className="h-4 w-2/3 animate-pulse rounded bg-surface-2" /></div>}
            {verse.status === 'error' && <Empty icon={Sparkles}>Verset indisponible. Vérifie ta connexion puis réessaie.</Empty>}
            {verse.status === 'ok' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <p lang="ar" dir="rtl" className="rounded-2xl bg-accent-soft/50 px-5 py-4 text-[26px] leading-[2] [font-family:'Amiri','Scheherazade_New','Traditional_Arabic',serif]">{verse.ar}</p>
                {verse.fr && <p className="mt-4 font-serif text-[19px] leading-relaxed">{verse.fr}</p>}
                <p className="mt-3 text-[12.5px] text-muted">{verse.ref}{verse.fr ? ' · traduction du sens : M. Hamidullah' : ''}</p>
              </motion.div>
            )}
            <p className="mt-4 text-[12px] text-muted">Source : <a className="text-accent hover:underline" href="https://alquran.cloud" target="_blank" rel="noreferrer">Al Quran Cloud</a></p>
          </Card>
        </div>
      </div>
      {edit && <GoalModal goal={edit} onClose={() => setEdit(null)} />}
    </>
  )
}
