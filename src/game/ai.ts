// Both computer players. The squad only ever reads public information (belief, positions, tickets);
// the thief can see the detectives, as a human thief can.
import {
  cameraArea, exitsOpen, isHour, LAST_TURN, LOOT_NEEDED, lootCount, random, spreadBelief, squadMoves, thiefMoves,
  type Game, type Level, type ThiefMove, type ThiefOptions, type Ticket,
} from './engine'
import { mapOf } from './maps'

const noise = (g: Game, salt: number) => random((g.seed ^ Math.imul(g.steps.length * 64 + g.cursor + 1, 0x9e3779b1) ^ Math.imul(salt + 1, 0x85ebca6b)) >>> 0)()

/** Where the thief probably wants to go next. */
const targets = (g: Pick<Game, 'treasures' | 'exits'>) =>
  g.treasures.filter((t) => t.taken).length >= LOOT_NEEDED ? g.exits.map((e) => e.at) : g.treasures.filter((t) => !t.taken).map((t) => t.at)

/** Guess one thief move ahead, leaning towards stations that are closer to a target. */
function forecast(g: Game): number[] {
  const { links, thiefDist } = mapOf(g)
  const goals = targets(g)
  const next = new Array<number>(g.belief.length).fill(0)
  g.belief.forEach((w, s) => {
    if (!w) return
    const ways = [...new Set(links[s].map((l) => l.to))].filter((t) => !g.squad.includes(t))
    const pull = ways.map((t) => Math.exp(-0.7 * Math.min(...goals.map((x) => thiefDist[t][x]))))
    const total = pull.reduce((a, b) => a + b, 0)
    ways.forEach((t, i) => { next[t] += (w * pull[i]) / total })
  })
  return next
}

const RISK = 30 // how much the thief fears an arrest, in "moves of progress"
const NOISE: Record<Level, number> = { easy: 1.1, medium: 0.25, hard: 0.02 }

export function chooseDetective(g: Game): number | null {
  const moves = squadMoves(g)
  if (!moves.length) return null
  const { dist } = mapOf(g)
  const ahead = forecast(g)
  const others = g.squad.filter((_, i) => i !== g.cursor)
  let best = moves[0]
  let bestScore = -Infinity
  for (const m of moves) {
    let score = g.belief[m] * 30 // the arrest itself
    ahead.forEach((w, s) => {
      if (!w) return
      const mine = dist[m][s]
      const nearest = Math.min(mine, ...others.map((o) => dist[o][s]))
      score -= w * (nearest * 1.2 + mine * 0.8) // cover what nobody covers, but keep closing in
      if (mine <= 1) score += w * 1.5
    })
    score += noise(g, m) * NOISE[g.level]
    if (score > bestScore) { bestScore = score; best = m }
  }
  return best
}

/** Gadget for the start of the squad's turn, or null. */
export function chooseGadget(g: Game): { kind: 'camera'; at: number } | { kind: 'helicopter' } | null {
  if (g.phase !== 'squad' || g.cursor !== 0 || g.lastSeen.turn === g.turn) return null
  const spots = g.belief.filter((w) => w > 0).length
  if (g.helicopter > 0 && (spots >= 14 || (exitsOpen(g) && spots >= 7))) return { kind: 'helicopter' }
  if (g.cameras > 0 && spots >= 8) {
    // The most useful sweep splits the belief in half.
    let at = 0
    let gap = Infinity
    mapOf(g).land.forEach((_, s) => {
      const p = cameraArea(g, s).reduce((sum, t) => sum + g.belief[t], 0)
      if (Math.abs(p - 0.5) < gap) { gap = Math.abs(p - 0.5); at = s }
    })
    return { kind: 'camera', at }
  }
  return null
}

/** Chance of arrest this turn if the thief stands on `to` and the squad holds `belief`. */
export function arrestRisk(g: Game, to: number, belief: number[], seen: boolean): number {
  const near = g.squad.filter((s) => mapOf(g).dist[s][to] <= 1).length
  if (!near) return 0
  if (seen) return 1
  const p = belief[to]
  const top = Math.max(...belief)
  // The squad goes for its likeliest spots first, so being the best guess is worse than the raw odds.
  return Math.min(0.97, 1 - (1 - Math.min(0.95, p * (top > 0 ? 1 + p / top : 1))) ** near)
}

/** Shortest remaining plan: enough treasures, then an exit. */
function planLength(g: Game, from: number, taken: Set<number>): number {
  const { dist, thiefDist } = mapOf(g)
  const left = g.treasures.filter((t) => !t.taken && !taken.has(t.at)).map((t) => t.at)
  const danger = (s: number) => g.squad.reduce((n, d) => n + (dist[d][s] <= 1 ? 0.9 : dist[d][s] === 2 ? 0.3 : 0), 0)
  const walk = (pos: number, need: number, rest: number[]): number => {
    if (need <= 0) return Math.min(...g.exits.map((e) => thiefDist[pos][e.at] + danger(e.at)))
    return Math.min(...rest.map((t) => thiefDist[pos][t] + danger(t) * 0.8 + walk(t, need - 1, rest.filter((r) => r !== t))))
  }
  return walk(from, LOOT_NEEDED - lootCount(g) - taken.size, left)
}

function scoreStep(g: Game, move: ThiefMove, ticket: Ticket, endsTurn: boolean): number {
  const { dist, links } = mapOf(g)
  const robs = g.treasures.some((t) => t.at === move.to && !t.taken)
  if (exitsOpen(g) && g.exits.some((e) => e.at === move.to)) return 1000
  const seen = robs || (endsTurn && isHour(g.turn))
  const belief = seen ? [] : spreadBelief(g, g.belief, ticket)
  const risk = endsTurn ? arrestRisk(g, move.to, belief, seen) : 0
  const plan = planLength(g, move.to, new Set(robs ? [move.to] : []))
  const nearest = [...g.squad.map((s) => dist[s][move.to])].sort((a, b) => a - b)
  const room = links[move.to].filter((l) => g.squad.every((s) => dist[s][l.to] > 1)).length
  const slack = LAST_TURN - g.turn - plan
  let score = -risk * RISK - plan * (slack < 3 ? 4 : 1.7)
  score += Math.min(nearest[0], 3) * (seen ? 1.6 : 0.7) + Math.min(nearest[1] ?? 3, 3) * 0.4 + Math.min(room, 5) * 0.45
  if (!seen) score += Math.min(belief.filter((w) => w > 0).length, 12) * 0.12
  return score
}

export function chooseThief(g: Game): { move: ThiefMove; options: ThiefOptions } | null {
  const moves = thiefMoves(g)
  if (!moves.length) return null
  const wobble = { easy: 4, medium: 1, hard: 0.05 }[g.level]
  let best: { move: ThiefMove; options: ThiefOptions } = { move: moves[0], options: {} }
  let bestScore = -Infinity
  const consider = (move: ThiefMove, options: ThiefOptions, score: number) => {
    const s = score + noise(g, move.to * 8 + (options.smoke ? 1 : 0) + (options.dash ? 2 : 0)) * wobble
    if (s > bestScore) { bestScore = s; best = { move, options } }
  }
  for (const move of moves) {
    consider(move, {}, scoreStep(g, move, move.ride, true))
    const robs = g.treasures.some((t) => t.at === move.to && !t.taken)
    if (g.thief.smoke > 0 && !robs && !isHour(g.turn)) consider(move, { smoke: true }, scoreStep(g, move, 'smoke', true) - 1.8)
    if (g.level !== 'easy' && g.thief.dash > 0 && !g.thief.dashing) {
      // Look at the best second step before spending a dash.
      const there: Game = {
        ...g, thief: { ...g.thief, at: move.to, dashing: true },
        treasures: g.treasures.map((t) => (t.at === move.to ? { ...t, taken: true } : t)),
        belief: robs ? g.belief.map((_, s) => (s === move.to ? 1 : 0)) : spreadBelief(g, g.belief, move.ride),
      }
      const second = thiefMoves(there).map((m) => scoreStep(there, m, m.ride, true))
      if (second.length) consider(move, { dash: true }, Math.max(...second) - 3.5)
    }
  }
  return best
}
