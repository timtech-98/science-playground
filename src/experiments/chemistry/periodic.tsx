import { RoundedBox } from '@react-three/drei'
import { useEffect, useMemo } from 'react'
import type { BenchDefinition, BenchSceneProps } from '../../lab/benchTypes'
import { elementAtGridCell, elementByAtomicNumber, elements } from '../../physics/chemistryElements'
import type { ChemicalElement } from '../../physics/chemistryElements'
import { paintedTexture } from '../../scene/materials'
import { Inscription, Plate, Rod } from './objects'

const textureWidth = 1800
const textureHeight = 850
const cellWidth = 90
const cellHeight = 72
const columnPitch = 96
const rowPitch = 82
const gridLeft = 40
const gridTop = 54
const weightFormat = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 4 })

function familyColor({ series, group, atomicNumber }: ChemicalElement) {
  if (series) return series === 'Lanthanoide' ? '#583a71' : '#6f425f'
  if (group === 18) return '#414d80'
  if (group === 17) return '#385f5c'
  if (atomicNumber === 1) return '#38646c'
  if (group && group <= 2) return '#765734'
  if (group && group <= 12) return '#385575'
  return '#3d616b'
}

function PeriodicBoard({ sample, setValue, preview }: BenchSceneProps<ChemicalElement>) {
  const texture = useMemo(() => paintedTexture(textureWidth, textureHeight, (context) => {
    context.fillStyle = '#17212e'
    context.fillRect(0, 0, textureWidth, textureHeight)
    context.font = '600 23px "Segoe UI", sans-serif'
    context.fillStyle = '#bdc8d4'
    context.textAlign = 'center'
    for (let index = 0; index < 18; index += 1) {
      context.fillText(String(index + 1), gridLeft + index * columnPitch + cellWidth / 2, 37)
    }
    context.fillText('57–71', 40 + 2 * columnPitch + cellWidth / 2, 54 + 5 * rowPitch + 42)
    context.fillText('89–103', 40 + 2 * columnPitch + cellWidth / 2, 54 + 6 * rowPitch + 42)

    for (const element of elements) {
      const x = gridLeft + (element.column - 1) * columnPitch
      const y = gridTop + (element.row - 1) * rowPitch
      const selected = element.atomicNumber === sample.atomicNumber
      context.fillStyle = selected ? '#bcdef6' : familyColor(element)
      context.fillRect(x, y, cellWidth, cellHeight)
      context.strokeStyle = selected ? '#edfcff' : '#becde035'
      context.lineWidth = selected ? 5 : 2
      context.strokeRect(x + 1, y + 1, cellWidth - 2, cellHeight - 2)
      context.textAlign = 'left'
      context.font = '650 20px "Segoe UI", sans-serif'
      context.fillStyle = selected ? '#152537' : '#d9e4ef'
      context.fillText(String(element.atomicNumber), x + 7, y + 23)
      context.textAlign = 'center'
      context.font = '750 37px "Segoe UI", sans-serif'
      context.fillText(element.symbol, x + cellWidth / 2, y + 59)
    }
  }), [sample.atomicNumber])

  useEffect(() => () => texture.dispose(), [texture])

  return (
    <group>
      <Plate width={6.75} depth={1.75} color="#303944" />
      {[-2.4, 2.4].map((x) => <Rod key={x} start={[x, 0.2, -0.38]} end={[x, 2.8, -0.38]} radius={0.072} color="#ac9266" />)}
      <RoundedBox args={[6.64, 3.22, 0.16]} position={[0, 1.95, -0.21]} radius={0.045} smoothness={3} castShadow>
        <meshStandardMaterial color="#485461" metalness={0.7} roughness={0.31} />
      </RoundedBox>
      <mesh position={[0, 1.95, -0.122]} onClick={preview ? undefined : (event) => {
        if (!event.uv || event.delta > 4) return
        const x = event.uv.x * textureWidth - gridLeft
        const y = (1 - event.uv.y) * textureHeight - gridTop
        if (x < 0 || y < 0 || x % columnPitch >= cellWidth || y % rowPitch >= cellHeight) return
        const element = elementAtGridCell(Math.floor(x / columnPitch) + 1, Math.floor(y / rowPitch) + 1)
        if (element) {
          event.stopPropagation()
          setValue('element', element.atomicNumber)
        }
      }}>
        <planeGeometry args={[6.52, 3.08]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      <Inscription text={`${sample.atomicNumber} · ${sample.name}`} position={[0, 0.31, 0.86]} width={3.0} height={0.30} />
    </group>
  )
}

export const periodicDefinition: BenchDefinition<ChemicalElement> = {
  parameters: [
    { key: 'element', label: 'Element', initial: 6, min: 1, max: 118, step: 1,
      options: elements.map(({ atomicNumber, symbol, name }) => ({ value: atomicNumber, label: `${atomicNumber} · ${symbol} · ${name}` })) },
  ],
  sample: ({ element }) => elementByAtomicNumber(element),
  readings: (element) => [
    { label: 'Element', value: `${element.name} (${element.symbol})` },
    { label: 'Ordnungszahl', value: element.atomicNumber, digits: 0 },
    { label: 'Periode', value: element.period, digits: 0 },
    { label: element.series ? 'Reihe' : 'Gruppe', value: element.series ?? element.group ?? '—', digits: 0 },
    { label: 'Standard-Atomgewicht', value: element.standardWeight === undefined ? 'Kein Standardwert' : weightFormat.format(element.standardWeight) },
  ],
  Scene: PeriodicBoard,
  camera: { position: [1.9, 3.1, 10.8], target: [0, 1.75, 0], fov: 39 },
  notes: [
    'Wähle eines der 118 Elemente direkt auf der Tafel oder in der Liste. Die Ordnungszahl entspricht der Protonenzahl.',
    'Die Tafel zeigt sieben Perioden und 18 Gruppen. Lanthanoide und Actinoide stehen in eigenen Reihen unter der Haupttafel.',
    'Das Standard-Atomgewicht ist ein dimensionsloser Wert für die typische natürliche Isotopenzusammensetzung. Die Daten folgen den abgekürzten Empfehlungen der CIAAW.',
  ],
}
