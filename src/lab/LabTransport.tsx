import { Pause, Play, RotateCcw } from 'lucide-react'
import type { CSSProperties, ReactNode } from 'react'
import { formatDecimal } from '../format'
import type { usePlayback } from './usePlayback'

interface LabTransportProps {
  clock: ReturnType<typeof usePlayback>
  durationS: number
  status: string
  blocked?: boolean
  hideTime?: boolean
  secondsPerPlaybackSecond?: number
  open: boolean
  children: ReactNode
}

export function LabTransport({ clock, durationS, status, blocked, hideTime, secondsPerPlaybackSecond = 1, open, children }: LabTransportProps) {
  const progress = durationS > 0 ? clock.timeS / durationS : 0
  const currentTime = formatDecimal(clock.timeS * secondsPerPlaybackSecond)
  const totalTime = formatDecimal(durationS * secondsPerPlaybackSecond)

  return (
    <section id="lab-panel-transport" className="lab-transport lab-glass" aria-label="Wiedergabe und Messwerte" hidden={!open}>
      {children}
      <div className="lab-playback" aria-label="Wiedergabe">
        <button type="button" className="lab-play" disabled={blocked} onClick={clock.togglePlaying} aria-label={clock.playing ? 'Simulation pausieren' : 'Simulation starten'} title={clock.playing ? 'Pausieren' : 'Starten'}>
          {clock.playing ? <Pause size={18} fill="currentColor" aria-hidden="true" /> : <Play size={18} fill="currentColor" aria-hidden="true" />}
        </button>
        <button type="button" className="lab-icon lab-rewind" onClick={() => clock.seek(0)} aria-label="Messung zurücksetzen" title="Messung zurücksetzen"><RotateCcw size={16} aria-hidden="true" /></button>
        <span className="lab-time" data-unknown={hideTime || undefined} aria-label={hideTime ? 'Zeit unbekannt' : undefined}>{hideTime ? '?' : currentTime} s</span>
        <input type="range" className="lab-range lab-timeline" aria-label={hideTime ? 'Versuchsfortschritt' : 'Simulationszeit'} aria-valuetext={hideTime ? `${Math.round(progress * 100)} Prozent` : `${currentTime} Sekunden`} min={0} max={1000} step={5} value={Math.round(progress * 200) * 5} disabled={blocked} style={{ '--progress': `${progress * 100}%` } as CSSProperties} onChange={(event) => clock.seek(event.currentTarget.valueAsNumber / 1000 * durationS)} />
        <span className="lab-time lab-total-time" data-unknown={hideTime || undefined} aria-label={hideTime ? 'Gesamtzeit unbekannt' : undefined}>{hideTime ? '?' : totalTime} s</span>
        <button type="button" className="lab-speed" aria-label="Zeitlupe" aria-pressed={clock.slow} title="Zeitlupe ein- oder ausschalten" onClick={clock.toggleSpeed}>{clock.slow ? '¼×' : '1×'}</button>
        <span className={`lab-status${blocked ? ' lab-status--blocked' : ''}`} role="status"><span />{status}</span>
      </div>
    </section>
  )
}
