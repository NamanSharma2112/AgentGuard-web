import { motion, useInView } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useReducedMotion } from '../lib/hooks'
import { CopyButton } from './ui'

export type Line = { t: string; c?: 'dim' | 'high' | 'medium' | 'low' | 'ok' | 'accent' | 'bold' }

const color: Record<NonNullable<Line['c']>, string> = {
  dim: 'text-white/40',
  high: 'text-[#ff7b7f]',
  medium: 'text-[#ffc24b]',
  low: 'text-white/60',
  ok: 'text-[#5fd394]',
  accent: 'text-[#ff8a5c]',
  bold: 'text-white font-medium',
}

/**
 * Dark terminal that types the command, then streams the output line by line.
 * Re-runs whenever `command` changes; shows everything at once with reduced motion.
 */
export function Terminal({ command, lines, tabs }: { command: string; lines: Line[]; tabs?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.3 })
  const reduced = useReducedMotion()
  const [typed, setTyped] = useState(0)
  const [shown, setShown] = useState(0)
  const bodyRef = useRef<HTMLDivElement>(null)
  // keep the newest line in view, like a real terminal
  useEffect(() => {
    const el = bodyRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [shown])

  useEffect(() => {
    if (!inView) return
    if (reduced) {
      setTyped(command.length)
      setShown(lines.length)
      return
    }
    setTyped(0)
    setShown(0)
    let i = 0
    let j = 0
    let id = window.setInterval(() => {
      i++
      setTyped(i)
      if (i >= command.length) {
        window.clearInterval(id)
        id = window.setTimeout(function stream() {
          j++
          setShown(j)
          if (j < lines.length) id = window.setTimeout(stream, lines[j - 1]?.t === '' ? 60 : 38)
        }, 260)
      }
    }, 22)
    return () => {
      window.clearInterval(id)
      window.clearTimeout(id)
    }
  }, [command, lines, inView, reduced])

  const done = typed >= command.length

  return (
    <div ref={ref} className="overflow-hidden rounded-2xl border border-black/80 bg-[#0d0d0c] shadow-[0_30px_60px_-30px_rgb(0_0_0/0.45)]">
      <div className="flex items-center gap-2 border-b border-white/10 py-2 pr-2 pl-4">
        <span className="size-2.5 rounded-full bg-white/15" />
        <span className="size-2.5 rounded-full bg-white/15" />
        <span className="size-2.5 rounded-full bg-white/15" />
        <div className="ml-3 min-w-0 flex-1">{tabs}</div>
        <CopyButton text={command} label="Copy command" className="!size-7 shrink-0 text-white/50 hover:!bg-white/10 hover:!text-white" />
      </div>
      <div ref={bodyRef} className="no-scrollbar h-[468px] overflow-x-auto overflow-y-hidden p-4 font-mono text-[12px] leading-[1.75] text-white/85 sm:p-5">
        <div className="whitespace-pre-wrap break-all">
          <span className="text-[#ff8a5c]">~/repo</span> <span className="text-white/40">$</span> {command.slice(0, typed)}
          {!done && <span className="ml-px inline-block h-[1.1em] w-[7px] translate-y-[3px] bg-white/80" style={{ animation: 'blink 1s steps(1) infinite' }} />}
        </div>
        <div className="mt-2">
          {lines.slice(0, shown).map((l, i) => (
            <motion.div
              key={i}
              initial={reduced ? false : { opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className={`w-max whitespace-pre ${l.c ? color[l.c] : ''}`}
            >
              {l.t || '\u00a0'}
            </motion.div>
          ))}
          {done && shown >= lines.length && (
            <div className="mt-1">
              <span className="text-[#ff8a5c]">~/repo</span> <span className="text-white/40">$</span>{' '}
              <span className="inline-block h-[1.1em] w-[7px] translate-y-[3px] bg-white/80" style={{ animation: 'blink 1s steps(1) infinite' }} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
