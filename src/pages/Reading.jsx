/* Lecture & Loisirs : bibliothèque, objectifs, rythme de la semaine, journal et citations */
import { useMemo, useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { BookOpen, CheckCheck, Flame, Target, Plus, Minus, Search, Star, Trash2, NotebookPen, Quote, Library, Loader2 } from 'lucide-react'
import PageHeader from '../components/layout/PageHeader'
import { Card, Button, IconButton, Segmented, Stat, Empty, Modal, Field, Bars, Ring, Progress, Badge, ConfirmButton, toast, cx } from '../components/ui'
import { useReading, normalizeBook } from '../store'
import { NAV } from '../lib/nav'
import { todayKey, lastDays, weekdayShort, fmtShort, plural, addDays } from '../lib/date'

const STATUS = { reading: { label: 'En cours', tone: 'accent' }, todo: { label: 'À lire', tone: 'neutral' }, done: { label: 'Terminé', tone: 'sand' } }
const ORDER = { reading: 0, todo: 1, done: 2 }
const TONES = ['#4757d6', '#17799f', '#7748c2', '#b8427f', '#23806f', '#bd4434']
const tone = (t) => TONES[[...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 997, 0) % TONES.length]
const cleanISBN = (v) => { const n = String(v || '').replace(/[\s-]/g, '').toUpperCase(); return /^(?:\d{13}|\d{9}[\dX])$/.test(n) ? n : '' }
/* Seul l'identifiant de couverture ou l'ISBN est envoyé à Open Library */
const coverUrl = (b, size = 'M') => (b.coverId ? `https://covers.openlibrary.org/b/id/${b.coverId}-${size}.jpg?default=false` : b.isbn ? `https://covers.openlibrary.org/b/isbn/${b.isbn}-${size}.jpg?default=false` : '')

function Cover({ book, className }) {
  const [ok, setOk] = useState(false), src = coverUrl(book)
  useEffect(() => setOk(false), [src])
  return (
    <div className={cx('relative aspect-[2/3] overflow-hidden rounded-lg shadow-[0_10px_24px_-12px_rgb(0_0_0/.45)]', className)} style={{ background: tone(book.title) }}>
      <div className="absolute inset-y-0 left-0 w-1.5 bg-black/15" />
      <div className="flex h-full flex-col justify-between p-3 pl-4 text-white">
        <p className="font-serif text-[17px] leading-tight [overflow-wrap:anywhere]">{book.title}</p>
        <p className="text-[9.5px] font-medium uppercase tracking-wider opacity-80">{book.author}</p>
      </div>
      {src && <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onLoad={(e) => setOk(e.currentTarget.naturalWidth > 1)} onError={() => setOk(false)}
        className={cx('absolute inset-0 size-full object-cover transition-opacity duration-500', ok ? 'opacity-100' : 'opacity-0')} />}
    </div>
  )
}

function Stars({ value, onChange, size = 14 }) {
  return (
    <span className="inline-flex gap-0.5" role={onChange ? 'radiogroup' : 'img'} aria-label={`Note : ${value} sur 5`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const S = <Star size={size} className={i <= value ? 'fill-sand text-sand' : 'text-line'} />
        return onChange ? <button type="button" key={i} role="radio" aria-checked={value === i} aria-label={`${i} étoile${i > 1 ? 's' : ''}`} onClick={() => onChange(value === i ? 0 : i)} className="transition hover:scale-110">{S}</button> : <span key={i}>{S}</span>
      })}
    </span>
  )
}

/* ---------- Fenêtre livre (avec recherche Open Library) ---------- */
function BookModal({ book, onClose }) {
  const { saveBook, removeBook, restoreBook, books } = useReading()
  const [f, setF] = useState({ title: '', author: '', isbn: '', pages: '', current: 0, status: 'todo', rating: 0, ...book })
  const [q, setQ] = useState(''), [res, setRes] = useState(null), [loading, setLoading] = useState(false), ctl = useRef(null)
  const set = (patch) => setF((x) => ({ ...x, ...patch }))
  const search = async () => {
    if (q.trim().length < 2) return
    ctl.current?.abort(); ctl.current = new AbortController(); setLoading(true)
    try {
      const r = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(q.trim())}&limit=6&fields=title,author_name,isbn,number_of_pages_median,cover_i`, { signal: ctl.current.signal })
      if (!r.ok) throw new Error()
      setRes((await r.json()).docs?.filter((d) => d.title) || [])
    } catch (e) { if (e.name !== 'AbortError') setRes('error') } finally { setLoading(false) }
  }
  useEffect(() => () => ctl.current?.abort(), [])
  const pick = (d) => {
    const isbn = (d.isbn || []).map(cleanISBN).find((x) => x.length === 13) || cleanISBN((d.isbn || [])[0])
    set({ title: d.title.slice(0, 80), author: (d.author_name || []).slice(0, 2).join(', ').slice(0, 60), isbn, coverId: d.cover_i || undefined, pages: d.number_of_pages_median || f.pages })
    setRes(null); setQ('')
  }
  const [err, setErr] = useState('')
  const save = (e) => {
    e.preventDefault()
    if (!f.title.trim()) return setErr('Le titre est obligatoire.')
    if (f.isbn && !cleanISBN(f.isbn)) return setErr('L’ISBN doit contenir 10 ou 13 caractères.')
    const before = books.find((b) => b.id === f.id)
    const nb = normalizeBook({ ...f, title: f.title.trim(), author: f.author.trim(), isbn: cleanISBN(f.isbn), pages: parseInt(f.pages, 10) || 0, current: parseInt(f.current, 10) || 0, rating: f.status === 'done' ? f.rating : 0 })
    saveBook(nb)
    /* Pages lues en modifiant la page actuelle : comptées dans la journée */
    if (before && before.status !== 'done' && String(f.current) !== String(before.current) && nb.current > before.current) useReading.getState().logPages(nb.current - before.current)
    if (nb.status === 'done' && before?.status !== 'done') toast(`Bravo, tu as terminé « ${nb.title} » !`)
    else toast(f.id ? 'Livre modifié.' : `« ${nb.title} » a rejoint ta bibliothèque.`)
    onClose()
  }
  const del = () => {
    const idx = books.findIndex((b) => b.id === f.id), b = books[idx]
    removeBook(f.id); onClose()
    toast(`« ${b.title} » supprimé.`, { label: 'Annuler', run: () => restoreBook(b, idx) })
  }
  return (
    <Modal open onClose={onClose} title={f.id ? 'Modifier le livre' : 'Nouveau livre'} width={520}>
      {!f.id && (
        <div className="mb-5 rounded-2xl bg-surface-2/70 p-4">
          <p className="mb-2 text-[13px] text-ink-2">Recherche le livre pour remplir les champs automatiquement :</p>
          <div className="flex gap-2">
            <input className="field bg-surface" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); search() } }} placeholder="Titre ou auteur" aria-label="Rechercher sur Open Library" />
            <Button type="button" variant="secondary" icon={loading ? Loader2 : Search} onClick={search} className={loading ? '[&>svg]:animate-spin' : ''}>Chercher</Button>
          </div>
          {res === 'error' && <p className="mt-3 text-[13px] text-danger">Recherche impossible pour le moment. Remplis les champs à la main.</p>}
          {Array.isArray(res) && (res.length ? (
            <ul className="mt-3 max-h-60 space-y-1.5 overflow-auto">
              {res.map((d, i) => (
                <li key={i}><button type="button" onClick={() => pick(d)} className="flex w-full items-center gap-3 rounded-xl border border-line bg-surface p-2 text-left transition hover:border-accent/50">
                  {d.cover_i ? <img src={`https://covers.openlibrary.org/b/id/${d.cover_i}-S.jpg`} alt="" className="h-12 w-8 rounded object-cover" referrerPolicy="no-referrer" /> : <span className="h-12 w-8 rounded bg-surface-2" />}
                  <span className="min-w-0"><span className="block truncate text-[14px] font-medium">{d.title}</span><span className="block truncate text-[12px] text-muted">{(d.author_name || ['Auteur inconnu']).slice(0, 2).join(', ')}{d.number_of_pages_median ? ` · ${d.number_of_pages_median} p.` : ''}</span></span>
                </button></li>
              ))}
            </ul>
          ) : <p className="mt-3 text-[13px] text-muted">Aucun résultat.</p>)}
        </div>
      )}
      <form onSubmit={save} className="space-y-4" noValidate>
        <Field label="Titre"><input className="field" value={f.title} maxLength={80} onChange={(e) => { set({ title: e.target.value }); setErr('') }} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Auteur"><input className="field" value={f.author} maxLength={60} onChange={(e) => set({ author: e.target.value })} /></Field>
          <Field label="ISBN (facultatif)"><input className="field" value={f.isbn} maxLength={20} onChange={(e) => { set({ isbn: e.target.value, coverId: undefined }); setErr('') }} placeholder="9780735211292" /></Field>
          <Field label="Nombre de pages"><input className="field" type="number" min={0} max={9999} value={f.pages} onChange={(e) => set({ pages: e.target.value })} /></Field>
          <Field label="Page actuelle"><input className="field" type="number" min={0} max={9999} value={f.current} disabled={f.status === 'todo'} onChange={(e) => set({ current: e.target.value })} /></Field>
        </div>
        <Field label="Statut" group>
          <div className="grid grid-cols-3 gap-2">
            {Object.entries(STATUS).map(([v, s]) => <button type="button" key={v} onClick={() => set({ status: v })} className={cx('h-10 rounded-xl border text-[14px] font-medium transition', f.status === v ? 'border-accent bg-accent-soft text-accent-strong' : 'border-line text-ink-2 hover:border-accent/40')}>{s.label}</button>)}
          </div>
        </Field>
        {f.status === 'done' && <div><span className="label">Ma note</span><Stars value={f.rating} onChange={(r) => set({ rating: r })} size={22} /></div>}
        {err && <p className="text-[13px] text-danger" role="alert">{err}</p>}
        <div className="flex flex-wrap gap-2 pt-2">
          {f.id && <ConfirmButton onConfirm={del} />}
          <span className="flex-1" />
          <Button type="button" variant="ghost" onClick={onClose}>Annuler</Button>
          <Button type="submit">Enregistrer</Button>
        </div>
      </form>
    </Modal>
  )
}

/* ---------- Carte d'un livre ---------- */
function BookCard({ b, onOpen }) {
  const readPages = useReading((s) => s.readPages), dailyGoal = useReading((s) => s.dailyGoal), log = useReading((s) => s.log)
  const pct = b.pages ? Math.round((b.current / b.pages) * 100) : 0
  const add = (e) => {
    e.stopPropagation()
    const before = log[todayKey()] || 0, r = readPages(b.id, 10)
    if (!r) return
    if (r.book.status === 'done') toast(`Bravo, tu as terminé « ${b.title} » !`)
    else if (before < dailyGoal && before + r.gained >= dailyGoal) toast('Objectif de lecture du jour atteint !')
  }
  return (
    <motion.article layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.3 }}
      onClick={() => onOpen(b)} onKeyDown={(e) => { if (e.key === 'Enter') onOpen(b) }} tabIndex={0} role="button" aria-label={`Modifier ${b.title}`}
      className="group flex cursor-pointer flex-col rounded-2xl p-2 transition hover:bg-surface-2/60">
      <div className="rounded-xl bg-surface-2/70 px-6 pb-4 pt-5 transition group-hover:bg-surface-2">
        <Cover book={b} className="mx-auto w-full max-w-[128px] transition duration-500 group-hover:-translate-y-1 group-hover:rotate-[-1.5deg]" />
      </div>
      <div className="mt-3 px-1">
        <p className="line-clamp-2 font-medium leading-snug">{b.title}</p>
        <p className="truncate text-[12.5px] text-muted">{b.author || 'Auteur inconnu'}</p>
        {b.status !== 'todo' && b.pages > 0 && (
          <div className="mt-2 flex items-center gap-2"><Progress value={pct} className="h-1.5 flex-1" tone={b.status === 'done' ? 'sand' : 'accent'} /><span className="text-[11.5px] tabular-nums text-muted">{pct}%</span></div>
        )}
        <div className="mt-2 flex items-center justify-between gap-2">
          {b.status === 'done' && b.rating ? <Stars value={b.rating} size={12} /> : <Badge tone={STATUS[b.status].tone}>{STATUS[b.status].label}</Badge>}
          {b.status !== 'done' && <button onClick={add} aria-label={`Ajouter 10 pages à ${b.title}`} className="rounded-lg px-2 py-1 text-[12px] font-semibold text-accent transition hover:bg-accent-soft active:scale-95">+10 p.</button>}
        </div>
      </div>
    </motion.article>
  )
}

export default function Reading() {
  const st = useReading()
  const { books, log, yearlyGoal, dailyGoal, notes } = st
  const [filter, setFilter] = useState('all'), [query, setQuery] = useState(''), [sort, setSort] = useState('status'), [edit, setEdit] = useState(null)
  const [kind, setKind] = useState('journal'), [text, setText] = useState(''), [source, setSource] = useState(''), [all, setAll] = useState(false)
  const k = todayKey(), year = k.slice(0, 4), week = lastDays(7)
  const doneYear = books.filter((b) => b.status === 'done' && b.finishedAt?.startsWith(year)).length
  const today = log[k] || 0
  let streak = 0; for (let d = today > 0 ? k : addDays(k, -1); (log[d] || 0) > 0; d = addDays(d, -1)) streak++
  const weekTotal = week.reduce((a, d) => a + (log[d] || 0), 0)
  const fold = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const list = useMemo(() => books
    .filter((b) => (filter === 'all' || b.status === filter) && (!query || fold(b.title + ' ' + b.author).includes(fold(query))))
    .sort({ status: (a, b) => ORDER[a.status] - ORDER[b.status], progress: (a, b) => (b.pages ? b.current / b.pages : 0) - (a.pages ? a.current / a.pages : 0), title: (a, b) => a.title.localeCompare(b.title, 'fr'), recent: (a, b) => (b.addedAt || '').localeCompare(a.addedAt || '') }[sort]),
  [books, filter, query, sort])
  const count = (s) => books.filter((b) => b.status === s).length
  const shownNotes = notes.filter((n) => n.kind === kind), visible = all ? shownNotes : shownNotes.slice(0, 4)
  const addNote = (e) => { e.preventDefault(); if (!text.trim()) return; st.addNote({ kind, text: text.trim(), source: source.trim() }); setText(''); setSource(''); toast(kind === 'quote' ? 'Citation ajoutée.' : 'Note ajoutée au journal.') }
  const delNote = (n) => { const idx = notes.indexOf(n); st.removeNote(n.id); toast('Note supprimée.', { label: 'Annuler', run: () => useReading.setState((s) => { const x = [...s.notes]; x.splice(idx, 0, n); return { notes: x } }) }) }

  return (
    <>
      <PageHeader eyebrow="Bibliothèque" icon={NAV[3].icon} title="Lecture & Loisirs" actions={<Button icon={Plus} onClick={() => setEdit({})}>Ajouter un livre</Button>}>
        Ta bibliothèque, tes objectifs et ce que tes lectures t’inspirent.
      </PageHeader>
      <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Stat icon={BookOpen} label="En cours" value={count('reading')} hint="livres" />
        <Stat icon={CheckCheck} label="Terminés" value={doneYear} hint={`en ${year}`} />
        <Stat icon={Target} label="Pages aujourd’hui" value={`${today}/${dailyGoal}`} hint="objectif quotidien" />
        <Stat icon={Flame} label="Série" value={streak} hint={streak > 1 ? 'jours d’affilée' : 'jour d’affilée'} />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <Card title="Ma bibliothèque">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Segmented value={filter} onChange={setFilter} className="no-scrollbar max-w-full overflow-x-auto" options={[
              { value: 'all', label: 'Tous', count: books.length }, { value: 'reading', label: 'En cours', count: count('reading') },
              { value: 'todo', label: 'À lire', count: count('todo') }, { value: 'done', label: 'Terminés', count: count('done') }]} />
            <div className="flex gap-2">
              <label className="relative flex-1 sm:w-48 sm:flex-none">
                <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                <input className="field h-9 py-0 pl-9 text-[13.5px]" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher…" aria-label="Rechercher un livre" />
              </label>
              <select className="field h-9 w-auto py-0 text-[13.5px]" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Trier">
                <option value="status">Statut</option><option value="progress">Progression</option><option value="title">Titre</option><option value="recent">Récents</option>
              </select>
            </div>
          </div>
          {list.length ? (
            <div className="-mx-2 grid grid-cols-2 gap-1 sm:grid-cols-3">
              <AnimatePresence mode="popLayout">{list.map((b) => <BookCard key={b.id} b={b} onOpen={setEdit} />)}</AnimatePresence>
            </div>
          ) : <Empty icon={Library} action={!query && <Button size="sm" variant="soft" icon={Plus} onClick={() => setEdit({})}>Ajouter un livre</Button>}>{query ? `Aucun livre ne correspond à « ${query} ».` : 'Aucun livre ici pour le moment.'}</Empty>}
          <p className="mt-4 text-[12px] text-muted">Couvertures et recherche : <a className="text-accent hover:underline" href="https://openlibrary.org" target="_blank" rel="noreferrer">Open Library</a>. Seul l’ISBN est transmis, jamais tes notes.</p>
        </Card>

        <div className="space-y-5">
          <Card title="Objectifs">
            <div className="flex items-center gap-5">
              <Ring value={(doneYear / yearlyGoal) * 100} size={112} stroke={9}><p className="font-serif text-[28px] leading-none">{doneYear}<span className="text-[16px] text-muted">/{yearlyGoal}</span></p></Ring>
              <div className="min-w-0">
                <p className="font-medium">Livres lus en {year}</p>
                <p className="mt-0.5 text-[13px] text-muted">{doneYear >= yearlyGoal ? 'Objectif atteint, bravo !' : `Encore ${plural(yearlyGoal - doneYear, 'livre')}.`}</p>
                <div className="mt-3 flex items-center gap-2 text-[13px] text-ink-2">
                  <IconButton icon={Minus} label="Moins un livre" size={28} disabled={yearlyGoal <= 1} onClick={() => st.setGoals({ yearlyGoal: yearlyGoal - 1 })} />
                  <span className="w-6 text-center font-semibold tabular-nums">{yearlyGoal}</span>
                  <IconButton icon={Plus} label="Plus un livre" size={28} disabled={yearlyGoal >= 200} onClick={() => st.setGoals({ yearlyGoal: yearlyGoal + 1 })} />
                </div>
              </div>
            </div>
            <div className="mt-5 border-t border-line pt-5">
              <div className="flex items-baseline justify-between"><p className="font-medium">Pages aujourd’hui</p><p className="text-[13px] tabular-nums text-muted">{today} / {dailyGoal}</p></div>
              <Progress value={(today / dailyGoal) * 100} className="mt-2" />
              <div className="mt-3 flex items-center gap-2 text-[13px] text-ink-2">
                Objectif quotidien
                <IconButton icon={Minus} label="Moins cinq pages" size={28} disabled={dailyGoal <= 5} onClick={() => st.setGoals({ dailyGoal: dailyGoal - 5 })} />
                <span className="w-8 text-center font-semibold tabular-nums">{dailyGoal}</span>
                <IconButton icon={Plus} label="Plus cinq pages" size={28} disabled={dailyGoal >= 500} onClick={() => st.setGoals({ dailyGoal: dailyGoal + 5 })} />
              </div>
            </div>
          </Card>

          <Card title="Ma semaine" subtitle={`${weekTotal} pages · ${Math.round(weekTotal / 7)} par jour en moyenne`}>
            <Bars goal={dailyGoal} data={week.map((d) => ({ key: d, label: weekdayShort(d), value: log[d] || 0, highlight: d === k }))} />
          </Card>

          <Card title="Journal">
            <Segmented value={kind} onChange={(v) => { setKind(v); setAll(false) }} className="mb-4" options={[{ value: 'journal', label: 'Réflexions', count: notes.filter((n) => n.kind === 'journal').length }, { value: 'quote', label: 'Citations', count: notes.filter((n) => n.kind === 'quote').length }]} />
            <form onSubmit={addNote} className="space-y-2">
              <textarea className="field min-h-20 resize-y" value={text} maxLength={300} onChange={(e) => setText(e.target.value)} placeholder={kind === 'quote' ? 'Une phrase qui t’a marquée…' : 'Ce que tu penses de ta lecture…'} aria-label="Texte" />
              <div className="flex gap-2">
                <input className="field" list="book-titles" value={source} maxLength={60} onChange={(e) => setSource(e.target.value)} placeholder="Livre ou auteur (facultatif)" aria-label="Source" />
                <datalist id="book-titles">{books.map((b) => <option key={b.id} value={b.title} />)}</datalist>
                <Button type="submit" disabled={!text.trim()}>Ajouter</Button>
              </div>
            </form>
            <ul className="mt-4 space-y-2">
              <AnimatePresence initial={false}>
                {visible.map((n) => (
                  <motion.li key={n.id} layout initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} className="group flex gap-3 rounded-xl bg-surface-2/60 p-3.5">
                    {n.kind === 'quote' ? <Quote size={16} className="mt-0.5 shrink-0 text-accent" /> : <NotebookPen size={16} className="mt-0.5 shrink-0 text-accent" />}
                    <div className="min-w-0 flex-1">
                      <p className={cx('[overflow-wrap:anywhere]', n.kind === 'quote' ? 'font-serif text-[18px] italic leading-snug' : 'text-[14px]')}>{n.text}</p>
                      <p className="mt-1 text-[11.5px] text-muted">{n.source ? `${n.source} · ` : ''}{fmtShort(n.date)}</p>
                    </div>
                    <button onClick={() => delNote(n)} aria-label="Supprimer cette note" className="self-start rounded-lg p-1 text-muted opacity-50 transition hover:text-danger group-hover:opacity-100"><Trash2 size={15} /></button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            {!shownNotes.length && <p className="mt-3 text-[13px] text-muted">{kind === 'quote' ? 'Aucune citation pour le moment.' : 'Aucune réflexion pour le moment.'}</p>}
            {shownNotes.length > 4 && <button onClick={() => setAll(!all)} className="mt-3 text-[13px] font-medium text-accent hover:underline">{all ? 'Réduire' : `Tout afficher (${shownNotes.length})`}</button>}
          </Card>
        </div>
      </div>
      {edit && <BookModal book={edit} onClose={() => setEdit(null)} />}
    </>
  )
}
