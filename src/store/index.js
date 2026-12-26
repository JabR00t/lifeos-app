/* Stores Zustand persistés dans localStorage : un par pilier.
   Chaque store démarre avec quelques données d'exemple pour que l'app soit vivante dès la première visite ;
   Paramètres → « Réinitialiser » vide un pilier. */
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { KEYS } from '../lib/storage'
import { todayKey, addDays, uid } from '../lib/date'

const T = todayKey
const persisted = (key, init) => {
  const store = create(persist(init, { name: key, version: 1 }))
  /* Première visite : on enregistre tout de suite l'état de départ (exemples stables, export complet) */
  try { if (!localStorage.getItem(key)) store.setState({}) } catch { /* stockage indisponible : l'app fonctionne en mémoire */ }
  return store
}

/* ---------------- Paramètres ---------------- */
export const useSettings = persisted(KEYS.settings, (set) => ({
  theme: 'auto', // 'auto' | 'light' | 'dark'
  harmony: 'corail', // 'corail' | 'ocean' | 'prune'
  name: '',
  setTheme: (theme) => set({ theme }),
  setHarmony: (harmony) => set({ harmony }),
  setName: (name) => set({ name: name.slice(0, 30) }),
}))

/* ---------------- Productivité & Études ---------------- */
export const FOCUS = { focus: 25 * 60, break: 5 * 60 }
const prodSeed = () => ({
  tasks: [
    { id: uid(), title: 'Réviser le chapitre UML', priority: 'high', done: false },
    { id: uid(), title: 'Préparer la présentation du projet', priority: 'normal', done: false },
    { id: uid(), title: 'Relire le compte rendu du TP', priority: 'low', done: true },
  ],
  events: [
    { id: uid(), title: 'Rendu du mini-projet', date: addDays(T(), 3), type: 'deadline', done: false },
    { id: uid(), title: 'Réunion d’équipe', date: addDays(T(), 1), type: 'event', done: false },
  ],
  sessions: { [addDays(T(), -1)]: 3, [addDays(T(), -2)]: 2 },
  timer: { mode: 'focus', remaining: FOCUS.focus, endsAt: 0 },
})
export const useProductivity = persisted(KEYS.productivity, (set, get) => ({
  ...prodSeed(),
  addTask: (title, priority) => set((s) => ({ tasks: [{ id: uid(), title, priority, done: false }, ...s.tasks] })),
  updateTask: (id, patch) => set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)) })),
  removeTask: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),
  addEvent: (e) => set((s) => ({ events: [...s.events, { id: uid(), done: false, ...e }] })),
  updateEvent: (id, patch) => set((s) => ({ events: s.events.map((e) => (e.id === id ? { ...e, ...patch } : e)) })),
  removeEvent: (id) => set((s) => ({ events: s.events.filter((e) => e.id !== id) })),
  /* Minuteur : l'heure de fin est enregistrée, il continue même si on change de page */
  startTimer: () => set((s) => ({ timer: { ...s.timer, endsAt: Date.now() + s.timer.remaining * 1000 } })),
  pauseTimer: () => set((s) => ({ timer: { ...s.timer, remaining: Math.max(0, Math.ceil((s.timer.endsAt - Date.now()) / 1000)), endsAt: 0 } })),
  resetTimer: (mode) => set((s) => { const m = mode || s.timer.mode; return { timer: { mode: m, remaining: FOCUS[m], endsAt: 0 } } }),
  /* Appelé à chaque tick : termine la session quand le temps est écoulé */
  settleTimer: () => {
    const { timer, sessions } = get()
    if (!timer.endsAt || Date.now() < timer.endsAt) return false
    const next = timer.mode === 'focus' ? 'break' : 'focus'
    const patch = { timer: { mode: next, remaining: FOCUS[next], endsAt: 0 } }
    if (timer.mode === 'focus') { const k = T(); patch.sessions = { ...sessions, [k]: (sessions[k] || 0) + 1 } }
    set(patch)
    return timer.mode
  },
  reset: () => set({ tasks: [], events: [], sessions: {}, timer: { mode: 'focus', remaining: FOCUS.focus, endsAt: 0 } }),
}))

/* ---------------- Santé & Bien-être ---------------- */
const healthSeed = () => {
  const days = {}
  ;[440, 400, 470, 380, 450, 420].forEach((m, i) => { days[addDays(T(), i - 6)] = { water: 5 + (i % 4), sleep: m, quality: i % 2 ? 'good' : 'fair' } })
  days[T()] = { water: 3, sleep: 435, quality: 'good' }
  return {
    days, waterGoal: 8,
    sports: [
      { id: uid(), name: 'Marche', minutes: 35, date: addDays(T(), -1) },
      { id: uid(), name: 'Yoga', minutes: 20, date: addDays(T(), -3) },
    ],
  }
}
const emptyDay = { water: 0, sleep: null, quality: '' }
export const useHealth = persisted(KEYS.health, (set) => ({
  ...healthSeed(),
  patchDay: (k, patch) => set((s) => ({ days: { ...s.days, [k]: { ...emptyDay, ...s.days[k], ...patch } } })),
  setWaterGoal: (g) => set({ waterGoal: Math.min(20, Math.max(1, g)) }),
  addSport: (x) => set((s) => ({ sports: [{ id: uid(), ...x }, ...s.sports] })),
  updateSport: (id, patch) => set((s) => ({ sports: s.sports.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
  removeSport: (id) => set((s) => ({ sports: s.sports.filter((x) => x.id !== id) })),
  reset: () => set({ days: {}, waterGoal: 8, sports: [] }),
}))
export const dayOf = (days, k) => ({ ...emptyDay, ...days[k] })

/* ---------------- Lecture & Loisirs ---------------- */
const readingSeed = () => {
  const log = {}
  ;[14, 22, 9, 25, 10, 18, 12].forEach((v, i) => { log[addDays(T(), i - 6)] = v })
  return {
    books: [
      { id: uid(), title: 'Atomic Habits', author: 'James Clear', pages: 320, current: 210, status: 'reading', isbn: '9780735211292', rating: 0, addedAt: addDays(T(), -20) },
      { id: uid(), title: 'L’Alchimiste', author: 'Paulo Coelho', pages: 192, current: 60, status: 'reading', isbn: '9782290004449', rating: 0, addedAt: addDays(T(), -9) },
      { id: uid(), title: 'Dune', author: 'Frank Herbert', pages: 700, current: 0, status: 'todo', isbn: '9780441172719', rating: 0, addedAt: addDays(T(), -4) },
      { id: uid(), title: 'Sapiens', author: 'Yuval Noah Harari', pages: 512, current: 512, status: 'done', isbn: '9780062316097', rating: 5, finishedAt: addDays(T(), -2), addedAt: addDays(T(), -60) },
    ],
    yearlyGoal: 12, dailyGoal: 20, log,
    notes: [
      { id: uid(), kind: 'journal', text: 'Le chapitre sur les petites habitudes m’a beaucoup inspirée.', source: 'Atomic Habits', date: T() },
      { id: uid(), kind: 'quote', text: 'C’est le temps que tu as perdu pour ta rose qui fait ta rose si importante.', source: 'Le Petit Prince', date: addDays(T(), -1) },
    ],
  }
}
/* Garde la page, le statut et la date de fin cohérents */
export const normalizeBook = (b) => {
  const x = { ...b, pages: Math.max(0, b.pages || 0), current: Math.max(0, b.current || 0) }
  if (x.pages) x.current = Math.min(x.current, x.pages)
  if (x.status === 'done') { if (x.pages) x.current = x.pages; x.finishedAt ||= T() }
  else {
    delete x.finishedAt
    if (x.pages && x.current >= x.pages) { x.status = 'done'; x.finishedAt = T() }
    else if (x.current > 0) x.status = 'reading'
  }
  if (x.status === 'todo') x.current = 0
  return x
}
export const useReading = persisted(KEYS.reading, (set, get) => ({
  ...readingSeed(),
  saveBook: (book) => set((s) => {
    const b = normalizeBook(book)
    if (b.id && s.books.some((x) => x.id === b.id)) return { books: s.books.map((x) => (x.id === b.id ? b : x)) }
    return { books: [{ ...b, id: uid(), addedAt: T() }, ...s.books] }
  }),
  removeBook: (id) => set((s) => ({ books: s.books.filter((b) => b.id !== id) })),
  restoreBook: (book, index) => set((s) => { const books = [...s.books]; books.splice(index, 0, book); return { books } }),
  /** Ajoute des pages à un livre et au compteur du jour ; renvoie le livre mis à jour */
  readPages: (id, n) => {
    const s = get(), b = s.books.find((x) => x.id === id)
    if (!b || b.status === 'done') return null
    const nb = normalizeBook({ ...b, status: b.status === 'todo' ? 'reading' : b.status, current: b.current + n })
    const gained = nb.current - b.current, k = T()
    set({ books: s.books.map((x) => (x.id === id ? nb : x)), log: { ...s.log, [k]: (s.log[k] || 0) + gained } })
    return { book: nb, gained, wasDone: false }
  },
  logPages: (n) => set((s) => { const k = T(); return { log: { ...s.log, [k]: Math.max(0, (s.log[k] || 0) + n) } } }),
  setGoals: (patch) => set(patch),
  addNote: (note) => set((s) => ({ notes: [{ id: uid(), date: T(), ...note }, ...s.notes].slice(0, 200) })),
  removeNote: (id) => set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),
  reset: () => set({ books: [], yearlyGoal: 12, dailyGoal: 20, log: {}, notes: [] }),
}))

/* ---------------- Spiritualité ---------------- */
export const PRAYERS = [
  { key: 'fajr', name: 'Fajr', api: 'Fajr' },
  { key: 'dhuhr', name: 'Dhuhr', api: 'Dhuhr' },
  { key: 'asr', name: 'Asr', api: 'Asr' },
  { key: 'maghrib', name: 'Maghrib', api: 'Maghrib' },
  { key: 'isha', name: 'Isha', api: 'Isha' },
]
const spiritualSeed = () => ({
  city: 'Casablanca',
  days: { [addDays(T(), -1)]: { prayers: { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true }, pages: 4 } },
  goals: [
    { id: uid(), text: 'Lire une page du Coran chaque jour', done: false },
    { id: uid(), text: 'Apprendre une nouvelle sourate', done: false },
  ],
})
export const useSpiritual = persisted(KEYS.spiritual, (set) => ({
  ...spiritualSeed(),
  setCity: (city) => set({ city }),
  togglePrayer: (k, p) => set((s) => { const d = s.days[k] || { prayers: {}, pages: 0 }; return { days: { ...s.days, [k]: { ...d, prayers: { ...d.prayers, [p]: !d.prayers[p] } } } } }),
  addPages: (k, n) => set((s) => { const d = s.days[k] || { prayers: {}, pages: 0 }; return { days: { ...s.days, [k]: { ...d, pages: Math.max(0, d.pages + n) } } } }),
  addGoal: (text) => set((s) => ({ goals: [...s.goals, { id: uid(), text, done: false }] })),
  updateGoal: (id, patch) => set((s) => ({ goals: s.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)) })),
  removeGoal: (id) => set((s) => ({ goals: s.goals.filter((g) => g.id !== id) })),
  reset: () => set({ days: {}, goals: [] }),
}))

/* ---------------- Développement personnel ---------------- */
const growthSeed = () => {
  const mark = (pattern) => { const d = {}; pattern.forEach((v, i) => { if (v) d[addDays(T(), i - 6)] = true }); return d }
  return {
    goals: [
      { id: uid(), title: 'Réussir mes examens du semestre', term: 'short', icon: 'graduation', progress: 60 },
      { id: uid(), title: 'Obtenir une certification cybersécurité', term: 'short', icon: 'shield', progress: 30 },
      { id: uid(), title: 'Construire un portfolio de projets', term: 'long', icon: 'code', progress: 20 },
      { id: uid(), title: 'Voyager dans le sud du Maroc', term: 'long', icon: 'plane', progress: 10 },
    ],
    habits: [
      { id: uid(), name: 'Lire 20 minutes', icon: 'book', days: mark([1, 1, 0, 1, 1, 1, 0]) },
      { id: uid(), name: 'Faire du sport', icon: 'activity', days: mark([1, 0, 1, 0, 1, 0, 0]) },
      { id: uid(), name: 'Méditer', icon: 'leaf', days: mark([0, 1, 1, 1, 0, 1, 0]) },
      { id: uid(), name: 'Boire assez d’eau', icon: 'droplet', days: mark([1, 1, 1, 1, 1, 0, 1]) },
      { id: uid(), name: 'Gratitude', icon: 'sun', days: mark([0, 1, 0, 1, 0, 1, 0]) },
    ],
  }
}
export const useGrowth = persisted(KEYS.growth, (set) => ({
  ...growthSeed(),
  saveGoal: (g) => set((s) => (g.id && s.goals.some((x) => x.id === g.id)
    ? { goals: s.goals.map((x) => (x.id === g.id ? g : x)) }
    : { goals: [...s.goals, { ...g, id: uid() }] })),
  removeGoal: (id) => set((s) => ({ goals: s.goals.filter((g) => g.id !== id) })),
  saveHabit: (h) => set((s) => (h.id && s.habits.some((x) => x.id === h.id)
    ? { habits: s.habits.map((x) => (x.id === h.id ? { ...x, ...h } : x)) }
    : { habits: [...s.habits, { ...h, id: uid(), days: {} }] })),
  removeHabit: (id) => set((s) => ({ habits: s.habits.filter((h) => h.id !== id) })),
  toggleHabit: (id, k) => set((s) => ({ habits: s.habits.map((h) => { if (h.id !== id) return h; const days = { ...h.days }; if (days[k]) delete days[k]; else days[k] = true; return { ...h, days } }) })),
  reset: () => set({ goals: [], habits: [] }),
}))
