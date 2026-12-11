// A board is built from a plain description: stations grouped by riverbank, the lines that run between
// them, and the treasures and getaways it offers. Coordinates are in a 1200 x 800 space.
export type Ride = 'cab' | 'bus' | 'tube' | 'ferry'
export type LabelSide = 's' | 'n' | 'e' | 'w'
export interface Station { id: number; name: string; x: number; y: number; bank: number; label: LabelSide }
export interface Link { to: number; ride: Ride }
export interface Edge { a: number; b: number; ride: Ride }
export interface TreasureSpot { at: number; name: string; value: number }
export interface ExitSpot { at: number; name: string }
export type Point = [number, number]

export interface MapDef {
  id: string
  name: string
  blurb: string
  /** Stations on each bank of the river, as [name, x, y]. Cabs never cross the river except on a bridge. */
  banks: [string, number, number][][]
  /** The centre line of each river or stretch of bay, each running past the edge of the map or into another. */
  water: Point[][]
  bridges: [string, string][]
  bus: string[][]
  tube: string[][]
  ferry: string[][]
  /** Park outlines, as SVG paths. */
  parks: string[]
  treasures: [string, string, number][]
  exits: [string, string][]
  /** Longest cab ride, in map units. */
  cabReach?: number
  /** What the city calls its fastest line: Tube, Subway, Métro... */
  metro?: string
}

export interface CityMap {
  id: string
  name: string
  blurb: string
  stations: Station[]
  edges: Edge[]
  links: Link[][]
  /** Where a detective can go. The river is the thief's alone. */
  land: number[][]
  /** Moves needed by land. */
  dist: number[][]
  /** Moves needed if the ferry is allowed. */
  thiefDist: number[][]
  water: Point[][]
  metro: string
  parks: string[]
  treasures: TreasureSpot[]
  exits: ExitSpot[]
  at: (name: string) => number
}

const d2 = (a: { x: number; y: number }, b: { x: number; y: number }) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2

function allDistances(adjacency: number[][]) {
  return adjacency.map((_, from) => {
    const dist = new Array<number>(adjacency.length).fill(99)
    dist[from] = 0
    const queue = [from]
    for (const s of queue)
      for (const t of adjacency[s])
        if (dist[t] === 99) {
          dist[t] = dist[s] + 1
          queue.push(t)
        }
    return dist
  })
}

/** Do segments p1-p2 and p3-p4 cross? */
export function crosses(p1: Point, p2: Point, p3: Point, p4: Point) {
  const turn = (a: Point, b: Point, c: Point) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]))
  return turn(p1, p2, p3) !== turn(p1, p2, p4) && turn(p3, p4, p1) !== turn(p3, p4, p2)
}

/** Label widths are guessed from the name; the board font is about 7.4 units a letter at 15px. */
const labelBox = (s: { x: number; y: number; name: string }, side: LabelSide) => {
  const w = s.name.length * 7.4 + 4
  const h = 16
  switch (side) {
    case 's': return { x0: s.x - w / 2, x1: s.x + w / 2, y0: s.y + 11, y1: s.y + 11 + h }
    case 'n': return { x0: s.x - w / 2, x1: s.x + w / 2, y0: s.y - 11 - h, y1: s.y - 11 }
    case 'e': return { x0: s.x + 12, x1: s.x + 12 + w, y0: s.y - h / 2, y1: s.y + h / 2 }
    case 'w': return { x0: s.x - 12 - w, x1: s.x - 12, y0: s.y - h / 2, y1: s.y + h / 2 }
  }
}
type Box = ReturnType<typeof labelBox>
const overlap = (a: Box, b: Box) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0))
const boxHitsSegment = (b: Box, p: Point, q: Point) => {
  const inside = (r: Point) => r[0] > b.x0 && r[0] < b.x1 && r[1] > b.y0 && r[1] < b.y1
  if (inside(p) || inside(q)) return true
  const c: Point[] = [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]]
  return c.some((r, i) => crosses(p, q, r, c[(i + 1) % 4]))
}

/** Put each name where it covers the fewest other names, stations and lines. Below the dot is preferred. */
function placeLabels(stations: Omit<Station, 'label'>[], edges: Edge[]): LabelSide[] {
  const sides: LabelSide[] = ['s', 'e', 'w', 'n']
  const preference = { s: 0, e: 2.5, w: 2.5, n: 4 }
  const dots: Box[] = stations.map((s) => ({ x0: s.x - 10, x1: s.x + 10, y0: s.y - 10, y1: s.y + 10 }))
  const segments = edges.map((e) => [[stations[e.a].x, stations[e.a].y], [stations[e.b].x, stations[e.b].y]] as [Point, Point])
  const cost = (i: number, side: LabelSide, placed: (LabelSide | null)[]) => {
    const box = labelBox(stations[i], side)
    let c = preference[side]
    for (let j = 0; j < stations.length; j++) {
      if (j === i) continue
      c += overlap(box, dots[j]) * 0.5
      const other = placed[j]
      if (other) c += overlap(box, labelBox(stations[j], other)) * 0.6
    }
    for (const [p, q] of segments) if (boxHitsSegment(box, p, q)) c += 3
    if (box.x0 < -20 || box.x1 > 1220 || box.y0 < 0 || box.y1 > 800) c += 40
    return c
  }
  const placed: (LabelSide | null)[] = stations.map(() => 's')
  // A few rounds of "move each label to its best spot given the others" settle quickly.
  for (let round = 0; round < 4; round++)
    for (let i = 0; i < stations.length; i++) {
      let best = placed[i]!
      let bestCost = Infinity
      for (const side of sides) {
        const c = cost(i, side, placed)
        if (c < bestCost) { bestCost = c; best = side }
      }
      placed[i] = best
    }
  return placed as LabelSide[]
}

export function buildMap(def: MapDef): CityMap {
  const raw = def.banks.flatMap((bank, b) => bank.map(([name, x, y]) => ({ name, x, y, bank: b }))).map((s, id) => ({ id, ...s }))
  const byName = new Map(raw.map((s) => [s.name, s.id]))
  if (byName.size !== raw.length) throw new Error(`${def.id}: two stations share a name`)
  const at = (name: string): number => {
    const id = byName.get(name)
    if (id === undefined) throw new Error(`${def.id}: no station called ${name}`)
    return id
  }

  // Cabs: neighbours on the same bank that have no third station between them (a Gabriel graph), plus bridges.
  const reach = (def.cabReach ?? 235) ** 2
  const edges: Edge[] = []
  for (const a of raw)
    for (const b of raw) {
      if (a.id >= b.id || a.bank !== b.bank) continue
      const d = d2(a, b)
      if (d > reach) continue
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
      if (raw.some((c) => c !== a && c !== b && d2(c, mid) < d / 4)) continue
      edges.push({ a: a.id, b: b.id, ride: 'cab' })
    }
  for (const [a, b] of def.bridges) edges.push({ a: at(a), b: at(b), ride: 'cab' })
  const addLine = (line: string[], ride: Ride) => {
    for (let i = 1; i < line.length; i++) edges.push({ a: at(line[i - 1]), b: at(line[i]), ride })
  }
  def.bus.forEach((l) => addLine(l, 'bus'))
  def.tube.forEach((l) => addLine(l, 'tube'))
  def.ferry.forEach((l) => addLine(l, 'ferry'))

  const links: Link[][] = raw.map(() => [])
  for (const e of edges) {
    links[e.a].push({ to: e.b, ride: e.ride })
    links[e.b].push({ to: e.a, ride: e.ride })
  }
  const land = links.map((ls) => [...new Set(ls.filter((l) => l.ride !== 'ferry').map((l) => l.to))])
  const any = links.map((ls) => [...new Set(ls.map((l) => l.to))])
  const labels = placeLabels(raw, edges)

  return {
    id: def.id,
    name: def.name,
    blurb: def.blurb,
    stations: raw.map((s) => ({ ...s, label: labels[s.id] })),
    edges,
    links,
    land,
    dist: allDistances(land),
    thiefDist: allDistances(any),
    water: def.water,
    metro: def.metro ?? 'Tube',
    parks: def.parks,
    treasures: def.treasures.map(([s, name, value]) => ({ at: at(s), name, value })),
    exits: def.exits.map(([s, name]) => ({ at: at(s), name })),
    at,
  }
}

/** A rounded park outline centred on (x, y). */
export const park = (x: number, y: number, w: number, h: number, tilt = 0) => {
  const t = tilt * w
  return `M${x - w / 2},${y - h / 4 + t}Q${x - w / 2},${y - h / 2} ${x},${y - h / 2 - t}Q${x + w / 2},${y - h / 2} ${x + w / 2},${y + t}` +
    `Q${x + w / 2},${y + h / 2} ${x},${y + h / 2}Q${x - w / 2},${y + h / 2} ${x - w / 2},${y - h / 4 + t}Z`
}
