// Rules. Pure functions over plain data: no DOM, no clock, no hidden randomness.
import type { ExitSpot, Ride, TreasureSpot } from './map'
import { mapOf, MAPS, type MapId } from './maps'

export type Role = 'thief' | 'squad'
export type Level = 'easy' | 'medium' | 'hard'
export type Ticket = Ride | 'smoke'

export const LAST_TURN = 18 // 9pm to midnight, ten minutes a turn
export const LOOT_NEEDED = 3
export const isHour = (turn: number) => turn % 6 === 0

export interface Treasure extends TreasureSpot { taken: boolean }
/** One thief step. `seen` is why the squad learned the position, if it did. */
export interface Step { turn: number; ticket: Ticket; to: number; seen: 'alarm' | 'hour' | null }
/** What the squad did, for the record. The thief's side of the story is in `steps`. */
export type SquadEvent =
  | { turn: number; kind: 'detective'; who: number; to: number | null }
  | { turn: number; kind: 'camera'; at: number; hit: boolean }
  | { turn: number; kind: 'helicopter'; at: number }
export interface Result { winner: Role; reason: 'escaped' | 'caught' | 'midnight' | 'cornered' | 'quit'; haul: number; by?: number }

export interface Game {
  version: 2
  /** Which board. Missing in games saved before there was a choice, which were all on Greater London. */
  map?: MapId
  seed: number
  daily: string | null
  role: Role
  level: Level
  turn: number // 1 to LAST_TURN
  phase: 'thief' | 'squad' | 'over'
  start: number
  thief: { at: number; smoke: number; dash: number; dashing: boolean }
  squad: number[]
  cursor: number // next detective to move
  cameras: number
  helicopter: number
  treasures: Treasure[]
  exits: ExitSpot[]
  steps: Step[]
  /** Missing in games saved before the log was kept. */
  log?: SquadEvent[]
  /** Public knowledge: how likely each station is to hide the thief. Never built from the thief's real position. */
  belief: number[]
  lastSeen: { at: number; turn: number }
  result: Result | null
}

export interface ThiefMove { to: number; ride: Ride }

export function random(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Pick `n` items that are all at least `gap` moves apart, relaxing the gap if the map is too crowded. */
function spread<T extends { at: number }>(dist: number[][], pool: T[], n: number, gap: number, rnd: () => number): T[] {
  const order = pool.map((item) => ({ item, k: rnd() })).sort((a, b) => a.k - b.k).map((o) => o.item)
  for (let g = gap; ; g--) {
    const picked: T[] = []
    for (const item of order) if (picked.length < n && picked.every((p) => dist[p.at][item.at] >= g)) picked.push(item)
    if (picked.length === n) return picked
  }
}

const SQUAD_SIZE: Record<Role, Record<Level, number>> = {
  thief: { easy: 2, medium: 3, hard: 4 },
  squad: { easy: 4, medium: 4, hard: 3 },
}
const SQUAD_KIT: Record<Role, Record<Level, [number, number]>> = {
  thief: { easy: [0, 0], medium: [2, 0], hard: [3, 1] },
  squad: { easy: [4, 2], medium: [3, 1], hard: [2, 1] },
}

const only = (count: number, station: number) => Array.from({ length: count }, (_, s) => (s === station ? 1 : 0))

export function newGame(role: Role, level: Level, seed: number, daily: string | null = null, map: MapId = 'london'): Game {
  const rnd = random(seed)
  const { stations, dist, treasures: spots, exits: ways } = MAPS[map]
  const treasures = spread(dist, spots, 5, 3, rnd).map((t) => ({ ...t, taken: false }))
  const exits = spread(dist, ways, 3, 4, rnd)
  const special = new Set([...treasures, ...exits].map((s) => s.at))
  const plain = stations.filter((s) => !special.has(s.id)).map((s) => ({ at: s.id }))
  // The thief starts somewhere central, away from every getaway.
  const central = plain.filter((s) => stations[s.at].x > 250 && stations[s.at].x < 1000 && exits.every((e) => dist[e.at][s.at] >= 3))
  const start = central[Math.floor(rnd() * central.length)].at
  const squad = spread(dist, plain.filter((s) => dist[s.at][start] >= 3), SQUAD_SIZE[role][level], 3, rnd).map((s) => s.at)
  const [cameras, helicopter] = SQUAD_KIT[role][level]
  return {
    version: 2, map, seed, daily, role, level, turn: 1, phase: 'thief', start,
    thief: { at: start, smoke: 3, dash: 2, dashing: false },
    squad, cursor: 0, cameras, helicopter, treasures, exits,
    steps: [], log: [], belief: only(stations.length, start), lastSeen: { at: start, turn: 0 }, result: null,
  }
}

export const lootCount = (g: Game) => g.treasures.filter((t) => t.taken).length
export const haul = (g: Game) => g.treasures.reduce((n, t) => n + (t.taken ? t.value : 0), 0)
export const exitsOpen = (g: Game) => lootCount(g) >= LOOT_NEEDED

export function thiefMoves(g: Game): ThiefMove[] {
  if (g.phase !== 'thief') return []
  return mapOf(g).links[g.thief.at].filter((l) => !g.squad.includes(l.to)).map((l) => ({ ...l }))
}

export function squadMoves(g: Game, detective = g.cursor): number[] {
  if (g.phase !== 'squad') return []
  return mapOf(g).land[g.squad[detective]].filter((s) => !g.squad.includes(s))
}

function normalise(weights: number[]) {
  const total = weights.reduce((a, b) => a + b, 0)
  return total > 0 ? weights.map((w) => w / total) : weights
}

/** Spread the belief along every route the ticket allows, then drop places that would have given the thief away. */
export function spreadBelief(g: Pick<Game, 'map' | 'squad' | 'treasures' | 'exits'>, belief: number[], ticket: Ticket): number[] {
  const { links } = mapOf(g)
  const next = new Array<number>(belief.length).fill(0)
  belief.forEach((w, s) => {
    if (!w) return
    const ways = links[s].filter((l) => (ticket === 'smoke' || l.ride === ticket) && !g.squad.includes(l.to))
    for (const l of ways) next[l.to] += w / ways.length
  })
  for (const t of g.treasures) if (!t.taken) next[t.at] = 0
  if (g.treasures.filter((t) => t.taken).length >= LOOT_NEEDED) for (const e of g.exits) next[e.at] = 0
  return normalise(next)
}

const end = (g: Game, winner: Role, reason: Result['reason'], by?: number): Game => ({
  ...g, phase: 'over', result: { winner, reason, haul: haul(g), ...(by === undefined ? {} : { by }) },
})

export interface ThiefOptions { smoke?: boolean; dash?: boolean }

export function moveThief(g: Game, move: ThiefMove, { smoke = false, dash = false }: ThiefOptions = {}): Game {
  if (!thiefMoves(g).some((m) => m.to === move.to && m.ride === move.ride)) return g
  if (smoke && g.thief.smoke < 1) return g
  if (dash && (g.thief.dash < 1 || g.thief.dashing)) return g

  const ticket: Ticket = smoke ? 'smoke' : move.ride
  const robbed = g.treasures.some((t) => t.at === move.to && !t.taken)
  const secondHalf = g.thief.dashing
  const turnEnds = secondHalf || !dash
  const seen = robbed ? 'alarm' : turnEnds && isHour(g.turn) ? 'hour' : null

  let next: Game = {
    ...g,
    thief: {
      at: move.to,
      smoke: g.thief.smoke - (smoke ? 1 : 0),
      dash: g.thief.dash - (dash ? 1 : 0),
      dashing: !turnEnds,
    },
    treasures: g.treasures.map((t) => (t.at === move.to ? { ...t, taken: true } : t)),
    steps: [...g.steps, { turn: g.turn, ticket, to: move.to, seen }],
  }
  // An exit only works once the thief already holds enough loot.
  if (exitsOpen(next) && next.exits.some((e) => e.at === move.to)) return end(next, 'thief', 'escaped')
  next = seen
    ? { ...next, belief: only(g.belief.length, move.to), lastSeen: { at: move.to, turn: g.turn } }
    : { ...next, belief: spreadBelief(g, g.belief, ticket) }
  if (turnEnds) return { ...next, phase: 'squad', cursor: 0 }
  return thiefMoves(next).length ? next : end(next, 'squad', 'cornered')
}

export function afterSquad(g: Game): Game {
  if (g.turn >= LAST_TURN) return end(g, 'squad', 'midnight')
  const next: Game = { ...g, phase: 'thief', cursor: 0, turn: g.turn + 1 }
  return thiefMoves(next).length ? next : end(next, 'squad', 'cornered')
}

const advance = (g: Game): Game => (g.cursor + 1 < g.squad.length ? { ...g, cursor: g.cursor + 1 } : afterSquad(g))
const note = (g: Game, e: SquadEvent): Game => ({ ...g, log: [...(g.log ?? []), e] })

/** Move the current detective. Pass null only when they are boxed in. */
export function moveDetective(g: Game, to: number | null): Game {
  if (g.phase !== 'squad') return g
  const legal = squadMoves(g)
  if (to === null) return legal.length ? g : advance(note(g, { turn: g.turn, kind: 'detective', who: g.cursor, to: null }))
  if (!legal.includes(to)) return g
  const moved = note({ ...g, squad: g.squad.map((s, i) => (i === g.cursor ? to : s)) }, { turn: g.turn, kind: 'detective', who: g.cursor, to })
  if (to === g.thief.at) return end(moved, 'squad', 'caught', g.cursor)
  return advance({ ...moved, belief: normalise(g.belief.map((w, s) => (s === to ? 0 : w))) })
}

/** Stations one camera sweep covers: the one picked and everything one move away. */
export const cameraArea = (g: Pick<Game, 'map'>, station: number) => [station, ...mapOf(g).land[station]]

export function useCamera(g: Game, station: number): { game: Game; hit: boolean } {
  if (g.phase !== 'squad' || g.cameras < 1) return { game: g, hit: false }
  const area = new Set(cameraArea(g, station))
  const hit = area.has(g.thief.at)
  const belief = normalise(g.belief.map((w, s) => (area.has(s) === hit ? w : 0)))
  return { game: note({ ...g, cameras: g.cameras - 1, belief }, { turn: g.turn, kind: 'camera', at: station, hit }), hit }
}

export function useHelicopter(g: Game): Game {
  if (g.phase !== 'squad' || g.helicopter < 1) return g
  const found = { ...g, helicopter: g.helicopter - 1, belief: only(g.belief.length, g.thief.at), lastSeen: { at: g.thief.at, turn: g.turn } }
  return note(found, { turn: g.turn, kind: 'helicopter', at: g.thief.at })
}

export const quit = (g: Game): Game => (g.result ? g : end(g, g.role === 'thief' ? 'squad' : 'thief', 'quit'))

export function clock(turn: number) {
  const minutes = turn * 10
  return `${9 + Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`
}
