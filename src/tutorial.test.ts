import { describe, expect, it } from 'vitest'
import { moveDetective, moveThief, squadMoves } from './game/engine'
import { MAPS } from './game/maps'
import { THIEF_LESSON } from './tutorial'

describe('the tutorial', () => {
  it('plays out exactly as scripted and ends in a getaway', () => {
    const { at, stations } = MAPS.london
    let g = THIEF_LESSON.game()
    for (const step of THIEF_LESSON.steps) {
      if (!step.expect) continue
      expect(g.phase).toBe('thief')
      const { to, ride, smoke, dash } = step.expect
      const next = moveThief(g, { to: at(to), ride }, { smoke, dash })
      expect(next, `${step.title}: ${to} by ${ride}`).not.toBe(g)
      g = next
      while (g.phase === 'squad') {
        const target = at(THIEF_LESSON.squad[g.turn][g.cursor])
        expect(squadMoves(g), `turn ${g.turn}: detective ${g.cursor + 1} to ${stations[target].name}`).toContain(target)
        g = moveDetective(g, target)
      }
    }
    expect(g.result).toMatchObject({ winner: 'thief', reason: 'escaped', haul: 13 })
  })
})
