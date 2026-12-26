/* Composants d'interface partagés : cartes, boutons, progression, modales, onglets, notifications… */
import { useEffect, useId, useRef, useState } from 'react'
import { create } from 'zustand'
import { motion, AnimatePresence } from 'motion/react'
import { X, Check } from 'lucide-react'

export const cx = (...c) => c.filter(Boolean).join(' ')

/* ---------- Carte ---------- */
export function Card({ title, subtitle, action, children, className, padded = true }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
      className={cx('rounded-[var(--radius-card)] border border-line bg-surface shadow-soft', padded && 'p-5 sm:p-6', className)}
    >
      {(title || action) && (
        <header className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            {title && <h2 className="font-serif text-[26px] leading-tight text-ink">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-[13px] text-muted">{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </motion.section>
  )
}

/* ---------- Boutons ---------- */
const btn = {
  primary: 'bg-accent text-accent-ink hover:brightness-110 shadow-soft',
  secondary: 'border border-line bg-surface text-ink hover:border-accent/50 hover:bg-accent-soft/50',
  ghost: 'text-ink-2 hover:bg-surface-2 hover:text-ink',
  soft: 'bg-accent-soft text-accent-strong hover:bg-accent hover:text-accent-ink',
  danger: 'border border-danger/30 text-danger hover:bg-danger-soft',
}
export function Button({ variant = 'primary', size = 'md', icon: Icon, className, children, type = 'button', ...p }) {
  return (
    <button
      type={type}
      className={cx(
        'inline-flex select-none items-center justify-center gap-2 rounded-xl font-medium transition active:scale-[.97] disabled:opacity-45 disabled:active:scale-100',
        size === 'sm' ? 'h-8 px-3 text-[13px]' : 'h-10 px-4 text-[14px]',
        btn[variant], className,
      )}
      {...p}
    >
      {Icon && <Icon size={size === 'sm' ? 15 : 17} strokeWidth={2} />}
      {children}
    </button>
  )
}
export function IconButton({ icon: Icon, label, className, size = 34, ...p }) {
  return (
    <button type="button" aria-label={label} title={label} style={{ width: size, height: size }}
      className={cx('inline-grid shrink-0 place-items-center rounded-xl border border-line bg-surface text-ink-2 transition hover:border-accent/50 hover:text-accent active:scale-90 disabled:opacity-40', className)} {...p}>
      <Icon size={16} strokeWidth={2} />
    </button>
  )
}

/* Bouton de suppression en deux temps (évite les clics accidentels) */
export function ConfirmButton({ children = 'Supprimer', confirmText = 'Confirmer ?', onConfirm, ...p }) {
  const [armed, setArmed] = useState(false)
  useEffect(() => { if (!armed) return; const t = setTimeout(() => setArmed(false), 3000); return () => clearTimeout(t) }, [armed])
  return <Button variant="danger" onClick={() => (armed ? onConfirm() : setArmed(true))} {...p}>{armed ? confirmText : children}</Button>
}

export function Badge({ tone = 'neutral', children, className }) {
  const tones = { neutral: 'bg-surface-2 text-ink-2', accent: 'bg-accent-soft text-accent-strong', sand: 'bg-sand-soft text-sand', danger: 'bg-danger-soft text-danger' }
  return <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11.5px] font-medium', tones[tone], className)}>{children}</span>
}

/* ---------- Progression ---------- */
export function Progress({ value, className, tone = 'accent' }) {
  const v = Math.max(0, Math.min(100, value || 0))
  return (
    <div className={cx('h-2 overflow-hidden rounded-full bg-surface-2', className)} role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100}>
      <motion.div className={cx('h-full rounded-full', tone === 'sand' ? 'bg-sand' : 'bg-accent')} initial={{ width: 0 }} animate={{ width: `${v}%` }} transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }} />
    </div>
  )
}
export function Ring({ value, size = 120, stroke = 10, children }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, v = Math.max(0, Math.min(100, value || 0))
  const id = useId()
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs><linearGradient id={id}><stop offset="0" style={{ stopColor: 'var(--accent)' }} /><stop offset="1" style={{ stopColor: 'var(--accent-2)' }} /></linearGradient></defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={stroke} />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={`url(#${id})`} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - v / 100) }} transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  )
}

/* Petit histogramme (7 jours…) avec ligne d'objectif facultative */
export function Bars({ data, goal, height = 140, format = (v) => v }) {
  const max = Math.max(goal || 0, ...data.map((d) => d.value), 1)
  return (
    <div className="relative" style={{ height }}>
      {goal ? <div className="pointer-events-none absolute inset-x-0 border-t border-dashed border-sand/70" style={{ bottom: `calc(20px + ${(goal / max) * (height - 44)}px)` }} /> : null}
      <div className="flex h-full items-end gap-2">
        {data.map((d, i) => (
          <div key={d.key} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5" title={`${d.label} : ${format(d.value)}`}>
            <span className={cx('h-[14px] text-[10.5px] font-medium tabular-nums', d.highlight ? 'text-accent' : 'text-muted')}>{d.value ? format(d.value) : ''}</span>
            <motion.div className={cx('w-full max-w-8 rounded-md', d.highlight ? 'bg-accent' : d.value >= (goal || Infinity) ? 'bg-accent/70' : 'bg-accent/30')}
              initial={{ height: 0 }} animate={{ height: Math.max(3, (d.value / max) * (height - 44)) }} transition={{ duration: 0.7, delay: i * 0.04, ease: [0.2, 0.8, 0.2, 1] }} />
            <span className={cx('h-[14px] text-[11px] capitalize', d.highlight ? 'font-semibold text-ink' : 'text-muted')}>{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------- Onglets segmentés ---------- */
export function Segmented({ value, onChange, options, className }) {
  return (
    <div className={cx('inline-flex rounded-xl bg-surface-2 p-1', className)} role="tablist">
      {options.map((o) => (
        <button type="button" key={o.value} role="tab" aria-selected={value === o.value} onClick={() => onChange(o.value)}
          className={cx('relative whitespace-nowrap rounded-lg px-3 py-1.5 text-[13px] font-medium transition', value === o.value ? 'text-ink' : 'text-muted hover:text-ink')}>
          {value === o.value && <motion.span layoutId={`seg-${options.map((x) => x.value).join('')}`} className="absolute inset-0 rounded-lg bg-surface shadow-sm" transition={{ type: 'spring', bounce: 0.18, duration: 0.45 }} />}
          <span className="relative">{o.label}{o.count != null && <span className="ml-1.5 text-[11px] text-muted">{o.count}</span>}</span>
        </button>
      ))}
    </div>
  )
}

/* ---------- Statistique ---------- */
export function Stat({ icon: Icon, label, value, hint }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
      className="flex items-center gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-4 shadow-soft sm:p-5">
      <span className="hidden size-11 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent min-[420px]:grid"><Icon size={20} strokeWidth={1.9} /></span>
      <div className="min-w-0">
        <p className="text-[12.5px] text-muted">{label}</p>
        <p className="font-serif text-[30px] leading-none tabular-nums text-ink">{value}</p>
        {hint && <p className="mt-1 truncate text-[12px] text-muted">{hint}</p>}
      </div>
    </motion.div>
  )
}

export function Empty({ icon: Icon, children, action }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line px-4 py-8 text-center">
      {Icon && <Icon size={26} strokeWidth={1.5} className="text-muted" />}
      <p className="text-[13.5px] text-muted">{children}</p>
      {action}
    </div>
  )
}

/* ---------- Case à cocher ---------- */
export function Check2({ checked, onChange, label, className }) {
  return (
    <button type="button" role="checkbox" aria-checked={!!checked} aria-label={label} onClick={onChange}
      className={cx('grid size-[22px] shrink-0 place-items-center rounded-[7px] border-[1.5px] transition active:scale-90', checked ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-surface hover:border-accent', className)}>
      <AnimatePresence>{checked && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}><Check size={14} strokeWidth={3} /></motion.span>}</AnimatePresence>
    </button>
  )
}

/* Coche purement visuelle (à placer dans un bouton déjà cliquable) */
export function CheckMark({ checked }) {
  return (
    <span aria-hidden="true" className={cx('grid size-[22px] shrink-0 place-items-center rounded-[7px] border-[1.5px] transition', checked ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-surface')}>
      {checked && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}><Check size={14} strokeWidth={3} /></motion.span>}
    </span>
  )
}

/* ---------- Fenêtre modale (dialog natif : Échap et focus gérés par le navigateur) ---------- */
export function Modal({ open, onClose, title, children, footer, width = 460 }) {
  const ref = useRef(null)
  useEffect(() => {
    const d = ref.current; if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={ref} className="modal" onClose={onClose} onCancel={(e) => { e.preventDefault(); onClose() }}
      onClick={(e) => { if (e.target === ref.current) onClose() }}>
      {open && (
        <div className="modal-panel m-auto w-[92vw] rounded-3xl border border-line bg-surface p-6 text-ink shadow-2xl" style={{ maxWidth: width }}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-serif text-[28px] leading-tight">{title}</h2>
            <IconButton icon={X} label="Fermer" onClick={onClose} />
          </div>
          {children}
          {footer && <div className="mt-6 flex flex-wrap items-center gap-2">{footer}</div>}
        </div>
      )}
    </dialog>
  )
}

export function Field({ label, children, className, group }) {
  /* group : pour un ensemble de boutons (un <label> ne doit contenir qu'un seul champ) */
  if (group) return <div role="group" aria-label={typeof label === 'string' ? label : undefined} className={cx('block', className)}><span className="label">{label}</span>{children}</div>
  return <label className={cx('block', className)}><span className="label">{label}</span>{children}</label>
}

/* ---------- Notifications ---------- */
const useToasts = create((set) => ({ items: [], push: (t) => set((s) => ({ items: [...s.items.slice(-2), t] })), drop: (id) => set((s) => ({ items: s.items.filter((x) => x.id !== id) })) }))
export function toast(message, action) {
  const id = Math.random().toString(36).slice(2)
  useToasts.getState().push({ id, message, action })
  setTimeout(() => useToasts.getState().drop(id), action ? 6000 : 3200)
}
export function Toaster() {
  const { items, drop } = useToasts()
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex flex-col items-center gap-2 px-4 lg:bottom-6" role="status" aria-live="polite">
      <AnimatePresence>
        {items.map((t) => (
          <motion.div key={t.id} layout initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.96 }}
            className="pointer-events-auto flex max-w-md items-center gap-4 rounded-2xl bg-ink px-4 py-3 text-[13.5px] text-bg shadow-xl">
            <span>{t.message}</span>
            {t.action && <button className="shrink-0 font-semibold text-accent-soft underline-offset-2 hover:underline" onClick={() => { t.action.run(); drop(t.id) }}>{t.action.label}</button>}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
