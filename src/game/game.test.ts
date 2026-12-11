import { describe, expect, it } from 'vitest'
import { chooseDetective, chooseGadget, chooseThief } from './ai'
import {
  cameraArea, LAST_TURN, lootCount, moveDetective, moveThief, newGame, squadMoves, thiefMoves, useCamera, useHelicopter,
  type Game, type Level, type Role,
} from './engine'
import { crosses, type Point } from './map'
import { MAP_IDS, MAPS, type MapId } from './maps'

const { at, stations: STATIONS } = MAPS.london
const setup = (change: Partial<Game> = {}): Game => ({ ...newGame('thief', 'easy', 42), treasures: [], exits: [], squad: [at('Lewisham'), at('Greenwich')], ...change })
const standing = (name: string) => ({ at: at(name), smoke: 3, dash: 2, dashing: false })
const sure = (name: string) => STATIONS.map((s) => (s.id === at(name) ? 1 : 0))

describe.each(MAP_IDS)('the %s map', (id) => {
  const m = MAPS[id]
  it('is connected by land, with no duplicate routes or dead ends', () => {
    expect(Math.max(...m.dist.flat())).toBeLessThan(13)
    const keys = m.edges.map((e) => `${Math.min(e.a, e.b)}-${Math.max(e.a, e.b)}-${e.ride}`)
    expect(new Set(keys).size).toBe(keys.length)
    for (const links of m.links) expect(new Set(links.map((l) => l.to)).size).toBeGreaterThan(1)
  })
  it('has enough treasures and getaways, never on the same station', () => {
    expect(m.treasures.length).toBeGreaterThanOrEqual(12)
    expect(m.exits.length).toBeGreaterThanOrEqual(6)
    expect(m.treasures.filter((t) => m.exits.some((e) => e.at === t.at))).toEqual([])
  })
  it('only lets cabs cross the river on a bridge, and keeps stations off the water', () => {
    const banks = new Set(m.stations.map((s) => s.bank))
    const water = m.water.flatMap((w) => w.slice(1).map((p, i) => [w[i], p] as [Point, Point]))
    for (const e of m.edges.filter((e) => e.ride === 'cab')) {
      const [a, b] = [m.stations[e.a], m.stations[e.b]]
      const wet = water.some(([p, q]) => crosses([a.x, a.y], [b.x, b.y], p, q))
      expect({ cab: `${a.name} to ${b.name}`, wet }).toEqual({ cab: `${a.name} to ${b.name}`, wet: a.bank !== b.bank })
    }
    if (banks.size > 1) for (const s of m.stations) {
      const near = Math.min(...water.map(([p, q]) => {
        const [dx, dy] = [q[0] - p[0], q[1] - p[1]]
        const t = Math.max(0, Math.min(1, ((s.x - p[0]) * dx + (s.y - p[1]) * dy) / (dx * dx + dy * dy)))
        return Math.hypot(s.x - p[0] - t * dx, s.y - p[1] - t * dy)
      }))
      expect({ station: s.name, dry: near > 26 }).toEqual({ station: s.name, dry: true })
    }
  })
  it('deals a fair start on every seed', () => {
    for (let seed = 1; seed < 60; seed++) {
      const g = newGame('thief', 'hard', seed, null, id)
      expect(g.squad.every((d) => m.dist[d][g.start] >= 3)).toBe(true)
      expect(new Set(g.treasures.map((t) => t.at)).size).toBe(5)
      expect(thiefMoves(g).length).toBeGreaterThan(1)
    }
  })
})

describe('thief', () => {
  it('sets off an alarm when stealing', () => {
    const g = setup({ thief: standing('Soho'), belief: sure('Soho'), treasures: [{ at: at('Covent Garden'), name: 'Tiara', value: 3, taken: false }] })
    const next = moveThief(g, { to: at('Covent Garden'), ride: 'cab' })
    expect(lootCount(next)).toBe(1)
    expect(next.steps[0].seen).toBe('alarm')
    expect(next.belief[at('Covent Garden')]).toBe(1)
  })
  it('is spotted on the hour', () => {
    const g = setup({ thief: standing('Soho'), belief: sure('Soho'), turn: 6 })
    expect(moveThief(g, { to: at('Piccadilly'), ride: 'cab' }).lastSeen).toEqual({ at: at('Piccadilly'), turn: 6 })
  })
  it('only escapes with three treasures', () => {
    const loot = (n: number) => [0, 1, 2].map((i) => ({ at: at('Brixton') + i, name: '', value: 2, taken: i < n }))
    const base = { thief: standing('Kilburn'), belief: sure('Kilburn'), exits: [{ at: at('Hampstead'), name: 'Balloon' }] }
    const move = { to: at('Hampstead'), ride: 'cab' as const }
    expect(moveThief(setup({ ...base, treasures: loot(2) }), move).result).toBeNull()
    expect(moveThief(setup({ ...base, treasures: loot(3) }), move).result).toMatchObject({ winner: 'thief', reason: 'escaped', haul: 6 })
  })
  it('hides the ticket with smoke and moves twice with dash', () => {
    const g = setup({ thief: standing('Soho'), belief: sure('Soho') })
    const move = { to: at('Piccadilly'), ride: 'cab' as const }
    const smoked = moveThief(g, move, { smoke: true })
    expect(smoked.steps[0].ticket).toBe('smoke')
    expect(smoked.thief.smoke).toBe(2)
    expect(smoked.belief.filter((w) => w > 0).length).toBeGreaterThan(moveThief(g, move).belief.filter((w) => w > 0).length)
    const dashed = moveThief(g, move, { dash: true })
    expect(dashed.phase).toBe('thief')
    expect(moveThief(dashed, thiefMoves(dashed)[0]).phase).toBe('squad')
  })
  it('cannot enter a station a detective holds', () => {
    const g = setup({ thief: standing('Soho'), squad: [at('Piccadilly')] })
    expect(thiefMoves(g).some((m) => m.to === at('Piccadilly'))).toBe(false)
    expect(moveThief(g, { to: at('Piccadilly'), ride: 'cab' })).toBe(g)
  })
})

describe('squad', () => {
  it('arrests by landing on the thief', () => {
    const g = setup({ phase: 'squad', thief: standing('Soho'), squad: [at('Piccadilly')] })
    expect(moveDetective(g, at('Soho')).result).toMatchObject({ winner: 'squad', reason: 'caught', by: 0 })
  })
  it('wins at midnight', () => {
    const g = setup({ phase: 'squad', turn: LAST_TURN, thief: standing('Soho'), squad: [at('Lewisham')] })
    expect(moveDetective(g, squadMoves(g)[0]).result?.reason).toBe('midnight')
  })
  it('keeps a record of every detective move and gadget', () => {
    let g = setup({ phase: 'squad', thief: standing('Soho'), squad: [at('Lewisham'), at('Greenwich')], cameras: 1, helicopter: 1, log: [] })
    g = useCamera(g, at('Brixton')).game
    g = useHelicopter(g)
    g = moveDetective(g, squadMoves(g)[0])
    expect(g.log!.map((e) => e.kind)).toEqual(['camera', 'helicopter', 'detective'])
    expect(g.log![0]).toMatchObject({ at: at('Brixton'), hit: false })
    expect(g.log![1]).toMatchObject({ at: at('Soho') })
  })
  it('cannot use the ferry', () => {
    const g = setup({ phase: 'squad', squad: [at('Putney')] })
    expect(squadMoves(g)).not.toContain(at('Chelsea'))
  })
  it('learns the truth from cameras, and nothing more', () => {
    const even = STATIONS.map(() => 1 / STATIONS.length)
    const g = setup({ phase: 'squad', thief: standing('Soho'), belief: even, cameras: 2 })
    const hit = useCamera(g, at('Piccadilly'))
    expect(hit.hit).toBe(true)
    expect(hit.game.belief.filter((w) => w > 0)).toHaveLength(cameraArea(g, at('Piccadilly')).length)
    const miss = useCamera(g, at('Brixton'))
    expect(miss.hit).toBe(false)
    expect(miss.game.belief[at('Brixton')]).toBe(0)
  })
  it('does not cheat: its choices ignore where the thief really is', () => {
    for (let seed = 1; seed < 40; seed++) {
      let g = newGame('thief', 'hard', seed)
      for (let i = 0; i < 3 && g.phase === 'thief'; i++) {
        const c = chooseThief(g)!
        g = moveThief(g, c.move, c.options)
      }
      if (g.phase !== 'squad') continue
      const moved = { ...g, thief: { ...g.thief, at: (g.thief.at + 17) % STATIONS.length } }
      expect(chooseDetective(moved)).toBe(chooseDetective(g))
      expect(chooseGadget(moved)).toEqual(chooseGadget(g))
    }
  })
})

function autoplay(role: Role, level: Level, seed: number, map: MapId = 'london'): Game {
  let g = newGame(role, level, seed, null, map)
  for (let i = 0; i < 400 && !g.result; i++) {
    const before = g
    if (g.phase === 'thief') {
      const c = chooseThief(g)!
      g = moveThief(g, c.move, c.options)
    } else {
      const gadget = chooseGadget(g)
      if (gadget?.kind === 'helicopter') g = useHelicopter(g)
      else if (gadget) g = useCamera(g, gadget.at).game
      g = moveDetective(g, chooseDetective(g))
    }
    expect(g).not.toBe(before)
    if (!g.result) expect(g.belief[g.thief.at]).toBeGreaterThan(0) // the glow always includes the truth
  }
  return g
}

const escapes = (role: Role, level: Level, map: MapId = 'london', games = 150) => {
  let n = 0
  for (let seed = 1; seed <= games; seed++) {
    const g = autoplay(role, level, seed * 7919, map)
    expect(g.result).not.toBeNull()
    if (g.result!.winner === 'thief') n++
  }
  return n / games
}

describe('whole games', () => {
  it('always finish, and get harder for the thief', () => {
    const medium = escapes('thief', 'medium')
    const hard = escapes('thief', 'hard')
    expect(medium).toBeGreaterThan(0.5)
    expect(hard).toBeLessThan(medium)
    expect(hard).toBeGreaterThan(0.2)
  }, 60_000)
  it('get harder for the squad', () => {
    const easy = escapes('squad', 'easy')
    const hard = escapes('squad', 'hard')
    expect(easy).toBeLessThan(0.25)
    expect(hard).toBeGreaterThan(easy)
    expect(hard).toBeLessThan(0.8)
  }, 60_000)
})

// The other boards get a lighter check: every level stays winnable for both sides, and hard is harder.
describe.each(MAP_IDS.filter((id) => id !== 'london'))('whole games on the %s map', (map) => {
  it('stay fair for the thief', () => {
    const medium = escapes('thief', 'medium', map, 60)
    const hard = escapes('thief', 'hard', map, 60)
    expect(medium).toBeGreaterThan(0.4)
    expect(hard).toBeLessThanOrEqual(medium)
    expect(hard).toBeGreaterThan(0.15)
  }, 60_000)
  it('stay fair for the squad', () => {
    const easy = escapes('squad', 'easy', map, 60)
    const hard = escapes('squad', 'hard', map, 60)
    expect(easy).toBeLessThan(0.35)
    expect(hard).toBeGreaterThanOrEqual(easy)
    expect(hard).toBeLessThan(0.85)
  }, 60_000)
})
