/* Toutes les données restent dans le navigateur (localStorage).
   Chaque pilier a sa propre clé ; settings garde le thème et le prénom. */
export const KEYS = {
  settings: 'lifeos:settings',
  productivity: 'lifeos:productivity',
  health: 'lifeos:health',
  reading: 'lifeos:reading',
  spiritual: 'lifeos:spiritual',
  growth: 'lifeos:growth',
}

export const PILLAR_KEYS = ['productivity', 'health', 'reading', 'spiritual', 'growth']

/** Sauvegarde complète (format versionné) */
export function exportAll() {
  const data = {}
  for (const [name, key] of Object.entries(KEYS)) {
    const raw = localStorage.getItem(key)
    data[name] = raw ? JSON.parse(raw) : null
  }
  return { format: 'LifeOS', version: 2, exportedAt: new Date().toISOString(), data }
}

/** Vérifie le fichier avant toute écriture, puis remplace les données */
export function importAll(text) {
  const parsed = JSON.parse(text)
  if (!parsed || parsed.format !== 'LifeOS' || parsed.version !== 2 || typeof parsed.data !== 'object') {
    throw new Error('Ce fichier n’est pas une sauvegarde LifeOS compatible.')
  }
  const entries = Object.entries(parsed.data).filter(([name]) => KEYS[name])
  for (const [, value] of entries) {
    if (value !== null && (typeof value !== 'object' || typeof value.state !== 'object')) {
      throw new Error('Le contenu de la sauvegarde est invalide.')
    }
  }
  for (const [name, value] of entries) {
    if (value === null) localStorage.removeItem(KEYS[name])
    else localStorage.setItem(KEYS[name], JSON.stringify(value))
  }
}
