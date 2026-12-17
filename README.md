# AgentGuard web

Landing page for [AgentGuard](https://github.com/NamanSharma2112/AgentGuard), the read-only security scanner for agent instruction files.

Built with Vite, React, TypeScript, Tailwind CSS v4 and Motion. Animation choices follow Emil Kowalski's design-engineering guidelines: custom ease-out curves, sub-300ms UI transitions, `scale(0.97)` press states, blur to mask crossfades, and `prefers-reduced-motion` respected throughout.

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Structure

| File | What it is |
|------|------------|
| `src/components/Navbar.tsx` | Pill navbar that narrows on scroll and reveals the Install CTA |
| `src/components/AsciiCanvas.tsx` | Canvas ASCII renderer with four animated scenes and a decode transition between them |
| `src/components/Hero.tsx` | Hero with the ASCII carousel and its auto-advancing tabs |
| `src/components/Bento.tsx` | Animated bento grid of features |
| `src/components/Terminal.tsx` | Typing terminal used in the usage section |
| `src/components/Sections.tsx` | How it works, usage, rules, CI, limits and footer |
| `src/components/Docs.tsx` | Docs page at `/docs/` (built from `docs/index.html`) |
| `src/lib/content.ts` | Rule groups, file types and sample findings (taken from real `agentguard` output) |
