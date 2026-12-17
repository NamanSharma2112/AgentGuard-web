import { useEffect, useState } from 'react'

export function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduced(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}

/** Runs `tick` every `ms` while `active`. */
export function useInterval(tick: () => void, ms: number, active = true) {
  useEffect(() => {
    if (!active) return
    const id = window.setInterval(tick, ms)
    return () => window.clearInterval(id)
  }, [tick, ms, active])
}
