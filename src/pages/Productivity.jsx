/* Productivité & Études : minuteur Pomodoro, tâches et calendrier */
import { useEffect, useMemo, useState } from 'react'
import { Play, Pause, RotateCcw, Plus, Pencil, ChevronLeft, ChevronRight, CheckCircle2, ListTodo, CalendarClock, Brain, CalendarDays } from 'lucide-react'
import PageHeader from '../components/layout/PageHeader'
import { Card, Button, IconButton, Segmented, Stat, Empty, Modal, Field, Check2, Badge, Ring, ConfirmButton, toast, cx } from '../components/ui'
import { useProductivity, FOCUS } from '../store'
import { NAV } from '../lib/nav'
import { todayKey, toKey, fromKey, fmtLong, fmtDayMonth, isValidKey, plural } from '../lib/date'

const PRIORITY = { high: { label: 'Haute', tone: 'danger' }, normal: { label: 'Normale', tone: 'sand' }, low: { label: 'Basse', tone: 'neutral' } }
const ORDER = { high: 0, normal: 1, low: 2 }
const pad = (n) => String(n).padStart(2, '0')

/* ---------- Minuteur ---------- */
function Pomodoro() {
  const { timer, startTimer, pauseTimer, resetTimer, settleTimer } = useProductivity()
  const [, tick] = useState(0)
  useEffect(() => {
    const id = setInterval(() => {
      const ended = settleTimer()
      if (ended === 'focus') toast('Session terminée. Prends une pause bien méritée.')
      if (ended === 'break') toast('Pause terminée. Prête pour la suite ?')
      tick((x) => x + 1)
    }, 250)
    return () => clearInterval(id)
  }, [settleTimer])
  const left = timer.endsAt ? Math.max(0, Math.ceil((timer.endsAt - Date.now()) / 1000)) : timer.remaining
  const total = FOCUS[timer.mode], running = !!timer.endsAt
  const label = running ? (timer.mode === 'focus' ? 'Concentration en cours' : 'Pause en cours') : left === total ? 'Prêt à commencer' : 'En pause'
  return (
    <Card title="Pomodoro" action={<Segmented value={timer.mode} onChange={(m) => m !== timer.mode && resetTimer(m)} options={[{ value: 'focus', label: 'Focus' }, { value: 'break', label: 'Pause' }]} />}>
      <div className="flex flex-col items-center py-2">
        <Ring value={((total - left) / total) * 100} size={220} stroke={10}>
          <div>
            <p className="font-serif text-[64px] leading-none tabular-nums" role="timer" aria-live="off">{pad(Math.floor(left / 60))}:{pad(left % 60)}</p>
            <p className="mt-2 text-[12.5px] text-muted">{label}</p>
          </div>
        </Ring>
        <div className="mt-6 flex items-center gap-2">
          {running
            ? <Button icon={Pause} onClick={pauseTimer} className="min-w-32">Pause</Button>
            : <Button icon={Play} onClick={startTimer} className="min-w-32">{left === total ? 'Démarrer' : 'Reprendre'}</Button>}
          <Button variant="secondary" icon={RotateCcw} onClick={() => resetTimer()}>Réinitialiser</Button>
        </div>
        <p className="mt-4 text-[12.5px] text-muted">25 minutes de focus, 5 minutes de pause. Le minuteur continue si tu changes de page.</p>
      </div>
    </Card>
  )
}

/* ---------- Tâches ---------- */
function TaskModal({ task, onClose }) {
  const { addTask, updateTask, removeTask } = useProductivity()
  const [title, setTitle] = useState(task?.title || ''), [priority, setPriority] = useState(task?.priority || 'normal')
  const save = (e) => { e.preventDefault(); const t = title.trim(); if (!t) return; task?.id ? updateTask(task.id, { title: t, priority }) : addTask(t, priority); toast(task?.id ? 'Tâche modifiée.' : 'Tâche ajoutée.'); onClose() }
  return (
    <Modal open onClose={onClose} title={task?.id ? 'Modifier la tâche' : 'Nouvelle tâche'}>
      <form onSubmit={save} className="space-y-4">
        <Field label="Tâche"><input className="field" autoFocus value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder="Ex : réviser le chapitre 3" /></Field>
        <Field label="Priorité" group>
          <div className="grid grid-cols-3 gap-2">
            {Object.entries(PRIORITY).map(([v, p]) => (
              <button type="button" key={v} onClick={() => setPriority(v)} className={cx('h-10 rounded-xl border text-[14px] font-medium transition', priority === v ? 'border-accent bg-accent-soft text-accent-strong' : 'border-line text-ink-2 hover:border-accent/40')}>{p.label}</button>
            ))}
          </div>
        </Field>
        <div className="flex flex-wrap gap-2 pt-2">
          {task?.id && <ConfirmButton onConfirm={() => { removeTask(task.id); toast('Tâche supprimée.'); onClose() }} />}
          <span className="flex-1" />
          <Button type="button" variant="ghost" onClick={onClose}>Annuler</Button>
          <Button type="submit">Enregistrer</Button>
        </div>
      </form>
    </Modal>
  )
}

function Tasks() {
  const { tasks, updateTask } = useProductivity()
  const [filter, setFilter] = useState('open'), [edit, setEdit] = useState(null)
  const list = tasks.filter((t) => (filter === 'all' ? true : filter === 'done' ? t.done : !t.done)).sort((a, b) => Number(a.done) - Number(b.done) || ORDER[a.priority] - ORDER[b.priority])
  return (
    <Card title="Mes tâches" action={<Button size="sm" variant="soft" icon={Plus} onClick={() => setEdit({})}>Ajouter</Button>}>
      <Segmented value={filter} onChange={setFilter} className="mb-4" options={[
        { value: 'open', label: 'À faire', count: tasks.filter((t) => !t.done).length },
        { value: 'done', label: 'Terminées', count: tasks.filter((t) => t.done).length },
        { value: 'all', label: 'Toutes', count: tasks.length }]} />
      {list.length ? (
        <ul className="-mx-2">
          {list.map((t) => (
            <li key={t.id} className="group flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-surface-2/60">
              <Check2 checked={t.done} label={`Terminer : ${t.title}`} onChange={() => { updateTask(t.id, { done: !t.done }); if (!t.done) toast('Bravo, une tâche de moins !') }} />
              <div className="min-w-0 flex-1">
                <p className={cx('truncate text-[14.5px]', t.done && 'text-muted line-through')}>{t.title}</p>
              </div>
              <Badge tone={PRIORITY[t.priority].tone}>{PRIORITY[t.priority].label}</Badge>
              <IconButton icon={Pencil} label={`Modifier ${t.title}`} size={30} className="opacity-60 group-hover:opacity-100" onClick={() => setEdit(t)} />
            </li>
          ))}
        </ul>
      ) : <Empty icon={ListTodo}>{filter === 'done' ? 'Aucune tâche terminée pour l’instant.' : filter === 'open' ? 'Rien à faire, profite !' : 'Ajoute ta première tâche.'}</Empty>}
      {edit && <TaskModal task={edit} onClose={() => setEdit(null)} />}
    </Card>
  )
}

/* ---------- Calendrier et échéances ---------- */
function EventModal({ ev, onClose }) {
  const { addEvent, updateEvent, removeEvent } = useProductivity()
  const [title, setTitle] = useState(ev.title || ''), [date, setDate] = useState(ev.date || todayKey()), [type, setType] = useState(ev.type || 'event')
  const save = (e) => {
    e.preventDefault(); const t = title.trim(); if (!t || !isValidKey(date)) return
    ev.id ? updateEvent(ev.id, { title: t, date, type, ...(type !== ev.type ? { done: false } : {}) }) : addEvent({ title: t, date, type })
    toast(ev.id ? 'Modification enregistrée.' : type === 'deadline' ? 'Échéance ajoutée.' : 'Événement ajouté.'); onClose(date)
  }
  return (
    <Modal open onClose={() => onClose()} title={ev.id ? 'Modifier' : type === 'deadline' ? 'Nouvelle échéance' : 'Nouvel événement'}>
      <form onSubmit={save} className="space-y-4">
        <Field label="Titre"><input className="field" autoFocus value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder="Ex : examen de réseaux" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Date"><input className="field" type="date" required value={date} onChange={(e) => setDate(e.target.value)} /></Field>
          <Field label="Type">
            <select className="field" value={type} onChange={(e) => setType(e.target.value)}><option value="event">Événement</option><option value="deadline">Échéance</option></select>
          </Field>
        </div>
        <div className="flex flex-wrap gap-2 pt-2">
          {ev.id && <ConfirmButton onConfirm={() => { removeEvent(ev.id); toast('Supprimé.'); onClose() }} />}
          <span className="flex-1" />
          <Button type="button" variant="ghost" onClick={() => onClose()}>Annuler</Button>
          <Button type="submit">Enregistrer</Button>
        </div>
      </form>
    </Modal>
  )
}

function EventRow({ e, withDate, onEdit }) {
  const updateEvent = useProductivity((s) => s.updateEvent)
  const late = e.type === 'deadline' && !e.done && e.date < todayKey()
  return (
    <li className="group flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-surface-2/60">
      {e.type === 'deadline'
        ? <Check2 checked={e.done} label={`Terminer : ${e.title}`} onChange={() => updateEvent(e.id, { done: !e.done })} />
        : <span className="grid size-[22px] shrink-0 place-items-center"><span className="size-2 rounded-full bg-accent" /></span>}
      <div className="min-w-0 flex-1">
        <p className={cx('truncate text-[14.5px]', e.done && 'text-muted line-through')}>{e.title}</p>
        <p className="text-[12px] text-muted">{withDate && <span className="capitalize">{fmtLong(e.date)} · </span>}{e.type === 'deadline' ? (e.done ? 'Terminée' : 'Échéance') : 'Événement'}</p>
      </div>
      {late && <Badge tone="danger">En retard</Badge>}
      <IconButton icon={Pencil} label={`Modifier ${e.title}`} size={30} className="opacity-60 group-hover:opacity-100" onClick={() => onEdit(e)} />
    </li>
  )
}

function Calendar({ selected, setSelected, onEdit }) {
  const events = useProductivity((s) => s.events)
  const [month, setMonth] = useState(() => { const d = fromKey(selected); return new Date(d.getFullYear(), d.getMonth(), 1) })
  const y = month.getFullYear(), m = month.getMonth(), first = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate(), today = todayKey()
  const byDay = useMemo(() => { const map = {}; events.forEach((e) => { (map[e.date] ||= []).push(e) }); return map }, [events])
  const go = (d) => setMonth(new Date(y, m + d, 1))
  /* Si la date choisie change de mois (ex : nouvel événement), le calendrier la suit */
  useEffect(() => { const d = fromKey(selected); if (d.getFullYear() !== y || d.getMonth() !== m) setMonth(new Date(d.getFullYear(), d.getMonth(), 1)) }, [selected]) // eslint-disable-line react-hooks/exhaustive-deps
  const dayEvents = byDay[selected] || []
  return (
    <Card title="Calendrier" action={<Button size="sm" variant="soft" icon={Plus} onClick={() => onEdit({ date: selected, type: 'event' })}>Ajouter</Button>}>
      <div className="mb-3 flex items-center justify-between">
        <IconButton icon={ChevronLeft} label="Mois précédent" onClick={() => go(-1)} />
        <p className="font-serif text-[24px] capitalize">{month.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</p>
        <IconButton icon={ChevronRight} label="Mois suivant" onClick={() => go(1)} />
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[11.5px] font-medium text-muted">{['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <span key={i} className="py-1">{d}</span>)}</div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: first }, (_, i) => <span key={'e' + i} />)}
        {Array.from({ length: n }, (_, i) => {
          const k = toKey(new Date(y, m, i + 1)), list = byDay[k] || [], dl = list.some((e) => e.type === 'deadline' && !e.done)
          return (
            <button key={k} onClick={() => setSelected(k)} aria-pressed={k === selected} aria-label={`${fmtLong(k)}, ${plural(list.length, 'élément')}`}
              className={cx('relative grid aspect-square place-items-center rounded-xl text-[13.5px] transition',
                k === selected ? 'bg-accent font-semibold text-accent-ink' : k === today ? 'bg-accent-soft font-semibold text-accent-strong' : 'hover:bg-surface-2')}>
              {i + 1}
              {list.length > 0 && <span className={cx('absolute bottom-1.5 size-1 rounded-full', k === selected ? 'bg-accent-ink' : dl ? 'bg-danger' : 'bg-accent')} />}
            </button>
          )
        })}
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
        <p className="text-[14px] font-medium capitalize">{fmtLong(selected)}</p>
        {selected !== today && <Button size="sm" variant="ghost" onClick={() => { setSelected(today); const d = new Date(); setMonth(new Date(d.getFullYear(), d.getMonth(), 1)) }}>Aujourd’hui</Button>}
      </div>
      {dayEvents.length ? <ul className="-mx-2 mt-2">{dayEvents.map((e) => <EventRow key={e.id} e={e} onEdit={onEdit} />)}</ul> : <p className="mt-3 text-[13.5px] text-muted">Rien de prévu ce jour-là.</p>}
    </Card>
  )
}

export default function Productivity() {
  const { tasks, events, sessions } = useProductivity()
  const [selected, setSelected] = useState(todayKey()), [edit, setEdit] = useState(null)
  const deadlines = events.filter((e) => e.type === 'deadline').sort((a, b) => Number(a.done) - Number(b.done) || a.date.localeCompare(b.date))
  const pending = deadlines.filter((e) => !e.done)
  return (
    <>
      <PageHeader eyebrow="Concentration" icon={NAV[1].icon} title="Productivité & Études">Organise tes journées et avance une tâche à la fois.</PageHeader>
      <div className="mb-5 grid gap-3 sm:grid-cols-3 sm:gap-4">
        <Stat icon={Brain} label="Sessions de focus" value={sessions[todayKey()] || 0} hint="aujourd’hui" />
        <Stat icon={CheckCircle2} label="Tâches terminées" value={`${tasks.filter((t) => t.done).length}/${tasks.length}`} hint="au total" />
        <Stat icon={CalendarClock} label="Échéances" value={pending.length} hint={pending[0] ? `Prochaine : ${fmtDayMonth(pending[0].date)}` : 'aucune en attente'} />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-5"><Pomodoro /><Tasks /></div>
        <div className="space-y-5">
          <Calendar selected={selected} setSelected={setSelected} onEdit={setEdit} />
          <Card title="Échéances" action={<Button size="sm" variant="soft" icon={Plus} onClick={() => setEdit({ date: selected, type: 'deadline' })}>Ajouter</Button>}>
            {deadlines.length ? <ul className="-mx-2">{deadlines.map((e) => <EventRow key={e.id} e={e} withDate onEdit={setEdit} />)}</ul> : <Empty icon={CalendarDays}>Aucune échéance enregistrée.</Empty>}
          </Card>
        </div>
      </div>
      {edit && <EventModal ev={edit} onClose={(d) => { setEdit(null); if (d) setSelected(d) }} />}
    </>
  )
}
