import { useId } from 'react'

/* Logo LifeOS : une pousse dans un carré aux couleurs de l’harmonie */
export default function Logo({ small }) {
  const gid = useId()
  const s = small ? 30 : 34
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width={s} height={s} viewBox="0 0 64 64" aria-hidden="true">
        <defs><linearGradient id={gid} x1="0" y1="0" x2="1" y2="1"><stop offset="0" style={{ stopColor: 'var(--accent)' }} /><stop offset="1" style={{ stopColor: 'var(--accent-2)' }} /></linearGradient></defs>
        <rect width="64" height="64" rx="18" fill={`url(#${gid})`} />
        <path d="M32 50V30" stroke="var(--accent-ink)" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M32 33c-11 0-16-8-14-18 11-1 17 7 14 18z" fill="var(--accent-ink)" opacity=".75" />
        <path d="M32 28c2-10 9-15 19-13 1 10-5 16-19 13z" fill="var(--accent-ink)" />
      </svg>
      <span className={small ? 'font-serif text-[24px] leading-none' : 'font-serif text-[28px] leading-none'}>LifeOS</span>
    </span>
  )
}
