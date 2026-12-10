import { useEffect, useState } from 'react'

type Run = { durationS: number }
type Clock = { run: Run; timeS: number; startedAt: number | null }

export function usePlayback(run: Run) {
  const [clock, setClock] = useState<Clock>({ run, timeS: 0, startedAt: null })
  const [slow, setSlow] = useState(false)
  const timeS = clock.run === run ? clock.timeS : 0
  const startedAt = clock.run === run ? clock.startedAt : null
  const speed = slow ? 0.25 : 1
  const playing = startedAt !== null

  useEffect(() => {
    if (startedAt === null) return
    const start = startedAt
    let frame: number

    function tick(now: number) {
      const time = Math.min(run.durationS, Math.max(0, (now - start) * speed / 1000))
      const finished = time >= run.durationS
      setClock({ run, timeS: time, startedAt: finished ? null : start })
      if (!finished) frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [run, speed, startedAt])

  function seek(nextTime: number) {
    setClock({ run, timeS: nextTime, startedAt: null })
  }

  function togglePlaying() {
    if (run.durationS === 0) return
    if (playing) {
      seek(timeS)
      return
    }
    const resumeTime = timeS >= run.durationS ? 0 : timeS
    setClock({ run, timeS: resumeTime, startedAt: performance.now() - resumeTime * 1000 / speed })
  }

  function toggleSpeed() {
    const nextSpeed = slow ? 1 : 0.25
    if (playing) setClock({ run, timeS, startedAt: performance.now() - timeS * 1000 / nextSpeed })
    setSlow(!slow)
  }

  return { timeS, playing, slow, seek, togglePlaying, toggleSpeed }
}
