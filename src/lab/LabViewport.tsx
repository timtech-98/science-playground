import { BookOpen, ChevronRight, Maximize, Minimize, Mouse, ScanLine, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Component, Suspense, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import './lab.css'

export interface LabTool {
  id: string
  label: string
  icon: LucideIcon
  expanded: boolean
  complete?: boolean
  onToggle: () => void
}

interface LabViewportProps {
  title: string
  subject: string
  category: string
  scene: ReactNode
  tools: LabTool[]
  transport?: ReactNode
  hint?: string
  guide?: ReactNode
  onCameraReset: () => void
  children: ReactNode
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed
      ? <div className="lab-loading">Fehler beim Laden der 3D-Ansicht. Parameter und Messwerte bleiben verfügbar.</div>
      : this.props.children
  }
}

export function LabViewport({ title, subject, category, scene, tools, transport, hint, guide, onCameraReset, children }: LabViewportProps) {
  const stage = useRef<HTMLElement>(null)
  const help = useRef<HTMLDialogElement>(null)
  const [fullscreen, setFullscreen] = useState(false)

  useEffect(() => {
    const syncFullscreen = () => setFullscreen(document.fullscreenElement === stage.current)
    document.addEventListener('fullscreenchange', syncFullscreen)
    return () => document.removeEventListener('fullscreenchange', syncFullscreen)
  }, [])

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement === stage.current) await document.exitFullscreen()
      else await stage.current?.requestFullscreen()
    } catch {
      setFullscreen(false)
    }
  }

  return (
    <section className="lab-viewport" ref={stage} aria-labelledby="lab-title">
      <div className="lab-scene">
        <SceneBoundary>
          <Suspense fallback={<div className="lab-loading" role="status">Versuchsaufbau wird geladen …</div>}>{scene}</Suspense>
        </SceneBoundary>
      </div>
      <div className="lab-shade" aria-hidden="true" />

      <div className="lab-hud">
        <div className="lab-topbar">
          <div className="lab-title">
            <p><span>{subject}</span><ChevronRight size={12} aria-hidden="true" /><span>{category}</span></p>
            <h1 id="lab-title">{title}</h1>
          </div>

          <div className="lab-tools lab-glass" role="group" aria-label="Labor-Overlays">
            {tools.map(({ id, label, icon: Icon, expanded, complete, onToggle }) => (
              <button key={id} id={`lab-tool-${id}`} type="button" className="lab-tool" aria-label={complete ? `${label}, gelöst` : undefined} aria-expanded={expanded} aria-controls={`lab-panel-${id}`} onClick={onToggle}>
                <Icon size={16} aria-hidden="true" /><span>{label}</span>
                {complete && <span className="lab-completed" aria-hidden="true" title="Gelöst" />}
              </button>
            ))}
          </div>

          <div className="lab-camera lab-glass" role="group" aria-label="Ansicht und Hilfe">
            {guide && <button type="button" className="lab-icon" aria-label="Versuchsanleitung" title="Versuchsanleitung" onClick={() => help.current?.showModal()}><BookOpen size={17} aria-hidden="true" /></button>}
            <button type="button" className="lab-icon" aria-label="Kamera zurücksetzen" title="Kamera zurücksetzen" onClick={onCameraReset}><ScanLine size={18} aria-hidden="true" /></button>
            {document.fullscreenEnabled && <button type="button" className="lab-icon" aria-label={fullscreen ? 'Vollbild verlassen' : 'Vollbild öffnen'} title={fullscreen ? 'Vollbild verlassen' : 'Vollbild öffnen'} onClick={toggleFullscreen}>
              {fullscreen ? <Minimize size={16} aria-hidden="true" /> : <Maximize size={16} aria-hidden="true" />}
            </button>}
          </div>
        </div>

        <div className="lab-panels">{children}</div>
        <div className="lab-dock">
          {transport}
          {hint && <div className="lab-hint"><Mouse size={14} aria-hidden="true" />{hint}</div>}
        </div>
      </div>

      {guide && <dialog className="lab-guide lab-glass" ref={help} aria-labelledby="lab-guide-title">
        <div className="lab-panel-heading">
          <BookOpen size={17} aria-hidden="true" /><h2 id="lab-guide-title">Versuchsanleitung</h2>
          <button type="button" className="lab-icon" aria-label="Anleitung schließen" onClick={() => help.current?.close()}><X size={18} aria-hidden="true" /></button>
        </div>
        {guide}
        <button type="button" className="lab-primary" onClick={() => help.current?.close()}>Zum Versuch</button>
      </dialog>}
    </section>
  )
}

interface LabPanelProps {
  id: string
  label: string
  icon: LucideIcon
  side: 'left' | 'right'
  open: boolean
  actions?: ReactNode
  onClose: () => void
  children: ReactNode
}

export function LabPanel({ id, label, icon: Icon, side, open, actions, onClose, children }: LabPanelProps) {
  function closePanel(origin: HTMLElement) {
    onClose()
    origin.ownerDocument.getElementById(`lab-tool-${id}`)?.focus()
  }

  return (
    <section id={`lab-panel-${id}`} className={`lab-panel lab-glass lab-panel--${side}`} aria-labelledby={`lab-heading-${id}`} hidden={!open} onKeyDown={(event) => {
      if (event.key === 'Escape') closePanel(event.currentTarget)
    }}>
      <div className="lab-panel-heading">
        <Icon size={17} aria-hidden="true" /><h2 id={`lab-heading-${id}`}>{label}</h2>
        {actions}
        <button type="button" className="lab-icon" aria-label={`${label} schließen`} title={`${label} schließen`} onClick={(event) => closePanel(event.currentTarget)}><X size={17} aria-hidden="true" /></button>
      </div>
      {children}
    </section>
  )
}
