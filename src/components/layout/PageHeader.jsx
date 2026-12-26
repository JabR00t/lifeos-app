/* En-tête de page : sur-titre, grand titre en serif, description et actions */
import { motion } from 'motion/react'

export default function PageHeader({ eyebrow, title, children, actions, icon: Icon }) {
  return (
    <motion.header initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
      className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between lg:mb-9">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-2 inline-flex items-center gap-2 text-[12.5px] font-medium text-accent">
            {Icon && <Icon size={15} strokeWidth={2} />}{eyebrow}
          </p>
        )}
        <h1 className="font-serif text-[40px] leading-[1.05] tracking-[-.01em] text-ink sm:text-[52px]">{title}</h1>
        {children && <p className="mt-2 max-w-xl text-[15px] text-ink-2">{children}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </motion.header>
  )
}
