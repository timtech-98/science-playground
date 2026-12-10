import { useEffect, useMemo, useRef } from 'react'
import type { BenchGraph } from './benchTypes'
import { formatDecimal } from '../format'

const width = 400
const height = 108
const padding = 9

interface GraphProps<Sample> {
  graph: BenchGraph<Sample>
  samples: readonly Sample[]
  currentSample: Sample
  progress: number
  duration: number
  secondsPerPlaybackSecond?: number
  onSeek: (timeS: number) => void
}

export function BenchGraphView<Sample>({ graph, samples, currentSample, progress, duration, secondsPerPlaybackSecond = 1, onSeek }: GraphProps<Sample>) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const values = useMemo(() => samples.map(graph.value), [graph, samples])
  const min = Math.min(0, ...values)
  const max = Math.max(0, ...values)
  const currentValue = `${formatDecimal(graph.value(currentSample))} ${graph.unit}`
  const physicalTime = duration * secondsPerPlaybackSecond

  useEffect(() => {
    const context = canvas.current?.getContext('2d')
    if (!context) return
    context.clearRect(0, 0, width, height)
    if (values.length < 2) return
    const range = max - min || 1
    const y = (value: number) => height - padding - (value - min) / range * (height - 2 * padding)

    context.lineWidth = 1
    context.strokeStyle = '#2b3b50'
    context.beginPath()
    for (let line = 1; line < 5; line += 1) {
      const x = line * width / 5
      context.moveTo(x, 0)
      context.lineTo(x, height)
    }
    context.moveTo(0, y(0))
    context.lineTo(width, y(0))
    context.stroke()
    context.beginPath()
    context.lineWidth = 2.5
    context.strokeStyle = graph.color ?? '#91baff'
    for (const [index, value] of values.entries()) {
      const x = index / (values.length - 1) * width
      if (index === 0) context.moveTo(x, y(value))
      else context.lineTo(x, y(value))
    }
    context.stroke()
  }, [graph, values, min, max])

  return (
    <figure className="bench-graph">
      <figcaption><span>{graph.label}</span><span className="bench-graph-value">{currentValue}</span></figcaption>
      <div className="bench-graph-body">
        <div className="bench-graph-scale" aria-hidden="true"><span>{formatDecimal(max)}</span><span>{formatDecimal(min)}</span></div>
        <div className="bench-graph-plot">
          <canvas ref={canvas} width={width} height={height} role="img" aria-label={`${graph.label} über der Zeit`} />
          <span aria-hidden="true" className="bench-graph-cursor" style={{ left: `min(${progress * 100}%, calc(100% - 1px))` }} />
          <input type="range" className="bench-graph-seek" aria-label={`Zeitpunkt im Diagramm ${graph.label}`}
            aria-valuetext={`${formatDecimal(progress * physicalTime)} Sekunden, ${currentValue}`}
            min={0} max={1000} step={5} value={Math.round(progress * 200) * 5}
            onChange={(event) => onSeek(event.currentTarget.valueAsNumber / 1000 * duration)} />
        </div>
      </div>
      <div className="bench-graph-axis"><span>0 s</span><span>{formatDecimal(physicalTime)} s</span></div>
    </figure>
  )
}
