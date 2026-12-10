import { useTexture } from '@react-three/drei'
import { useEffect, useMemo } from 'react'
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, Texture } from 'three'

const materialsPath = `${import.meta.env.BASE_URL}materials/`

export const workshopEnvironment = `${materialsPath}workshop.hdr`

export function paintedTexture(
  width: number,
  height: number,
  draw: (context: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (context) draw(context)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

function veneer(texture: Texture, repeats: [number, number], colored = false) {
  const map = texture.clone()
  map.wrapS = RepeatWrapping
  map.wrapT = RepeatWrapping
  map.rotation = Math.PI / 2
  map.center.set(0.5, 0.5)
  map.repeat.set(...repeats)
  map.anisotropy = 8
  if (colored) map.colorSpace = SRGBColorSpace
  map.needsUpdate = true
  return map
}

export function useOak(repeatX: number, repeatY: number) {
  const [color, normal, roughness] = useTexture([
    `${materialsPath}oak-color.jpg`,
    `${materialsPath}oak-normal.jpg`,
    `${materialsPath}oak-roughness.jpg`,
  ])

  const maps = useMemo(() => {
    const repeats: [number, number] = [repeatX, repeatY]
    return {
      map: veneer(color, repeats, true),
      normalMap: veneer(normal, repeats),
      roughnessMap: veneer(roughness, repeats),
    }
  }, [color, normal, roughness, repeatX, repeatY])

  useEffect(() => () => Object.values(maps).forEach((map) => map.dispose()), [maps])
  return maps
}

export function useBrushedSteel() {
  const map = useMemo(() => paintedTexture(512, 256, (context) => {
    context.fillStyle = '#d7dade'
    context.fillRect(0, 0, 512, 256)
    let seed = 1421
    const random = () => {
      seed = (seed * 48271) % 2147483647
      return seed / 2147483647
    }
    for (let index = 0; index < 1150; index += 1) {
      const y = random() * 256
      const gray = random() > 0.48 ? 242 : 113
      context.fillStyle = `rgba(${gray}, ${gray}, ${gray}, ${random() * 0.25})`
      context.fillRect(random() * 512, y, 18 + random() * 345, random() + 0.15)
    }
  }), [])

  useEffect(() => () => map.dispose(), [map])
  return map
}
