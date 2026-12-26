import { LayoutGrid, GraduationCap, HeartPulse, BookOpen, Moon, Sprout, Settings2 } from 'lucide-react'

/* Navigation principale : un lien par pilier */
export const NAV = [
  { to: '/app', label: 'Tableau de bord', short: 'Accueil', icon: LayoutGrid, end: true },
  { to: '/app/productivite', label: 'Productivité & Études', short: 'Études', icon: GraduationCap },
  { to: '/app/sante', label: 'Santé & Bien-être', short: 'Santé', icon: HeartPulse },
  { to: '/app/lecture', label: 'Lecture & Loisirs', short: 'Lecture', icon: BookOpen },
  { to: '/app/spiritualite', label: 'Spiritualité', short: 'Foi', icon: Moon },
  { to: '/app/developpement', label: 'Développement personnel', short: 'Évolution', icon: Sprout },
]
export const SETTINGS = { to: '/app/parametres', label: 'Paramètres', icon: Settings2 }
