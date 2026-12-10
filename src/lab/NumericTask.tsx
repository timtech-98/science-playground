import { SlidersHorizontal } from 'lucide-react'
import { useId, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'

export interface NumericTaskDefinition<Parameters> {
  progressKey: string
  title: string
  prompt: ReactNode
  preset: Parameters
  input: {
    label: string
    unit: string
    placeholder: string
    min: number
    max: number
  }
  expected: number
  tolerance: number
  feedback: { invalid: string; retry: string; solved: string }
}

export function useTaskProgress(progressKey: string) {
  const [solved, setSolved] = useState(() => {
    try {
      return localStorage.getItem(progressKey) === 'solved'
    } catch {
      return false
    }
  })

  function markSolved() {
    setSolved(true)
    try {
      localStorage.setItem(progressKey, 'solved')
    } catch {
      // The solved state is available for the current visit.
    }
  }

  return { solved, markSolved }
}

interface NumericTaskProps<Parameters> {
  definition: NumericTaskDefinition<Parameters>
  onApply: (preset: Parameters) => void
  onSolved: () => void
}

export function NumericTask<Parameters>({ definition, onApply, onSolved }: NumericTaskProps<Parameters>) {
  const answerId = useId()
  const [answer, setAnswer] = useState('')
  const [result, setResult] = useState<keyof typeof definition.feedback | null>(null)
  const { input } = definition

  function checkAnswer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const raw = answer.trim().replace(',', '.')
    const value = /^-?\d+(\.\d+)?$/.test(raw) ? Number(raw) : NaN
    if (!Number.isFinite(value) || value < input.min || value > input.max) {
      setResult('invalid')
    } else if (Math.abs(value - definition.expected) > definition.tolerance) {
      setResult('retry')
    } else {
      setResult('solved')
      onSolved()
    }
  }

  return (
    <div className="lab-task">
      <h3>{definition.title}</h3>
      <p>{definition.prompt}</p>
      <button type="button" className="lab-secondary" onClick={() => onApply(definition.preset)}><SlidersHorizontal size={15} aria-hidden="true" /> Versuchswerte laden</button>
      <form onSubmit={checkAnswer}>
        <label htmlFor={answerId}>{input.label}</label>
        <div className="lab-task-input-row">
          <div className="lab-task-input"><input id={answerId} value={answer} onChange={(event) => { setAnswer(event.currentTarget.value); setResult(null) }} inputMode="decimal" autoComplete="off" maxLength={12} placeholder={input.placeholder} /><span>{input.unit}</span></div>
          <button type="submit" className="lab-primary">Prüfen</button>
        </div>
      </form>
      {result && <p className={`lab-task-feedback${result === 'solved' ? ' lab-task-feedback--solved' : ''}`} role="status">{definition.feedback[result]}</p>}
    </div>
  )
}
