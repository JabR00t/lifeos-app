/* Dates locales au format AAAA-MM-JJ (jamais UTC, pour éviter les décalages de fuseau). */
const pad = (n) => String(n).padStart(2, '0')

export const toKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const todayKey = () => toKey(new Date())
export const fromKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d) }
export const addDays = (k, n) => { const d = fromKey(k); d.setDate(d.getDate() + n); return toKey(d) }
export const isValidKey = (k) => typeof k === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(k) && toKey(fromKey(k)) === k

/** Les n derniers jours, du plus ancien à aujourd'hui */
export const lastDays = (n, end = todayKey()) => Array.from({ length: n }, (_, i) => addDays(end, i - n + 1))

/** Les 7 jours de la semaine (lundi → dimanche) contenant la date donnée */
export const weekOf = (k = todayKey()) => {
  const d = fromKey(k)
  const monday = addDays(k, -((d.getDay() + 6) % 7))
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i))
}

const fr = (k, opts) => fromKey(k).toLocaleDateString('fr-FR', opts)
export const fmtLong = (k) => fr(k, { weekday: 'long', day: 'numeric', month: 'long' })
export const fmtFull = (k) => fr(k, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
export const fmtDayMonth = (k) => fr(k, { day: 'numeric', month: 'short' })
export const fmtShort = (k) => `${k.slice(8)}/${k.slice(5, 7)}`
export const weekdayShort = (k) => fr(k, { weekday: 'short' }).replace('.', '')
export const weekdayLetter = (k) => fr(k, { weekday: 'narrow' })

/** Numéro de jour stable, utilisé pour faire tourner la citation du jour */
export const dayNumber = (k = todayKey()) => Math.floor(fromKey(k).getTime() / 86400000 + 0.5)

/** Salutation selon l'heure */
export const greeting = (h = new Date().getHours()) => (h < 5 ? 'Bonne nuit' : h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir')

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

export const minutesToText = (m) => (m == null ? '—' : `${Math.floor(m / 60)} h${m % 60 ? ' ' + pad(m % 60) : ''}`)
export const plural = (n, one, many = one + 's') => `${n} ${n > 1 ? many : one}`
