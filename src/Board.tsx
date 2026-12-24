import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { exitsOpen, LAST_TURN, type Game } from './game/engine'
import type { CityMap, Edge, LabelSide, Station } from './game/map'
import { mapOf } from './game/maps'

const WORLD = { x: -30, y: 0, w: 1250, h: 800 }
interface View { cx: number; cy: number; w: number }

/** Smooth curve through points (Catmull-Rom as beziers). */
function curve(pts: [number, number][]) {
  let d = `M${pts[0]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, p1, p2, p3] = [pts[i - 1] ?? pts[i], pts[i], pts[i + 1], pts[i + 2] ?? pts[i + 1]]
    d += `C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2}`
  }
  return d
}
/** A ferry follows the water between its two piers, keeping to whichever river passes closest to both. */
function ferryPath(m: CityMap, a: Station, b: Station) {
  const gap = (p: [number, number], s: Station) => Math.hypot(p[0] - s.x, p[1] - s.y)
  const nearest = (w: [number, number][], s: Station) => w.reduce((best, p, i) => (gap(p, s) < gap(w[best], s) ? i : best), 0)
  const fit = (w: [number, number][]) => gap(w[nearest(w, a)], a) + gap(w[nearest(w, b)], b)
  const river = m.water.reduce((best, w) => (fit(w) < fit(best) ? w : best), m.water[0])
  if (!river) return `M${a.x},${a.y}L${b.x},${b.y}`
  const [i, j] = [nearest(river, a), nearest(river, b)]
  const along = i <= j ? river.slice(i, j + 1) : river.slice(j, i + 1).reverse()
  return curve([[a.x, a.y], ...along, [b.x, b.y]])
}

function edgePath(m: CityMap, e: Edge) {
  const a = m.stations[e.a]
  const b = m.stations[e.b]
  if (e.ride === 'ferry') return ferryPath(m, a, b)
  if (e.ride === 'cab') return `M${a.x},${a.y}L${b.x},${b.y}`
  // Bow buses and tubes to opposite sides so routes that share a street stay readable.
  const len = Math.hypot(b.x - a.x, b.y - a.y)
  const flip = a.x < b.x ? 1 : -1
  const bow = (e.ride === 'bus' ? 0.09 : -0.07) * len * flip
  const mx = (a.x + b.x) / 2 - ((b.y - a.y) / len) * bow
  const my = (a.y + b.y) / 2 + ((b.x - a.x) / len) * bow
  return `M${a.x},${a.y}Q${mx},${my} ${b.x},${b.y}`
}
const ORDER = { cab: 0, ferry: 1, bus: 2, tube: 3 }

/** Everything about a board that never changes during a game, worked out once per map. */
const drawn = new Map<string, ReturnType<typeof draw>>()
function draw(m: CityMap) {
  return {
    water: m.water.map(curve),
    routes: [...m.edges].sort((p, q) => ORDER[p.ride] - ORDER[q.ride]).map((e) => ({ ...e, d: edgePath(m, e) })),
    hubs: new Set(m.stations.filter((s) => m.links[s.id].some((l) => l.ride === 'tube')).map((s) => s.id)),
  }
}
const drawing = (m: CityMap) => {
  if (!drawn.has(m.id)) drawn.set(m.id, draw(m))
  return drawn.get(m.id)!
}

/** The streets never change, so they are drawn once. */
function Streets({ map }: { map: CityMap }) {
  return useMemo(() => {
    const { water, routes } = drawing(map)
    return (
      <g aria-hidden="true">
        <g className="park">{map.parks.map((d, i) => <path key={i} d={d} />)}</g>
        {water.map((d, i) => <path key={i} className="river" d={d} />)}
        {routes.map((r, i) => <path key={i} className={`route ${r.ride}`} d={r.d} />)}
      </g>
    )
  }, [map])
}

const LABEL: Record<LabelSide, { x: number; y: number; anchor: 'middle' | 'start' | 'end' }> = {
  s: { x: 0, y: 1, anchor: 'middle' }, n: { x: 0, y: -1, anchor: 'middle' }, e: { x: 1, y: 0, anchor: 'start' }, w: { x: -1, y: 0, anchor: 'end' },
}

/** A station's name, on the side the map chose for it. Names never go above a treasure or getaway marker. */
function Label({ station, gap, marked }: { station: Station; gap: number; marked: boolean }) {
  const side = LABEL[station.label === 'n' && marked ? 's' : station.label]
  return (
    <text x={side.x * (gap + 2)} y={side.y > 0 ? gap + 13 : side.y < 0 ? -gap - 3 : 5} textAnchor={side.anchor}>{station.name}</text>
  )
}

const GEM = 'M0-12L-20-34L-12-47H12L20-34Z'
const SHIELD = 'M0 19C-12 13-16 5-16-12Q-7-12 0-18Q7-12 16-12C16 5 12 13 0 19Z'

/** A padlock, centred on 0,0. */
const Lock = () => <g className="icon"><rect x={-5} y={-1} width={10} height={7} rx={1} /><path d="M-3-1V-4A3 3 0 0 1 3-4V-1" /></g>

/** The map key: lines on the left, and on request what every mark on the map means. */
function Key({ open, onToggle, thief, metro }: { open: boolean; onToggle: () => void; thief: boolean; metro: string }) {
  return (
    <div className={`key-card${open ? ' open' : ''}`}>
      {open && (
        <dl>
          <dt><svg viewBox="-24 -24 48 48"><path className="gem" transform="translate(0 28)" d={GEM} /></svg></dt><dd>Treasure and its value. Stealing it sets off an alarm.</dd>
          <dt><svg viewBox="-24 -24 48 48"><circle className="lock" r={14} /><Lock /></svg></dt><dd>Getaway. Locked until the thief has 3 treasures, then it turns green and shows its name.</dd>
          <dt><svg viewBox="-24 -24 48 48"><path className="shield" d={SHIELD} /></svg></dt><dd>Detective. Lands on the thief to make an arrest. Can't take the ferry.</dd>
          <dt><svg viewBox="-24 -24 48 48">{thief ? <circle className="glow" r={18} /> : <circle className="suspect" r={11} />}</svg></dt><dd>{thief ? 'Where the police think you could be.' : 'The thief could be here. Bigger is likelier. No orange means the thief is not there.'}</dd>
          {!thief && <><dt><svg viewBox="-24 -24 48 48"><circle className="spot" r={17} /><circle className="suspect" r={11} /></svg></dt><dd>The thief could be here and this detective can get there now.</dd></>}
          {thief
            ? <><dt><svg viewBox="-24 -24 48 48"><circle className="spot" r={15} /><path className="danger" transform="translate(13 -12) scale(.55)" d={SHIELD} /></svg></dt><dd>Danger: a detective could reach this station next turn.</dd></>
            : <><dt><svg viewBox="-24 -24 48 48"><circle className="seen" r={16} /></svg></dt><dd>Where the thief was last seen.</dd></>}
          <dt><svg viewBox="-24 -24 48 48"><circle className="spot" r={15} /></svg></dt><dd>Somewhere you can move now. Point at or tap any other station to see its lines.</dd>
        </dl>
      )}
      <ul className="legend" aria-label="Lines"><li className="cab">Cab: next stop</li><li className="bus">Bus: further</li><li className="tube">{metro}: furthest</li><li className="ferry">Ferry: thief only</li></ul>
      <button onClick={onToggle} aria-expanded={open}>{open ? 'Hide key' : 'Map key'}</button>
    </div>
  )
}

export interface BoardProps {
  game: Game
  legal: number[]
  origin: number | null
  picked: number | null
  aiming: boolean
  showBelief: boolean
  trail: number[] | null
  thiefAt: number | null
  still?: boolean
  onPick: (station: number) => void
}

export function Board({ game, legal, origin, picked, aiming, showBelief, trail, thiefAt, still = false, onPick }: BoardProps) {
  const map = mapOf(game)
  const STATIONS = map.stations
  const { routes: ROUTES, hubs: HUBS } = drawing(map)
  const pos = (station: number) => ({ transform: `translate(${STATIONS[station].x}px, ${STATIONS[station].y}px)` })
  const box = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 1000, h: 700 })
  const [view, setView] = useState<View | null>(null) // null means "show the whole map"
  const [keyOpen, setKeyOpen] = useState(false)
  const [peek, setPeek] = useState<number | null>(null) // the station whose lines are lit up
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const dragged = useRef(false)

  useLayoutEffect(() => {
    const el = box.current!
    const measure = () => setSize({ w: el.clientWidth || 1, h: el.clientHeight || 1 })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const aspect = size.w / size.h
  const fitW = Math.max(WORLD.w, WORLD.h * aspect)
  const small = size.w < 760
  const over = game.result !== null
  const whole: View = { cx: WORLD.x + WORLD.w / 2, cy: WORLD.y + WORLD.h / 2, w: fitW }
  const v = view ?? whole

  const clamp = useCallback((n: View): View => {
    const w = Math.min(fitW, Math.max(320, n.w))
    return {
      w,
      cx: Math.min(WORLD.x + WORLD.w, Math.max(WORLD.x, n.cx)),
      cy: Math.min(WORLD.y + WORLD.h, Math.max(WORLD.y, n.cy)),
    }
  }, [fitW])

  // On a phone the whole city is too small to tap, so follow the piece that is about to move.
  const focusKey = `${origin}|${legal.join()}|${small}|${Math.round(aspect * 20)}`
  const follow = () => {
    if (origin === null) return
    const pts = [origin, ...legal].map((s) => STATIONS[s])
    const xs = pts.map((p) => p.x)
    const ys = pts.map((p) => p.y)
    const [x0, x1, y0, y1] = [Math.min(...xs) - 65, Math.max(...xs) + 65, Math.min(...ys) - 60, Math.max(...ys) + 60]
    setView(clamp({ cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: Math.max(x1 - x0, (y1 - y0) * aspect, 360) }))
  }
  useEffect(() => {
    if (still || !small || over) setView(null)
    else follow()
    // `follow` only depends on what is in focusKey
  }, [focusKey, still, over])

  const unit = v.w / size.w // map units per pixel

  // React attaches wheel listeners as passive, so zooming needs a native one.
  const wheelState = useRef({ v, unit, size, clamp })
  wheelState.current = { v, unit, size, clamp }
  useEffect(() => {
    const el = box.current!
    const onWheel = (e: WheelEvent) => {
      if (still) return
      e.preventDefault()
      const s = wheelState.current
      const r = el.getBoundingClientRect()
      const k = Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.004)
      const dx = (e.clientX - r.left - s.size.w / 2) * s.unit
      const dy = (e.clientY - r.top - s.size.h / 2) * s.unit
      setView(s.clamp({ w: s.v.w * k, cx: s.v.cx + dx * (1 - k), cy: s.v.cy + dy * (1 - k) }))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [still])

  const down = (e: PointerEvent) => {
    if (still) return
    if (pointers.current.size === 0) dragged.current = false
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
  }
  const move = (e: PointerEvent) => {
    const prev = pointers.current.get(e.pointerId)
    if (!prev) return
    const now = { x: e.clientX, y: e.clientY }
    const others = [...pointers.current].filter(([id]) => id !== e.pointerId).map(([, p]) => p)
    if (!dragged.current && !others.length && Math.hypot(now.x - prev.x, now.y - prev.y) < 7) return
    dragged.current = true
    if (box.current && !box.current.hasPointerCapture(e.pointerId)) box.current.setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, now)
    const k = others.length
      ? Math.hypot(prev.x - others[0].x, prev.y - others[0].y) / Math.max(20, Math.hypot(now.x - others[0].x, now.y - others[0].y))
      : 1
    const share = others.length ? 0.5 : 1
    setView((cur) => {
      const c = cur ?? whole
      return clamp({ w: c.w * k, cx: c.cx - (now.x - prev.x) * unit * share, cy: c.cy - (now.y - prev.y) * unit * share })
    })
  }
  const up = (e: PointerEvent) => { pointers.current.delete(e.pointerId) }

  const pick = (s: number) => { if (!dragged.current) { setPeek(null); onPick(s) } }
  // A mouse lights up a station's lines by pointing at it; a finger by tapping one it can't move to.
  const peeking = (s: number) => ({
    onPointerEnter: (e: PointerEvent) => { if (e.pointerType === 'mouse' && !pointers.current.size) setPeek(s) },
    onPointerLeave: (e: PointerEvent) => { if (e.pointerType === 'mouse') setPeek(null) },
  })
  const key = (e: KeyboardEvent, s: number) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(s) }
  }

  const marked = new Set([...game.treasures, ...game.exits].map((t) => t.at))
  const legalSet = new Set(legal)
  const occupied = new Set([...game.squad, ...(thiefAt === null ? [] : [thiefAt])])
  const live = new Set(origin === null ? [] : legal)
  const topBelief = Math.max(...game.belief, 0.0001)
  const open = exitsOpen(game)
  const isThief = game.role === 'thief'
  const h = v.w / aspect
  const usable = ROUTES.filter((r) => isThief || r.ride !== 'ferry')
  const hot = origin === null || aiming ? [] : usable.filter((r) => (r.a === origin && live.has(r.b)) || (r.b === origin && live.has(r.a)))
  const peeked = peek === null || still || aiming || trail ? [] : usable.filter((r) => r.a === peek || r.b === peek)
  const near = new Set(peeked.flatMap((r) => [r.a, r.b]))
  // Names worth reading now are bright. The rest stay on the map, but quietly.
  const matters = (s: number) => legalSet.has(s) || occupied.has(s) || near.has(s) || game.exits.some((e) => e.at === s) || game.treasures.some((t) => t.at === s && !t.taken)
  // The sky darkens from dusk at 9pm to midnight.
  const night = { '--night': `${Math.round(((game.turn - 1) / LAST_TURN) * 100)}%` } as CSSProperties

  return (
    <div className={`board${hot.length ? ' choosing' : ''}${aiming ? ' aiming' : ''}`} style={night} ref={box} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up}>
      <svg viewBox={`${v.cx - v.w / 2} ${v.cy - h / 2} ${v.w} ${h}`} role="group" aria-label={`Map of ${map.name}`}>
        <defs>
          <radialGradient id="glow"><stop className="glow-in" offset="0" /><stop className="glow-mid" offset=".45" /><stop className="glow-out" offset="1" /></radialGradient>
        </defs>
        <Streets map={map} />

        {showBelief && isThief && game.belief.map((w, s) => w > 0 && (
          <circle key={s} className="belief" cx={STATIONS[s].x} cy={STATIONS[s].y} r={38 + 24 * Math.sqrt(w / topBelief)} opacity={0.5 + 0.5 * (w / topBelief)} />
        ))}

        {peeked.map((r, i) => <path key={i} className={`route peek ${r.ride}`} d={r.d} />)}
        {hot.map((r, i) => <path key={i} className={`route hot ${r.ride}`} d={r.d} />)}

        {trail && trail.length > 1 && (
          <polyline className="trail" points={trail.map((s) => `${STATIONS[s].x},${STATIONS[s].y}`).join(' ')} />
        )}

        {!still && <g aria-hidden="true">{STATIONS.map((s) => !legalSet.has(s.id) && (
          <circle key={s.id} className="hit" cx={s.x} cy={s.y} r={18} {...peeking(s.id)} onClick={() => { if (!dragged.current) setPeek(peek === s.id ? null : s.id) }} />
        ))}</g>}

        {STATIONS.map((s) => {
          const can = legalSet.has(s.id)
          // For the squad, every station the thief could be at is a solid orange dot, bigger where it is likelier.
          const odds = showBelief && !isThief && thiefAt !== s.id ? game.belief[s.id] / topBelief : 0
          const reach = can && isThief && !aiming && game.squad.some((d) => map.dist[d][s.id] <= 1)
          return (
            <g
              key={s.id}
              className={`station${HUBS.has(s.id) ? ' hub' : ''}${matters(s.id) ? ' matters' : ''}${odds > 0 ? ' maybe' : ''}${can ? ' can' : ''}${picked === s.id ? ' picked' : ''}`}
              style={pos(s.id)}
              {...(can ? {
                role: 'button', tabIndex: 0, 'data-station': s.name,
                'aria-label': aiming ? `Sweep cameras around ${s.name}` : `Move to ${s.name}${reach ? ', within reach of a detective' : ''}${odds > 0 ? ', the thief could be here' : ''}`,
                onClick: () => pick(s.id), onKeyDown: (e: KeyboardEvent) => key(e, s.id), ...peeking(s.id),
              } : {})}
            >
              {can && <circle className="hit" r={aiming ? 24 : 30} />}
              {can && !aiming && <circle className="halo" r={17} />}
              <circle className="dot" r={odds > 0 ? 7 + 4 * Math.sqrt(odds) : can && aiming ? 8 : HUBS.has(s.id) ? 7 : 4.5} />
              {reach && <path className="reach" transform="translate(15 -14) scale(.55)" d={SHIELD} />}
              <Label station={s} gap={can && !aiming ? 22 : occupied.has(s.id) ? 21 : 11} marked={marked.has(s.id)} />
            </g>
          )
        })}

        {game.exits.map((e) => {
          const st = STATIONS[e.at]
          const w = e.name.length * 8.2 + 40
          const dx = st.x - w / 2 < -20 ? w / 2 - st.x - 20 : st.x + w / 2 > 1220 ? 1220 - w / 2 - st.x : 0
          return (
            <g key={e.at} className={`exit${open ? ' open' : ''}`} style={pos(e.at)} aria-label={`Getaway at ${st.name}: ${e.name}, ${open ? 'open' : 'opens after 3 thefts'}`}>
              <g transform={`translate(${open ? dx : 0} ${st.y < 60 ? 50 : -31})`}>
                {open ? <>
                  <rect x={-w / 2} y={-14} width={w} height={27} rx={13.5} />
                  <path className="icon" transform={`translate(${-w / 2 + 16} 0)`} d="M-6 0H6M1-5L6 0L1 5" />
                  <text x={10} y={5}>{e.name}</text>
                </> : <><circle className="lock" r={13} /><Lock /></>}
              </g>
            </g>
          )
        })}

        {game.treasures.map((t) => (
          <g key={t.at} className={`treasure${t.taken ? ' taken' : ''}`} style={pos(t.at)} aria-label={`${t.name}, £${t.value} million, ${STATIONS[t.at].name}${t.taken ? ', stolen' : ''}`}>
            <path d={GEM} />
            {!t.taken && <text y={-28}>£{t.value}m</text>}
          </g>
        ))}

        {!isThief && !trail && !game.result && thiefAt !== game.lastSeen.at && (
          <g className="ghost" style={pos(game.lastSeen.at)}><circle r={19} /><text y={-32} textAnchor="middle">last seen</text></g>
        )}

        {game.squad.map((s, i) => (
          <g key={i} className={`cop${!isThief && game.phase === 'squad' && i === game.cursor ? ' active' : ''}`} style={pos(s)} aria-label={`Detective ${i + 1} at ${STATIONS[s].name}`}>
            <path d={SHIELD} />
            <text y={6}>{i + 1}</text>
          </g>
        ))}

        {thiefAt !== null && (
          <g className="thief" style={pos(thiefAt)} aria-label={`Thief at ${STATIONS[thiefAt].name}`}>
            <circle r={17} />
            <path d="M-17-4Q0-10 17-4L15 4Q8 8 3 2H-3Q-8 8-15 4Z" />
            <circle className="eye" cx={-7} cy={-1} r={2.4} /><circle className="eye" cx={7} cy={-1} r={2.4} />
          </g>
        )}
        {game.steps.length > 0 && game.steps[game.steps.length - 1].seen && !trail && (
          <circle key={game.steps.length} className="ping" cx={STATIONS[game.steps[game.steps.length - 1].to].x} cy={STATIONS[game.steps[game.steps.length - 1].to].y} r={20} />
        )}
      </svg>
      {!still && !game.result && (
        <Key open={keyOpen} onToggle={() => setKeyOpen(!keyOpen)} thief={isThief} metro={map.metro} />
      )}
      {!still && view && <button className="fit" onClick={() => setView(null)}>Whole map</button>}
      {!still && !view && small && origin !== null && <button className="fit" onClick={follow}>Zoom in</button>}
    </div>
  )
}
