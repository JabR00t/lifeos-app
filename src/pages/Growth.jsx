/* Développement personnel : objectifs, habitudes de la semaine, bilan et progression */
import { useState } from 'react'
import { motion } from 'motion/react'
import { Flag, Repeat, CalendarCheck, TrendingUp, Plus, Pencil, Check, Sprout } from 'lucide-react'
import PageHeader from '../components/layout/PageHeader'
import { Card, Button, IconButton, Segmented, Stat, Empty, Modal, Field, Bars, Ring, Progress, ConfirmButton, toast, cx } from '../components/ui'
import { useGrowth } from '../store'
import { NAV } from '../lib/nav'
import { ICONS, iconOf } from '../lib/icons'
import { todayKey, weekOf, weekdayShort, weekdayLetter, fmtLong } from '../lib/date'

function IconPicker({ value, onChange }) {
  return (
    <div className="grid grid-cols-6 gap-2 sm:grid-cols-9">
      {Object.entries(ICONS).map(([k, I]) => (
        <button type="button" key={k} onClick={() => onChange(k)} aria-label={k} aria-pressed={value === k}
          className={cx('grid aspect-square place-items-center rounded-xl border transition', value === k ? 'border-accent bg-accent-soft text-accent' : 'border-line text-muted hover:text-ink')}><I size={17} /></button>
      ))}
    </div>
  )
}

function GoalModal({ goal, onClose }) {
  const { saveGoal, removeGoal } = useGrowth()
  const [f, setF] = useState({ title: '', term: 'short', icon: 'sprout', progress: 0, ...goal })
  const save = (e) => { e.preventDefault(); if (!f.title.trim()) return; saveGoal({ ...f, title: f.title.trim(), progress: Number(f.progress) }); toast(f.id ? 'Objectif modifié.' : 'Objectif ajouté.'); if (Number(f.progress) === 100 && goal.progress !== 100) toast('Objectif atteint, bravo !'); onClose() }
  return (
    <Modal open onClose={onClose} title={f.id ? 'Modifier l’objectif' : 'Nouvel objectif'} width={520}>
      <form onSubmit={save} className="space-y-4">
        <Field label="Objectif"><input className="field" autoFocus value={f.title} maxLength={80} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Ex : apprendre Flutter" /></Field>
        <Field label="Horizon" group>
          <div className="grid grid-cols-2 gap-2">{[['short', 'Court terme'], ['long', 'Long terme']].map(([v, l]) => <button type="button" key={v} onClick={() => setF({ ...f, term: v })} className={cx('h-10 rounded-xl border text-[14px] font-medium transition', f.term === v ? 'border-accent bg-accent-soft text-accent-strong' : 'border-line text-ink-2')}>{l}</button>)}</div>
        </Field>
        <div><span className="label">Icône</span><IconPicker value={f.icon} onChange={(icon) => setF({ ...f, icon })} /></div>
        <Field label={<span className="flex justify-between">Progression <b className="tabular-nums text-ink">{f.progress}%</b></span>}>
          <input type="range" min={0} max={100} step={5} value={f.progress} onChange={(e) => setF({ ...f, progress: Number(e.target.value) })} className="w-full" />
        </Field>
        <div className="flex flex-wrap gap-2 pt-2">
          {f.id && <ConfirmButton onConfirm={() => { removeGoal(f.id); toast('Objectif supprimé.'); onClose() }} />}
          <span className="flex-1" />
          <Button type="button" variant="ghost" onClick={onClose}>Annuler</Button>
          <Button type="submit">Enregistrer</Button>
        </div>
      </form>
    </Modal>
  )
}

function HabitModal({ habit, onClose }) {
  const { saveHabit, removeHabit } = useGrowth()
  const [name, setName] = useState(habit.name || ''), [icon, setIcon] = useState(habit.icon || 'leaf')
  const save = (e) => { e.preventDefault(); if (!name.trim()) return; saveHabit({ ...habit, name: name.trim(), icon }); toast(habit.id ? 'Habitude modifiée.' : 'Habitude ajoutée.'); onClose() }
  return (
    <Modal open onClose={onClose} title={habit.id ? 'Modifier l’habitude' : 'Nouvelle habitude'} width={520}>
      <form onSubmit={save} className="space-y-4">
        <Field label="Habitude"><input className="field" autoFocus value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="Ex : marcher 20 minutes" /></Field>
        <div><span className="label">Icône</span><IconPicker value={icon} onChange={setIcon} /></div>
        <div className="flex flex-wrap gap-2 pt-2">
          {habit.id && <ConfirmButton onConfirm={() => { removeHabit(habit.id); toast('Habitude supprimée.'); onClose() }} />}
          <span className="flex-1" />
          <Button type="button" variant="ghost" onClick={onClose}>Annuler</Button>
          <Button type="submit">Enregistrer</Button>
        </div>
      </form>
    </Modal>
  )
}

export default function Growth() {
  const { goals, habits, toggleHabit, saveGoal } = useGrowth()
  const [term, setTerm] = useState('short'), [goalEdit, setGoalEdit] = useState(null), [habitEdit, setHabitEdit] = useState(null)
  const k = todayKey(), week = weekOf(k), past = week.filter((d) => d <= k)
  const dayScore = (d) => (habits.length ? Math.round((habits.filter((h) => h.days[d]).length / habits.length) * 10) : 0)
  const weekScore = past.length ? Math.round(past.reduce((a, d) => a + dayScore(d), 0) / past.length) : 0
  const goalAvg = goals.length ? Math.round(goals.reduce((a, g) => a + g.progress, 0) / goals.length) : 0
  const habitRate = habits.length && past.length ? Math.round((past.reduce((a, d) => a + habits.filter((h) => h.days[d]).length, 0) / (habits.length * past.length)) * 100) : 0
  const overall = goals.length ? Math.round((goalAvg + habitRate) / 2) : habitRate
  const list = goals.filter((g) => g.term === term)
  const best = [...habits].sort((a, b) => past.filter((d) => b.days[d]).length - past.filter((d) => a.days[d]).length)[0]

  return (
    <>
      <PageHeader eyebrow="Évolution" icon={NAV[5].icon} title="Développement personnel">Prends du recul sur tes objectifs et tes habitudes.</PageHeader>
      <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Stat icon={Flag} label="Objectifs en cours" value={`${goals.filter((g) => g.progress < 100).length}/${goals.length}`} hint={`moyenne ${goalAvg}%`} />
        <Stat icon={Repeat} label="Habitudes du jour" value={`${habits.filter((h) => h.days[k]).length}/${habits.length}`} hint="cochées aujourd’hui" />
        <Stat icon={CalendarCheck} label="Score de la semaine" value={`${weekScore}/10`} hint={weekScore >= 8 ? 'Excellent !' : weekScore >= 6 ? 'Très bien' : weekScore >= 4 ? 'Continue' : 'Courage'} />
        <Stat icon={TrendingUp} label="Progression" value={`${overall}%`} hint="objectifs et habitudes" />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_1.15fr]">
        <div className="space-y-5">
          <Card title="Mes objectifs" action={<Button size="sm" variant="soft" icon={Plus} onClick={() => setGoalEdit({ term })}>Ajouter</Button>}>
            <Segmented value={term} onChange={setTerm} className="mb-4" options={[{ value: 'short', label: 'Court terme', count: goals.filter((g) => g.term === 'short').length }, { value: 'long', label: 'Long terme', count: goals.filter((g) => g.term === 'long').length }]} />
            {list.length ? (
              <ul className="-mx-2 space-y-1">
                {list.map((g) => { const I = iconOf(g.icon); return (
                  <li key={g.id} className="group flex items-center gap-3 rounded-xl px-2 py-3 transition hover:bg-surface-2/60">
                    <span className={cx('grid size-10 shrink-0 place-items-center rounded-xl', g.progress >= 100 ? 'bg-accent text-accent-ink' : 'bg-accent-soft text-accent')}>{g.progress >= 100 ? <Check size={18} /> : <I size={18} />}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2"><p className="truncate text-[14.5px] font-medium">{g.title}</p><span className="font-serif text-[18px] tabular-nums text-accent">{g.progress}%</span></div>
                      {/* Clic sur la barre : règle la progression directement */}
                      <button className="mt-1.5 block w-full py-1" aria-label={`Régler la progression de ${g.title}`}
                        onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); saveGoal({ ...g, progress: Math.round(((e.clientX - r.left) / r.width) * 20) * 5 }) }}>
                        <Progress value={g.progress} className="h-1.5" />
                      </button>
                    </div>
                    <IconButton icon={Pencil} label={`Modifier ${g.title}`} size={30} className="opacity-60 group-hover:opacity-100" onClick={() => setGoalEdit(g)} />
                  </li>
                ) })}
              </ul>
            ) : <Empty icon={Flag}>Aucun objectif ici pour le moment.</Empty>}
          </Card>

          <Card title="Bilan de la semaine" subtitle="Part des habitudes cochées chaque jour (sur 10)">
            <Bars height={150} data={week.map((d) => ({ key: d, label: weekdayShort(d), value: d <= k ? dayScore(d) : 0, highlight: d === k }))} />
            <p className="mt-4 rounded-xl bg-surface-2/70 px-4 py-3 text-[13.5px] text-ink-2">
              {weekScore >= 6 ? 'Belle régularité cette semaine. Continue comme ça !' : 'Il reste de la marge : coche tes habitudes chaque jour pour faire monter ton score.'}
              {best && past.some((d) => best.days[d]) ? <> Habitude la plus régulière : <b className="font-medium text-ink">{best.name}</b>.</> : null}
            </p>
          </Card>
        </div>

        <div className="space-y-5">
          <Card title="Habitudes" subtitle="Semaine en cours" action={<Button size="sm" variant="soft" icon={Plus} onClick={() => setHabitEdit({})}>Ajouter</Button>}>
            {habits.length ? (
              <div className="-mx-1 overflow-x-auto">
                <table className="w-full min-w-[420px] border-separate border-spacing-y-1">
                  <thead><tr><th className="w-full" />{week.map((d) => <th key={d} className={cx('px-1 pb-2 text-center text-[11.5px] font-medium capitalize', d === k ? 'text-accent' : 'text-muted')}>{weekdayLetter(d)}</th>)}</tr></thead>
                  <tbody>
                    {habits.map((h) => { const I = iconOf(h.icon); return (
                      <tr key={h.id} className="group">
                        <td className="py-1 pr-3">
                          <button onClick={() => setHabitEdit(h)} className="flex items-center gap-2.5 text-left" aria-label={`Modifier ${h.name}`}>
                            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent"><I size={15} /></span>
                            <span className="truncate text-[14px] font-medium group-hover:text-accent">{h.name}</span>
                          </button>
                        </td>
                        {week.map((d) => {
                          const on = !!h.days[d], future = d > k
                          return (
                            <td key={d} className="px-1 text-center">
                              <motion.button whileTap={{ scale: 0.85 }} disabled={future} onClick={() => toggleHabit(h.id, d)} aria-pressed={on} aria-label={`${h.name}, ${fmtLong(d)}`}
                                className={cx('grid size-8 place-items-center rounded-lg border transition', on ? 'border-accent bg-accent text-accent-ink' : future ? 'border-line/50 opacity-40' : 'border-line hover:border-accent', d === k && !on && 'border-accent/60')}>
                                {on && <Check size={15} strokeWidth={3} />}
                              </motion.button>
                            </td>
                          )
                        })}
                      </tr>
                    ) })}
                  </tbody>
                </table>
              </div>
            ) : <Empty icon={Sprout}>Ajoute une première habitude à suivre.</Empty>}
          </Card>

          <Card title="Mes progrès">
            <div className="flex flex-col items-center gap-6 sm:flex-row">
              <Ring value={overall} size={150} stroke={12}><div><p className="font-serif text-[40px] leading-none">{overall}%</p><p className="mt-1 text-[11.5px] text-muted">global</p></div></Ring>
              <div className="w-full flex-1 space-y-4">
                <div><div className="mb-1 flex justify-between text-[13px]"><span className="text-ink-2">Objectifs</span><span className="tabular-nums text-muted">{goalAvg}%</span></div><Progress value={goalAvg} /></div>
                <div><div className="mb-1 flex justify-between text-[13px]"><span className="text-ink-2">Habitudes (semaine)</span><span className="tabular-nums text-muted">{habitRate}%</span></div><Progress value={habitRate} /></div>
                <p className="text-[13.5px] font-medium">{overall >= 75 ? 'Excellent travail, continue !' : overall >= 40 ? 'Tu es sur la bonne voie.' : 'Chaque petit pas compte.'}</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
      {goalEdit && <GoalModal goal={goalEdit} onClose={() => setGoalEdit(null)} />}
      {habitEdit && <HabitModal habit={habitEdit} onClose={() => setHabitEdit(null)} />}
    </>
  )
}
