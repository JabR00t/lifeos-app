/* Routes de l'application. HashRouter : fonctionne sans configuration serveur (GitHub Pages, fichier local…). */
import { useEffect, lazy, Suspense } from 'react'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import { useSettings } from './store'
import Shell from './components/layout/Shell'

/* Chaque page est chargée à la demande : premier affichage plus rapide */
const Welcome = lazy(() => import('./pages/Welcome'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Productivity = lazy(() => import('./pages/Productivity'))
const Health = lazy(() => import('./pages/Health'))
const Reading = lazy(() => import('./pages/Reading'))
const Spiritual = lazy(() => import('./pages/Spiritual'))
const Growth = lazy(() => import('./pages/Growth'))
const Settings = lazy(() => import('./pages/Settings'))

/* Applique le thème (clair, sombre ou selon l'appareil) sur <html> */
function useTheme() {
  const theme = useSettings((s) => s.theme)
  const harmony = useSettings((s) => s.harmony)
  useEffect(() => { document.documentElement.dataset.palette = harmony }, [harmony])
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)')
    const apply = () => document.documentElement.classList.toggle('dark', theme === 'dark' || (theme === 'auto' && mq.matches))
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [theme])
}

export default function App() {
  useTheme()
  return (
    <MotionConfig reducedMotion="user">
      <HashRouter>
        <Suspense fallback={<div className="min-h-dvh" />}>
        <Routes>
          <Route path="/" element={<Welcome />} />
          <Route path="/app" element={<Shell />}>
            <Route index element={<Dashboard />} />
            <Route path="productivite" element={<Productivity />} />
            <Route path="sante" element={<Health />} />
            <Route path="lecture" element={<Reading />} />
            <Route path="spiritualite" element={<Spiritual />} />
            <Route path="developpement" element={<Growth />} />
            <Route path="parametres" element={<Settings />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </HashRouter>
    </MotionConfig>
  )
}
