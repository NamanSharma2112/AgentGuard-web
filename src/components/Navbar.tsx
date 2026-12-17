import { AnimatePresence, motion, useMotionTemplate, useScroll, useTransform } from 'motion/react'
import { useEffect, useState } from 'react'
import { NAV, REPO_URL } from '../lib/content'
import { GithubIcon, Logo } from './ui'

/**
 * Pill navbar. As the page scrolls, a scroll-linked `shrink` value (0 → 1)
 * narrows the pill, firms up its background and shadow, and reveals the
 * primary CTA. Motion writes these styles directly, so React never re-renders
 * per frame.
 */
export function Navbar() {
  const { scrollY } = useScroll()
  const shrink = useTransform(scrollY, [0, 220], [0, 1], { clamp: true })
  const maxWidth = useTransform(shrink, (s) => `calc(80rem - ${s * 22}rem)`)
  const bgAlpha = useTransform(shrink, [0, 1], [0.6, 0.86])
  const shadowAlpha = useTransform(shrink, [0, 1], [0.04, 0.12])
  const background = useMotionTemplate`rgb(252 252 250 / ${bgAlpha})`
  const boxShadow = useMotionTemplate`0 6px 28px -10px rgb(17 17 16 / ${shadowAlpha})`

  const [compact, setCompact] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => shrink.on('change', (s) => setCompact(s > 0.65)), [shrink])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="container-page sticky top-3 z-50">
      <motion.div
        style={{ maxWidth, background, boxShadow }}
        className="relative mx-auto flex h-12 items-center gap-4 rounded-full border border-rule pr-1.5 pl-4 backdrop-blur-md will-change-[max-width]"
      >
        <a href="#top" className="flex shrink-0 items-center gap-2 text-[1.0625rem] font-bold tracking-[-0.04em]">
          <Logo className="size-6 text-ink" />
          <span>
            agentguard<span className="text-accent">.</span>
          </span>
        </a>

        <nav aria-label="Main" className="hidden items-center gap-0.5 md:flex">
          {NAV.map((item) => (
            <a
              key={item.label}
              href={item.href}
              {...('external' in item ? { target: '_blank', rel: 'noreferrer' } : {})}
              className="rounded-full px-3 py-1.5 text-[0.8125rem] text-ink-2 transition-colors duration-150 hover:bg-wash hover:text-ink"
            >
              <span className="text-accent">/</span>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="press hidden h-9 items-center gap-2 rounded-full border border-rule bg-card px-3.5 text-sm font-medium text-ink-2 hover:border-rule-strong hover:text-ink sm:inline-flex"
          >
            <GithubIcon className="size-4" />
            <span>GitHub</span>
          </a>

          {/* CTA collapses to zero width at the top of the page, grows in once the pill shrinks */}
          <div
            className="grid transition-[grid-template-columns,opacity,filter] duration-300 ease-[var(--ease-out)]"
            style={{
              gridTemplateColumns: compact ? '1fr' : '0fr',
              opacity: compact ? 1 : 0,
              filter: compact ? 'blur(0px)' : 'blur(4px)',
            }}
            aria-hidden={!compact}
          >
            <div className="overflow-hidden">
              <a
                href="#install"
                tabIndex={compact ? 0 : -1}
                className="press flex h-9 items-center gap-1.5 rounded-full bg-ink pr-3.5 pl-3 text-sm font-medium whitespace-nowrap text-white hover:bg-black"
              >
                <span className="font-mono text-accent">$</span>
                Install
              </a>
            </div>
          </div>

          <button
            type="button"
            className="press grid size-9 place-items-center rounded-full hover:bg-wash md:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="relative block h-3 w-4">
              <span
                className="absolute left-0 h-[1.5px] w-4 rounded-full bg-ink transition-transform duration-200 ease-[var(--ease-out)]"
                style={{ top: 2, transform: open ? 'translateY(3.5px) rotate(45deg)' : 'none' }}
              />
              <span
                className="absolute left-0 h-[1.5px] w-4 rounded-full bg-ink transition-transform duration-200 ease-[var(--ease-out)]"
                style={{ top: 9, transform: open ? 'translateY(-3.5px) rotate(-45deg)' : 'none' }}
              />
            </span>
          </button>
        </div>

        <AnimatePresence>
          {open && (
            <motion.nav
              aria-label="Mobile"
              initial={{ opacity: 0, scale: 0.96, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -6 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              style={{ transformOrigin: 'top right' }}
              className="absolute top-14 right-0 left-0 flex flex-col gap-0.5 rounded-3xl border border-rule bg-card p-2 shadow-[0_16px_40px_-16px_rgb(0_0_0/0.2)] md:hidden"
            >
              {NAV.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="rounded-2xl px-4 py-3 text-[0.9375rem] text-ink-2 hover:bg-wash hover:text-ink"
                >
                  <span className="text-accent">/</span>
                  {item.label}
                </a>
              ))}
            </motion.nav>
          )}
        </AnimatePresence>
      </motion.div>
    </header>
  )
}
