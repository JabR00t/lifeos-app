/* Paramètres : profil, apparence, sauvegarde et réinitialisation des données */
import { useRef, useState } from 'react'
import { Sun, Moon, MonitorSmartphone, Download, Upload, User, RotateCcw, Info, Check } from 'lucide-react'
import PageHeader from '../components/layout/PageHeader'
import { Card, Button, ConfirmButton, Field, toast, cx } from '../components/ui'
import { useSettings, useProductivity, useHealth, useReading, useSpiritual, useGrowth } from '../store'
import { exportAll, importAll } from '../lib/storage'
import { NAV, SETTINGS } from '../lib/nav'
import { todayKey } from '../lib/date'

const THEMES = [
  { value: 'auto', label: 'Automatique', hint: 'Suit ton appareil', icon: MonitorSmartphone },
  { value: 'light', label: 'Clair', hint: 'Lumineux et frais', icon: Sun },
  { value: 'dark', label: 'Sombre', hint: 'Doux pour les yeux', icon: Moon },
]
const PALETTES = [
  { value: 'corail', label: 'Corail', hint: 'Corail et ambre', from: '#bd4434', to: '#a85c12' },
  { value: 'ocean', label: 'Océan', hint: 'Indigo et turquoise', from: '#4757d6', to: '#17799f' },
  { value: 'prune', label: 'Prune', hint: 'Violet et rose', from: '#7748c2', to: '#b8427f' },
]
const PILLARS = [
  { nav: NAV[1], store: useProductivity }, { nav: NAV[2], store: useHealth }, { nav: NAV[3], store: useReading },
  { nav: NAV[4], store: useSpiritual }, { nav: NAV[5], store: useGrowth },
]

function Preview({ mode }) {
  /* data-palette est repris de <html> ; les couleurs suivent l'harmonie choisie */
  const harmony = useSettings((s) => s.harmony)
  const tone = PALETTES.find((p) => p.value === harmony) || PALETTES[0]
  const light = { bg: `color-mix(in srgb, ${tone.from} 7%, white)`, card: '#ffffff' }, dark = { bg: `color-mix(in srgb, ${tone.from} 12%, #0b0b12)`, card: `color-mix(in srgb, ${tone.from} 20%, #111119)` }
  const bar = `linear-gradient(90deg, ${tone.from}, ${tone.to})`
  const half = (c, clip) => (
    <div className="absolute inset-0 p-3" style={{ background: c.bg, clipPath: clip }}>
      <div className="h-full rounded-lg p-2" style={{ background: c.card }}>
        <div className="h-1.5 w-1/2 rounded-full" style={{ background: bar }} />
        <div className="mt-2 h-1.5 w-3/4 rounded-full opacity-50" style={{ background: bar }} />
        <div className="mt-1.5 h-1.5 w-2/3 rounded-full opacity-30" style={{ background: bar }} />
      </div>
    </div>
  )
  return (
    <div className="relative h-24 overflow-hidden rounded-xl">
      {mode === 'dark' ? half(dark) : half(light)}
      {mode === 'auto' && half(dark, 'polygon(55% 0, 100% 0, 100% 100%, 45% 100%)')}
    </div>
  )
}

export default function Settings() {
  const { theme, setTheme, harmony, setHarmony, name, setName } = useSettings()
  const file = useRef(null)
  const [status, setStatus] = useState(null)
  const doExport = () => {
    const blob = new Blob([JSON.stringify(exportAll(), null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob), a = document.createElement('a')
    a.href = url; a.download = `lifeos-${todayKey()}.json`; document.body.appendChild(a); a.click(); a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setStatus({ ok: true, text: 'Sauvegarde téléchargée. Garde ce fichier en lieu sûr : il contient tes données en clair.' })
  }
  const doImport = async (e) => {
    const f = e.target.files?.[0]; e.target.value = ''
    if (!f) return
    if (f.size > 10 * 1024 * 1024) return setStatus({ ok: false, text: 'Fichier trop volumineux (10 Mo maximum).' })
    try {
      importAll(await f.text())
      setStatus({ ok: true, text: 'Sauvegarde restaurée. Rechargement…' })
      setTimeout(() => window.location.reload(), 700)
    } catch (err) { setStatus({ ok: false, text: err.message || 'Fichier illisible.' }) }
  }
  return (
    <>
      <PageHeader eyebrow="Préférences" icon={SETTINGS.icon} title="Paramètres">Ton espace, tes choix, tes données.</PageHeader>
      <div className="grid max-w-3xl gap-5">
        <Card title="Profil" subtitle="Utilisé uniquement pour te saluer sur le tableau de bord">
          <Field label="Prénom" className="max-w-sm">
            <div className="relative"><User size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <input className="field pl-10" value={name} maxLength={30} onChange={(e) => setName(e.target.value)} placeholder="Ex : Rajae" /></div>
          </Field>
        </Card>

        <Card title="Apparence" subtitle="Choisis l’ambiance et l’harmonie de couleurs">
          <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Thème">
            {THEMES.map((t) => (
              <button key={t.value} role="radio" aria-checked={theme === t.value} onClick={() => setTheme(t.value)}
                className={cx('relative rounded-2xl border p-2.5 text-left transition', theme === t.value ? 'border-accent ring-4 ring-accent-soft' : 'border-line hover:border-accent/40')}>
                <Preview mode={t.value} />
                <div className="mt-3 flex items-center gap-2 px-1"><t.icon size={15} className="text-accent" /><span className="text-[14px] font-medium">{t.label}</span>
                  {theme === t.value && <span className="ml-auto grid size-5 place-items-center rounded-full bg-accent text-accent-ink"><Check size={12} strokeWidth={3} /></span>}</div>
                <p className="px-1 pb-1 text-[12px] text-muted">{t.hint}</p>
              </button>
            ))}
          </div>
          <p className="label mt-5">Harmonie de couleurs</p>
          <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Harmonie de couleurs">
            {PALETTES.map((p) => (
              <button key={p.value} type="button" role="radio" aria-checked={harmony === p.value} onClick={() => setHarmony(p.value)}
                className={cx('flex items-center gap-3 rounded-2xl border p-3 text-left transition', harmony === p.value ? 'border-accent ring-4 ring-accent-soft' : 'border-line hover:border-accent/40')}>
                <span className="size-9 shrink-0 rounded-full" style={{ background: `linear-gradient(135deg, ${p.from}, ${p.to})` }} />
                <span><span className="block text-[14px] font-medium">{p.label}</span><span className="block text-[12px] text-muted">{p.hint}</span></span>
              </button>
            ))}
          </div>
        </Card>

        <Card title="Sauvegarde" subtitle="Tes données restent dans ce navigateur. Exporte-les pour les garder ou les transférer.">
          <div className="flex flex-wrap gap-2">
            <Button icon={Download} onClick={doExport}>Exporter (.json)</Button>
            <Button variant="secondary" icon={Upload} onClick={() => file.current?.click()}>Importer une sauvegarde</Button>
            <input ref={file} type="file" accept=".json,application/json" hidden onChange={doImport} />
          </div>
          <p className="mt-3 text-[12.5px] text-muted">L’import remplace toutes les données actuelles. Ferme les autres onglets LifeOS avant de restaurer.</p>
          {status && <p role="status" className={cx('mt-3 rounded-xl px-4 py-3 text-[13.5px]', status.ok ? 'bg-accent-soft text-accent-strong' : 'bg-danger-soft text-danger')}>{status.text}</p>}
        </Card>

        <Card title="Réinitialiser" subtitle="Efface les données d’un seul pilier (y compris les exemples de départ)">
          <ul className="divide-y divide-line">
            {PILLARS.map(({ nav, store }) => (
              <li key={nav.to} className="flex items-center justify-between gap-3 py-3">
                <span className="flex items-center gap-3 text-[14.5px]"><span className="grid size-9 place-items-center rounded-lg bg-surface-2 text-ink-2"><nav.icon size={16} /></span>{nav.label}</span>
                <ConfirmButton size="sm" confirmText="Confirmer ?" onConfirm={() => { store.getState().reset(); toast(`${nav.label} : données effacées.`) }}><RotateCcw size={14} />Réinitialiser</ConfirmButton>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <p className="flex items-center gap-2 text-[13px] font-medium text-accent"><Info size={15} />À propos</p>
          <p className="mt-2 text-[14px] leading-relaxed text-ink-2">LifeOS 2.0 · React, Vite et Tailwind CSS. Aucune inscription, aucun serveur : tout est enregistré localement. Services externes utilisés : Open Library (couvertures), Aladhan (horaires de prière) et Al Quran Cloud (versets).</p>
        </Card>
      </div>
    </>
  )
}
