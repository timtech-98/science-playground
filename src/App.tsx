import { Suspense, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { ArrowRight } from 'lucide-react'
import { libraryHref, subjects } from './catalog'
import { Sidebar } from './navigation/Sidebar'
import HomePage from './pages/HomePage'
import KnowledgePage from './pages/KnowledgePage'
import LearningPathsPage from './pages/LearningPathsPage'
import LibraryPage from './pages/LibraryPage'
import { readRoute } from './routes'

const compactNavigation = '(max-width: 760px)'
const pageTitles: Partial<Record<ReturnType<typeof readRoute>['page'], string>> = {
  library: 'Experimentbibliothek',
  paths: 'Lernpfade',
  knowledge: 'Wissensbasis',
}

function subscribeToHash(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

function getHash() {
  return window.location.hash
}

function subscribeToNavigationSize(onChange: () => void) {
  const query = window.matchMedia(compactNavigation)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function isCompactNavigation() {
  return window.matchMedia(compactNavigation).matches
}

function focusPage() {
  const main = document.getElementById('main-content')
  main?.setAttribute('tabindex', '-1')
  main?.focus({ preventScroll: true })
}

export default function App() {
  const hash = useSyncExternalStore(subscribeToHash, getHash)
  const compact = useSyncExternalStore(subscribeToNavigationSize, isCompactNavigation)
  const [desktopOpen, setDesktopOpen] = useState(true)
  const route = readRoute(hash)
  const previousHash = useRef(hash)
  const lab = route.page === 'lab' ? route.experiment : undefined
  const Lab = lab?.status === 'ready' ? lab.Lab : undefined
  const title = lab?.title ?? pageTitles[route.page]

  useEffect(() => {
    document.title = title ? `${title} · Science Playground` : 'Science Playground · Interaktives 3D-Labor'
    if (previousHash.current !== hash) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      focusPage()
      previousHash.current = hash
    }
  }, [hash, title])

  return (
    <div className="app-shell" data-page={Lab ? 'lab' : lab ? 'planned' : route.page} data-sidebar-open={!compact && desktopOpen}>
      <a className="skip-link" href="#main-content" onClick={(event) => { event.preventDefault(); focusPage() }}>Zum Inhalt</a>
      <Sidebar route={route} compact={compact} desktopOpen={desktopOpen} onToggleDesktop={() => setDesktopOpen((open) => !open)} />
      <div className="app-content">
        {route.page === 'home' && <HomePage />}
        {route.page === 'library' && <LibraryPage subject={route.subject} />}
        {route.page === 'paths' && <LearningPathsPage pathId={route.pathId} />}
        {route.page === 'knowledge' && <KnowledgePage />}
        {Lab && lab && (
          <main id="main-content" className="lab-route" aria-label={lab.title}>
            <Suspense fallback={<div className="app-loading" role="status"><span />Labor wird geladen …</div>}>
              <Lab key={lab.id} title={lab.title} subject={subjects[lab.subject].label} category={lab.category} />
            </Suspense>
          </main>
        )}
        {(route.page === 'missing' || lab?.status === 'planned') && (
          <main id="main-content" className="app-missing">
            <h1>{lab?.title ?? 'Seite nicht gefunden'}</h1>
            {lab && <p>Dieses Experiment ist geplant.</p>}
            <a className="app-lab-link" href={libraryHref(lab?.subject)}>Zur Experimentbibliothek <ArrowRight size={15} aria-hidden="true" /></a>
          </main>
        )}
      </div>
    </div>
  )
}
