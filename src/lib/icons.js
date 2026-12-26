/* Icônes proposées pour les objectifs et les habitudes */
import { GraduationCap, ShieldCheck, Code2, Plane, Home, Wallet, Heart, BookOpen, Activity, Leaf, Droplets, Sun, Moon, Dumbbell, Music, Palette, Brain, Sprout } from 'lucide-react'

export const ICONS = {
  graduation: GraduationCap, shield: ShieldCheck, code: Code2, plane: Plane, home: Home, wallet: Wallet,
  heart: Heart, book: BookOpen, activity: Activity, leaf: Leaf, droplet: Droplets, sun: Sun, moon: Moon,
  dumbbell: Dumbbell, music: Music, palette: Palette, brain: Brain, sprout: Sprout,
}
export const iconOf = (name) => ICONS[name] || Sprout
