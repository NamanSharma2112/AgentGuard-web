import { motion } from 'motion/react'
import { useState } from 'react'
import { useReducedMotion } from '../lib/hooks'
import { INSTALL_CMD, REPO_URL } from '../lib/content'
import { AsciiCanvas } from './AsciiCanvas'
import { CopyButton, GithubIcon } from './ui'

const SLIDES = [
  { key: 'scan', label: 'Scan', caption: 'Every agent file, read but never run.' },
  { key: 'reveal', label: 'Reveal', caption: 'Invisible text, shown as it is.' },
  { key: 'mcp', label: 'Audit MCP', caption: 'Risky servers flagged before they start.' },
  { key: 'gate', label: 'Gate CI', caption: 'Fail the build past your threshold.' },
]
const SLIDE_MS = 6000

const ease = [0.23, 1, 0.32, 1] as const

export function Hero() {
  const [index, setIndex] = useState(0)
  const [hover, setHover] = useState(false)
  const reduced = useReducedMotion()
  const next = () => setIndex((i) => (i + 1) % SLIDES.length)

  return (
    <section id="top" className="relative isolate overflow-hidden pt-16 pb-16 sm:pt-24 sm:pb-20">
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
          className="mt-6 max-w-[40ch] text-[1.0625rem] leading-relaxed text-ink-2 text-pretty sm:text-lg"
        >
          Catch hidden text, prompt injection and risky MCP configs in the files your coding agents obey. Read-only, offline,
          down to the line.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.18, ease }}
          className="mt-9 flex items-center gap-2.5"
        >
          <a
            href="/docs/"
            className="press group inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[0.9375rem] font-medium text-white hover:bg-black"
          >
            Get started
            <span aria-hidden className="text-accent transition-transform duration-200 ease-[var(--ease-out)] group-hover:translate-x-0.5">
              →
            </span>
          </a>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="press inline-flex h-11 items-center gap-2 rounded-full border border-rule bg-card px-5 text-[0.9375rem] font-medium text-ink hover:border-rule-strong"
          >
            <GithubIcon className="size-4" />
            GitHub
          </a>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.24, ease }}
          className="mt-4 flex h-9 max-w-full items-center gap-2 rounded-full pr-0.5 pl-3.5 text-ink-3 transition-colors duration-150 hover:bg-wash/70"
        >
          <span className="font-mono text-[12.5px] text-accent">$</span>
          <code className="min-w-0 truncate font-mono text-[12.5px] text-ink-2">{INSTALL_CMD}</code>
          <CopyButton text={INSTALL_CMD} label="Copy install command" className="!size-7" />
        </motion.div>

        {/* Mobile / tablet ASCII band */}
        <AsciiCanvas
          scene={index}
          className="pointer-events-none mt-6 h-[280px] w-full max-w-md [mask-image:radial-gradient(60%_60%_at_50%_50%,black_50%,transparent)] lg:hidden"
        />

        {/* Carousel stepper for the ASCII scenes */}
        <motion.div
          role="tablist"
          aria-label="What AgentGuard does"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          className="mt-6 grid w-full max-w-3xl grid-cols-4 gap-3 sm:gap-5 lg:mt-16"
        >
          {SLIDES.map((s, i) => {
            const active = i === index
            return (
              <button
                key={s.key}
                role="tab"
                aria-selected={active}
                onClick={() => setIndex(i)}
                className="group flex flex-col gap-2.5 pt-1 text-left"
              >
                <span className="relative h-[2px] w-full overflow-hidden rounded-full bg-rule">
                  {active && (
                    <span
                      key={index}
                      onAnimationEnd={reduced ? undefined : next}
                      className="absolute inset-0 origin-left rounded-full bg-accent"
                      style={
                        reduced
                          ? undefined
                          : { animation: `grow ${SLIDE_MS}ms linear forwards`, animationPlayState: hover ? 'paused' : 'running' }
                      }
                    />
                  )}
                </span>
                <span
                  className={`flex items-baseline gap-2 text-[13px] font-medium transition-colors duration-150 ${
                    active ? 'text-ink' : 'text-ink-3 group-hover:text-ink-2'
                  }`}
                >
                  <span className="hidden font-mono text-[11px] font-normal text-ink-3 sm:inline">0{i + 1}</span>
                  {s.label}
                </span>
                <span
                  className={`hidden text-xs leading-snug transition-colors duration-150 md:block ${
                    active ? 'text-ink-2' : 'text-ink-3/70'
                  }`}
                >
                  {s.caption}
                </span>
              </button>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
