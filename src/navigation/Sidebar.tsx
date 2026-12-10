import { Atom, BookOpen, FlaskConical, House, Layers3, PanelLeftClose, PanelLeftOpen, Thermometer, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { libraryHref, subjects } from '../catalog'
import type { Subject } from '../catalog'
import type { readRoute } from '../routes'

const subjectIcons = { physics: Atom, chemistry: FlaskConical, thermal: Thermometer }
const pages = [
  { id: 'home', href: '#/', label: 'Startseite', Icon: House },
  { id: 'library', href: libraryHref(), label: 'Experimente', Icon: FlaskConical },
  { id: 'paths', href: '#/lernpfade', label: 'Lernpfade', Icon: Layers3 },
  { id: 'knowledge', href: '#/wissensbasis', label: 'Wissensbasis', Icon: BookOpen },
] as const

interface SidebarProps {
  route: ReturnType<typeof readRoute>
  compact: boolean
  desktopOpen: boolean
  onToggleDesktop: () => void
}

function SidebarLinks({ route, onNavigate }: { route: SidebarProps['route']; onNavigate?: (event: MouseEvent<HTMLAnchorElement>) => void }) {
  const subject = route.page === 'lab' ? route.experiment.subject : route.page === 'library' ? route.subject : undefined

  return (
    <>
      <a className="app-brand" href="#/" aria-label="Science Playground · Startseite" onClick={onNavigate}>
        <span className="app-brand-mark"><FlaskConical size={23} strokeWidth={1.7} aria-hidden="true" /></span>
        <span>Science <strong>Playground</strong></span>
      </a>

      <nav className="app-nav" aria-label="Hauptnavigation">
        {pages.map(({ id, href, label, Icon }) => {
          const inPath = id === 'paths' && route.page === 'paths' && Boolean(route.pathId)
          const current = route.page === id && !inPath && (id !== 'library' || subject === undefined)
          const inExperiments = id === 'library' && (route.page === 'library' || route.page === 'lab')
          return <a key={id} href={href} aria-current={current ? 'page' : inExperiments || inPath ? 'location' : undefined} onClick={onNavigate}><Icon size={18} strokeWidth={1.7} aria-hidden="true" />{label}</a>
        })}
      </nav>

      <nav className="app-nav app-subjects" aria-labelledby="app-subjects-heading">
        <h2 id="app-subjects-heading">Fächer</h2>
        {(Object.keys(subjects) as Subject[]).map((id) => {
          const Icon = subjectIcons[id]
          return <a key={id} href={libraryHref(id)} aria-current={subject === id ? route.page === 'lab' ? 'location' : 'page' : undefined} onClick={onNavigate}><Icon size={18} strokeWidth={1.7} aria-hidden="true" />{subjects[id].label}</a>
        })}
      </nav>
    </>
  )
}

function MobileSidebar({ route }: Pick<SidebarProps, 'route'>) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const closeOnNavigation = () => dialog.current?.close()
    window.addEventListener('hashchange', closeOnNavigation)
    return () => window.removeEventListener('hashchange', closeOnNavigation)
  }, [])

  function showMenu() {
    dialog.current?.showModal()
    setOpen(true)
  }

  function hideMenu() {
    dialog.current?.close()
  }

  function navigate(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) hideMenu()
  }

  return (
    <>
      <button type="button" className="app-menu-toggle" aria-label="Navigation einblenden" title="Navigation einblenden" aria-controls="app-navigation" aria-expanded={open} onClick={showMenu}>
        <PanelLeftOpen size={20} aria-hidden="true" />
      </button>
      <dialog ref={dialog} id="app-navigation" className="app-sidebar app-sidebar-dialog" aria-label="Navigation" onClose={() => setOpen(false)} onClick={(event) => { if (event.target === event.currentTarget) hideMenu() }}>
        <div className="app-sidebar-surface">
          <button type="button" className="app-menu-toggle app-menu-dismiss" aria-label="Navigation ausblenden" title="Navigation ausblenden" onClick={hideMenu} autoFocus>
            <X size={17} aria-hidden="true" />
          </button>
          <SidebarLinks route={route} onNavigate={navigate} />
        </div>
      </dialog>
    </>
  )
}

export function Sidebar({ route, compact, desktopOpen, onToggleDesktop }: SidebarProps) {
  const toggle = useRef<HTMLButtonElement>(null)
  if (compact) return <MobileSidebar route={route} />

  const label = desktopOpen ? 'Navigation ausblenden' : 'Navigation einblenden'
  const ToggleIcon = desktopOpen ? PanelLeftClose : PanelLeftOpen

  return (
    <>
      <button ref={toggle} type="button" className="app-menu-toggle" aria-label={label} title={label} aria-controls="app-navigation" aria-expanded={desktopOpen} onClick={onToggleDesktop}>
        <ToggleIcon size={19} aria-hidden="true" />
      </button>
      <aside id="app-navigation" className="app-sidebar" aria-label="Navigation" hidden={!desktopOpen} onKeyDown={(event) => {
        if (event.key !== 'Escape') return
        onToggleDesktop()
        toggle.current?.focus()
      }}>
        <div className="app-sidebar-surface"><SidebarLinks route={route} /></div>
      </aside>
    </>
  )
}
