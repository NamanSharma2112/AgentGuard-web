import { useEffect, useRef } from 'react'

/**
 * Animated ASCII art renderer.
 *
 * Every scene is a brightness field f(x, y, t) → [0, 1] plus an accent flag.
 * The canvas samples the field once per character cell and maps brightness to
 * a glyph ramp. Switching scenes runs a per-cell "decode" wipe: each cell waits
 * a little (top-down + hashed jitter), flickers through random glyphs, then
 * settles on the new scene.
 */

const RAMP = ' .,:;-=+*x#%@'
const SCRAMBLE = '!<>-_\\/[]{}=+*^?#0123456789ABCDEF'

type Out = { b: number; a: number }
type Field = (x: number, y: number, t: number, o: Out) => void

// ---------- small math helpers ----------
const clamp = (v: number, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v)
const smooth = (e0: number, e1: number, v: number) => {
  const t = clamp((v - e0) / (e1 - e0))
  return t * t * (3 - 2 * t)
}
const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}
function noise(x: number, y: number) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)
  const a = hash(ix, iy)
  const b = hash(ix + 1, iy)
  const c = hash(ix, iy + 1)
  const d = hash(ix + 1, iy + 1)
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy
}
function segDist(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const pax = px - ax
  const pay = py - ay
  const bax = bx - ax
  const bay = by - ay
  const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay))
  const dx = pax - bax * h
  const dy = pay - bay * h
  return Math.sqrt(dx * dx + dy * dy)
}
function boxDist(x: number, y: number, hw: number, hh: number, r: number) {
  const qx = Math.abs(x) - hw + r
  const qy = Math.abs(y) - hh + r
  const ox = Math.max(qx, 0)
  const oy = Math.max(qy, 0)
  return Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(qx, qy), 0) - r
}
const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3)

function ambient(x: number, y: number, t: number) {
  const n = noise(x * 3.2 + t * 0.15, y * 3.2 - t * 0.1)
  return n > 0.62 ? (n - 0.62) * 0.5 : 0
}

// ---------- scenes ----------

/** Shield with a check that draws itself and a scan beam sweeping down. */
const shield: Field = (x, y, t, o) => {
  // heater shield: flat-ish top with a soft dip, straight sides, curved point
  const top = -0.7 + 0.06 * (x / 0.5) ** 2
  const shoulder = -0.1
  const tip = 0.78
  let hw = 0.5
  if (y > shoulder) {
    const k = clamp((y - shoulder) / (tip - shoulder))
    hw = 0.5 * Math.sqrt(1 - k * k)
  }
  const d = Math.max(Math.abs(x) - hw, top - y, y - tip)
  const edge = 1 - smooth(0.0, 0.04, Math.abs(d))
  const inner = 1 - smooth(0.0, 0.018, Math.abs(d + 0.1))
  let b = ambient(x, y, t)
  let a = 0
  if (d < 0) b = d < -0.1 ? 0.12 + 0.2 * noise(x * 6, y * 6 + t * 0.4) : 0.05
  b = Math.max(b, edge, inner * 0.6)

  // scan beam
  const by = -0.85 + ((t * 0.38) % 1) * 1.75
  const beam = Math.exp(-(((y - by) / 0.03) ** 2))
  if (d < 0.03 && beam > 0.35) {
    b = Math.max(b, beam)
    a = 1
  }

  // check mark, drawn progressively each loop
  const p = easeOut(((t % 5) - 0.4) / 1.0)
  const ax = -0.2, ay = 0.0, mx = -0.06, my = 0.15, ex = 0.22, ey = -0.2
  const l1 = Math.hypot(mx - ax, my - ay)
  const l2 = Math.hypot(ex - mx, ey - my)
  const reach = p * (l1 + l2)
  let cd = 9
  if (reach > 0) {
    const r1 = Math.min(reach / l1, 1)
    cd = segDist(x, y, ax, ay, ax + (mx - ax) * r1, ay + (my - ay) * r1)
    if (reach > l1) {
      const r2 = Math.min((reach - l1) / l2, 1)
      cd = Math.min(cd, segDist(x, y, mx, my, mx + (ex - mx) * r2, my + (ey - my) * r2))
    }
  }
  if (cd < 0.045) {
    b = 1
    a = 1
  } else if (cd < 0.08) b = Math.max(b, 0.04)
  o.b = b
  o.a = a
}

/** A page of text; a magnifier drifts over it and reveals hidden glyphs. */
const page: Field = (x, y, t, o) => {
  const cx = x + 0.02
  const pd = boxDist(cx, y, 0.44, 0.72, 0.03)
  // folded corner top-right
  const fold = cx + -y > 0.44 + 0.72 - 0.22
  const inPage = pd < 0 && !fold
  let b = ambient(x, y, t)
  let a = 0
  if (inPage) b = 0.05
  if (!fold) b = Math.max(b, 1 - smooth(0, 0.03, Math.abs(pd)))
  const fd = segDist(cx, y, 0.22, -0.72, 0.44, -0.5)
  b = Math.max(b, 1 - smooth(0, 0.03, fd))
  if (fold && cx < 0.44 && y > -0.72 && cx - 0.22 < y + 0.72) b = Math.max(b, 0.45)

  // magnifier
  const mx = 0.05 + 0.24 * Math.sin(t * 0.55)
  const my = 0.05 + 0.42 * Math.sin(t * 0.37 + 1)
  const md = Math.hypot(x - mx, y - my)
  const lens = md < 0.2

  // text lines
  if (inPage && y > -0.52 && y < 0.6) {
    const row = Math.round((y + 0.52) / 0.095)
    const ly = -0.52 + row * 0.095
    if (Math.abs(y - ly) < 0.024) {
      const end = 0.1 + hash(row, 3) * 0.26
      const word = hash(Math.floor((cx + 1) * 9 + row * 3.1), row) > 0.18
      if (cx > -0.34 && cx < end && word) b = Math.max(b, lens ? 0.95 : 0.55)
    } else if (lens && Math.abs(y - ly - 0.047) < 0.018 && hash(Math.floor((cx + 1) * 22), row) > 0.35 && cx > -0.34 && cx < 0.32) {
      // hidden text between the lines, only visible under the lens
      b = 1
      a = 1
    }
  }
  if (lens) b = Math.max(b, 0.12)
  const ring = 1 - smooth(0, 0.028, Math.abs(md - 0.2))
  if (ring > 0) {
    b = Math.max(b, ring)
  }
  const hd = segDist(x, y, mx + 0.15, my + 0.15, mx + 0.32, my + 0.32)
  if (hd < 0.045) b = 1
  o.b = b
  o.a = a
}

/** MCP hub: servers orbit, packets travel the edges, one server is flagged. */
const network: Field = (x, y, t, o) => {
  let b = ambient(x, y, t)
  let a = 0
  const N = 6
  const rot = t * 0.18
  const hubR = 0.16
  const dHub = Math.hypot(x, y)
  b = Math.max(b, 1 - smooth(0, 0.03, Math.abs(dHub - hubR)))
  if (dHub < hubR) b = Math.max(b, 0.3 + 0.3 * noise(x * 10 + t, y * 10))
  // orbit guide
  const orbit = Math.abs(dHub - 0.5)
  if (orbit < 0.012 && hash(Math.floor(Math.atan2(y, x) * 30), 1) > 0.5) b = Math.max(b, 0.35)

  const flagged = Math.floor(t / 2.4) % N
  for (let i = 0; i < N; i++) {
    const ang = rot + (i / N) * Math.PI * 2
    const nx = Math.cos(ang) * 0.5
    const ny = Math.sin(ang) * 0.5
    const nd = Math.hypot(x - nx, y - ny)
    const isBad = i === flagged
    const r = 0.095
    if (nd < r + 0.03) {
      const e = 1 - smooth(0, 0.025, Math.abs(nd - r))
      b = Math.max(b, e, nd < r ? 0.25 : 0)
      if (isBad) {
        const blink = Math.sin(t * 9) > -0.2
        if (blink && nd < r + 0.02) {
          b = Math.max(b, nd < r ? 0.8 : e)
          a = 1
        }
      }
    }
    // edge
    const ed = segDist(x, y, 0, 0, nx, ny)
    const along = Math.hypot(x, y) / Math.hypot(nx, ny)
    if (ed < 0.014 && along > 0.28 && along < 0.83) {
      b = Math.max(b, 0.42)
      // packet
      const pk = (t * 0.6 + i * 0.37) % 1
      if (Math.abs(along - (0.28 + pk * 0.55)) < 0.05) {
        b = 1
        if (isBad) a = 1
      }
    }
  }
  o.b = b
  o.a = a
}

/** Padlock: the shackle drops shut, keyhole lights up, a ring pulses out. */
const lock: Field = (x, y, t, o) => {
  let b = ambient(x, y, t)
  let a = 0
  const cyc = t % 5
  const close = easeOut((cyc - 0.6) / 0.5)
  const lift = 0.2 * (1 - close)
  const bx = 0, by = 0.28
  const bd = boxDist(x - bx, y - by, 0.44, 0.34, 0.07)
  if (bd < 0) b = Math.max(b, 0.22 + 0.18 * (Math.sin(y * 70) > 0.4 ? 1 : 0))
  b = Math.max(b, 1 - smooth(0, 0.035, Math.abs(bd)))

  // shackle
  const sy = -0.18 - lift
  const R = 0.27
  const top = y < sy && Math.abs(Math.hypot(x, y - sy) - R) < 0.06
  const legL = Math.abs(x + R) < 0.06 && y >= sy && y < -0.06
  const legR = Math.abs(x - R) < 0.06 && y >= sy && y < -0.06 - lift * 1.1
  if (top || legL || legR) b = Math.max(b, 0.92)

  // keyhole
  const kd = Math.min(Math.hypot(x, y - 0.2) - 0.075, boxDist(x, y - 0.32, 0.03, 0.1, 0.01))
  if (kd < 0) {
    b = close >= 1 ? 1 : 0
    a = close >= 1 ? 1 : 0
  }
  // pulse after locking
  if (close >= 1) {
    const pr = (cyc - 1.1) * 0.55
    const pd = Math.abs(Math.hypot(x, (y - 0.15) * 0.9) - pr)
    if (pr > 0 && pr < 1.4 && pd < 0.02 && bd > 0.03) {
      b = Math.max(b, 0.9 - pr * 0.5)
      a = 1
    }
  }
  o.b = b
  o.a = a
}

/** >1 zooms out so shapes keep a margin inside the canvas */
const ZOOM = 1.14

export const SCENES: Field[] = [shield, page, network, lock]

// ---------- component ----------

type Props = {
  scene: number
  mirror?: boolean
  className?: string
  /** desired cell size in CSS px */
  cell?: { w: number; h: number }
  paused?: boolean
}

export function AsciiCanvas({ scene, mirror = false, className = '', cell = { w: 7, h: 10 }, paused = false }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stateRef = useRef({ scene, prev: scene, switchAt: -10 })
  const pausedRef = useRef(paused)
  pausedRef.current = paused

  // scene change → start the decode transition
  useEffect(() => {
    const s = stateRef.current
    if (scene !== s.scene) {
      s.prev = s.scene
      s.scene = scene
      s.switchAt = performance.now() / 1000
    }
  }, [scene])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let cols = 0
    let rows = 0
    let W = 0
    let H = 0
    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = rect.width
      H = rect.height
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cols = Math.floor(W / cell.w)
      rows = Math.floor(H / cell.h)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(canvas)

    const o: Out = { b: 0, a: 0 }
    // 6 alpha buckets × (ink | accent)
    const LEVELS = 6
    const buckets: { x: number; y: number; ch: string }[][] = Array.from({ length: LEVELS * 2 }, () => [])
    const start = performance.now() / 1000
    let raf = 0
    let last = 0

    const draw = (nowMs: number) => {
      raf = requestAnimationFrame(draw)
      if (!visible || pausedRef.current) return
      if (nowMs - last < 33) return // ~30fps is plenty for ASCII
      last = nowMs
      const now = nowMs / 1000
      const t = reduced ? 2.2 : now - start
      const st = stateRef.current
      const sinceSwitch = now - st.switchAt
      const transitioning = sinceSwitch < 1.3
      const fNew = SCENES[st.scene % SCENES.length]
      const fOld = SCENES[st.prev % SCENES.length]

      for (const bk of buckets) bk.length = 0
      const aspect = (cols * cell.w) / (rows * cell.h)
      const ox = (W - cols * cell.w) / 2
      const oy = (H - rows * cell.h) / 2

      for (let r = 0; r < rows; r++) {
        const Y = (((r + 0.5) / rows) * 2 - 1) * ZOOM
        for (let c = 0; c < cols; c++) {
          let X = (((c + 0.5) / cols) * 2 - 1) * aspect * ZOOM
          if (mirror) X = -X
          let ch = ''
          let accent = 0
          let bright = 0
          if (transitioning && !reduced) {
            const delay = (Y / ZOOM + 1) * 0.3 + hash(c, r) * 0.45
            const local = sinceSwitch - delay
            if (local < 0) {
              fOld(X, Y, t, o)
            } else if (local < 0.14) {
              fNew(X, Y, t, o)
              const prevB = o.b
              fOld(X, Y, t, o)
              if (Math.max(prevB, o.b) > 0.08) {
                ch = SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)]
                accent = 1
                bright = 0.9
              } else o.b = 0
            } else {
              fNew(X, Y, t, o)
            }
          } else {
            fNew(X, Y, t, o)
          }
          if (!ch) {
            const v = clamp(o.b + (hash(c * 1.7, r * 2.3) - 0.5) * 0.06)
            const idx = Math.floor(v * (RAMP.length - 1) + 0.25)
            if (idx <= 0) continue
            ch = RAMP[idx]
            accent = o.a
            bright = v
          }
          const lvl = Math.min(LEVELS - 1, Math.floor(bright * LEVELS))
          buckets[lvl + (accent ? LEVELS : 0)].push({ x: ox + c * cell.w, y: oy + r * cell.h, ch })
        }
      }

      ctx.clearRect(0, 0, W, H)
      ctx.font = `500 ${cell.h - 1}px "JetBrains Mono", ui-monospace, monospace`
      ctx.textBaseline = 'top'
      for (let i = 0; i < buckets.length; i++) {
        const bk = buckets[i]
        if (!bk.length) continue
        const isAccent = i >= LEVELS
        const lvl = i % LEVELS
        const alpha = 0.22 + (lvl / (LEVELS - 1)) * 0.78
        ctx.fillStyle = isAccent ? `rgba(255,90,31,${alpha})` : `rgba(17,17,16,${alpha * 0.82})`
        for (const p of bk) ctx.fillText(p.ch, p.x, p.y)
      }
    }
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [mirror, cell.w, cell.h])

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />
}
