import { describe, expect, it } from 'vitest'
import { chooseDetective, chooseGadget, chooseThief } from './ai'
import {
  cameraArea, LAST_TURN, lootCount, moveDetective, moveThief, newGame, squadMoves, thiefMoves, useCamera, useHelicopter,
  type Game, type Level, type Role,
} from './engine'
import { at, DIST, EDGES, EXITS, LINKS, STATIONS, TREASURES } from './map'

const setup = (change: Partial<Game> = {}): Game => ({ ...newGame('thief', 'easy', 42), treasures: [], exits: [], squad: [at('Lewisham'), at('Greenwich')], ...change })
const standing = (name: string) => ({ at: at(name), smoke: 3, dash: 2, dashing: false })
const sure = (name: string) => STATIONS.map((s) => (s.id === at(name) ? 1 : 0))

describe('map', () => {
  it('is connected, with no duplicate routes or dead ends', () => {
    expect(Math.max(...DIST.flat())).toBeLessThan(12)
    const keys = EDGES.map((e) => `${Math.min(e.a, e.b)}-${Math.max(e.a, e.b)}-${e.ride}`)
    expect(new Set(keys).size).toBe(keys.length)
    for (const links of LINKS) expect(new Set(links.map((l) => l.to)).size).toBeGreaterThan(1)
  })
  it('never puts a treasure on a getaway', () => {
    expect(TREASURES.filter((t) => EXITS.some((e) => e.at === t.at))).toEqual([])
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
  it('cannot use the ferry', () => {
    const g = setup({ phase: 'squad', squad: [at('Putney')] })
    expect(squadMoves(g)).not.toContain(at('Chelsea'))
  })
  it('learns the truth from cameras, and nothing more', () => {
    const even = STATIONS.map(() => 1 / STATIONS.length)
    const g = setup({ phase: 'squad', thief: standing('Soho'), belief: even, cameras: 2 })
    const hit = useCamera(g, at('Piccadilly'))
    expect(hit.hit).toBe(true)
    expect(hit.game.belief.filter((w) => w > 0)).toHaveLength(cameraArea(at('Piccadilly')).length)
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

function autoplay(role: Role, level: Level, seed: number): Game {
  let g = newGame(role, level, seed)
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

describe('whole games', () => {
  const escapes = (role: Role, level: Level) => {
    let n = 0
    for (let seed = 1; seed <= 150; seed++) {
      const g = autoplay(role, level, seed * 7919)
      expect(g.result).not.toBeNull()
      if (g.result!.winner === 'thief') n++
    }
    return n / 150
  }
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
