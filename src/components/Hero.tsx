import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { useReducedMotion } from '../lib/hooks'
import { AGENT_FILES, INSTALL_CMD, REPO_URL } from '../lib/content'
import { AsciiCanvas } from './AsciiCanvas'
import { CopyButton } from './ui'

const SLIDES = [
  { key: 'scan', label: 'Scan', caption: 'Every agent file in the repo, read but never run.' },
  { key: 'reveal', label: 'Reveal', caption: 'Hidden text a reviewer cannot see, made visible.' },
  { key: 'mcp', label: 'Audit MCP', caption: 'Risky MCP servers flagged before your agent starts them.' },
  { key: 'gate', label: 'Gate CI', caption: 'Fail the build when a finding crosses your threshold.' },
]
const SLIDE_MS = 6000

const ease = [0.23, 1, 0.32, 1] as const

export function Hero() {
  const [index, setIndex] = useState(0)
  const [hover, setHover] = useState(false)
  const reduced = useReducedMotion()
  const next = () => setIndex((i) => (i + 1) % SLIDES.length)

  return (
    <section id="top" className="relative isolate overflow-hidden pt-16 pb-20 sm:pt-24">
      {/* Flanking ASCII art (desktop) */}
      <AsciiCanvas
        scene={index}
        mirror
        className="pointer-events-none absolute top-6 -left-16 -z-10 hidden h-[660px] w-[440px] opacity-90 [mask-image:radial-gradient(70%_60%_at_45%_45%,black_45%,transparent)] lg:block xl:left-0"
      />
      <AsciiCanvas
        scene={index}
        className="pointer-events-none absolute top-6 -right-16 -z-10 hidden h-[660px] w-[440px] opacity-90 [mask-image:radial-gradient(70%_60%_at_55%_45%,black_45%,transparent)] lg:block xl:right-0"
      />

      <div className="container-page relative flex flex-col items-center text-center">
        <motion.a
          href={`${REPO_URL}/blob/main/docs/rules.md`}
          target="_blank"
          rel="noreferrer"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease }}
          className="press group inline-flex items-center gap-2 rounded-full border border-rule bg-card py-1 pr-3 pl-1 text-[0.8125rem] text-ink-2 hover:border-rule-strong"
        >
          <span className="rounded-full bg-accent-wash px-2 py-0.5 font-mono text-[11px] text-accent">v0.1</span>
          32 built-in rules, zero network calls
          <span className="transition-transform duration-200 ease-[var(--ease-out)] group-hover:translate-x-0.5">→</span>
        </motion.a>

        <motion.h1
          initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.7, delay: 0.05, ease }}
          className="mt-7 max-w-[15ch] text-[clamp(2.75rem,8vw,5.75rem)] leading-[0.95] font-bold tracking-[-0.055em] text-balance"
        >
          Scan what your agents read<span className="text-accent">.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.12, ease }}
          className="mt-6 max-w-[46ch] text-[1.0625rem] leading-relaxed text-ink-2 text-pretty"
        >
          AgentGuard is a read-only security scanner for <code className="font-mono text-[0.9em] text-ink">AGENTS.md</code>,{' '}
          <code className="font-mono text-[0.9em] text-ink">CLAUDE.md</code>, <code className="font-mono text-[0.9em] text-ink">SKILL.md</code>,{' '}
          <code className="font-mono text-[0.9em] text-ink">.mcp.json</code> and the other files your coding agents treat as
          instructions. Hidden text, prompt injection, exfiltration and risky MCP servers, each with a file, line and column.
        </motion.p>

        <motion.div
          id="install"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.18, ease }}
          className="mt-9 flex w-full flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <div className="flex h-12 w-full max-w-[34rem] items-center gap-2 rounded-full border border-rule bg-card pr-1.5 pl-5 shadow-[0_1px_0_rgb(0_0_0/0.02),0_8px_24px_-12px_rgb(0_0_0/0.12)]">
            <span className="font-mono text-sm text-accent">$</span>
            <code className="min-w-0 flex-1 truncate text-left font-mono text-[13px] text-ink">{INSTALL_CMD}</code>
            <CopyButton text={INSTALL_CMD} label="Copy install command" />
          </div>
          <a
            href="#usage"
            className="press inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-ink px-5 text-[0.9375rem] font-medium text-white hover:bg-black"
          >
            See it run
            <span aria-hidden className="text-accent">↓</span>
          </a>
        </motion.div>

        {/* Carousel controls for the ASCII scenes */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-10 flex flex-col items-center gap-3"
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
        >
          <div role="tablist" aria-label="What AgentGuard does" className="flex gap-1 rounded-full border border-rule bg-card/80 p-1 backdrop-blur">
            {SLIDES.map((s, i) => {
              const active = i === index
              return (
                <button
                  key={s.key}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setIndex(i)}
                  className={`press relative overflow-hidden rounded-full px-2.5 py-1.5 font-mono text-xs whitespace-nowrap sm:px-3.5 transition-colors duration-150 ${
                    active ? 'text-ink' : 'text-ink-3 hover:text-ink-2'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="hero-tab"
                      className="absolute inset-0 rounded-full bg-wash"
                      transition={{ type: 'spring', duration: 0.4, bounce: 0.15 }}
                    />
                  )}
                  <span className="relative">
                    <span className="hidden text-ink-3 sm:inline">0{i + 1} </span>
                    {s.label}
                  </span>
                  {active && !reduced && (
                    <span
                      key={index}
                      onAnimationEnd={next}
                      className="absolute bottom-0 left-3 h-[2px] origin-left rounded-full bg-accent"
                      style={{
                        right: 12,
                        animation: `grow ${SLIDE_MS}ms linear forwards`,
                        animationPlayState: hover ? 'paused' : 'running',
                      }}
                    />
                  )}
                </button>
              )
            })}
          </div>
          <div className="h-5 overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.p
                key={index}
                initial={{ opacity: 0, y: 12, filter: 'blur(3px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -12, filter: 'blur(3px)' }}
                transition={{ duration: 0.3, ease }}
                className="text-sm text-ink-2"
              >
                {SLIDES[index].caption}
              </motion.p>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Mobile / tablet ASCII band */}
        <AsciiCanvas
          scene={index}
          className="pointer-events-none mt-8 h-[300px] w-full max-w-md [mask-image:radial-gradient(60%_60%_at_50%_50%,black_50%,transparent)] lg:hidden"
        />

        {/* File-type stack */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3 text-sm text-ink-2 lg:mt-14">
          <div className="flex -space-x-1.5">
            {['AG', 'CL', 'SK', '{}', 'CP'].map((t, i) => (
              <span
                key={t}
                className="grid size-7 place-items-center rounded-full border-2 border-paper bg-card font-mono text-[10px] font-medium text-ink shadow-sm"
                style={{ zIndex: 10 - i }}
              >
                {t}
              </span>
            ))}
            <span className="grid h-7 place-items-center rounded-full border-2 border-paper bg-wash px-2 font-mono text-[10px] text-ink-2">
              +{AGENT_FILES.length - 5}
            </span>
          </div>
          <span>
            Reads <span className="font-medium text-ink">{AGENT_FILES.length} agent file types</span> across Claude, Cursor, Copilot and MCP
          </span>
        </div>
      </div>
    </section>
  )
}
