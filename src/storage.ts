import { LAST_TURN, type Game, type Level, type Role } from './game/engine'
import { isMapId, mapOf, type MapId } from './game/maps'

const SAVE = 'london-pursuit/game/2'
const RECORDS = 'london-pursuit/records/2'
const PREFS = 'london-pursuit/prefs/2'

export interface Line { played: number; won: number; best: number }
export interface Records { lines: Partial<Record<`${Role}-${Level}`, Line>>; daily: { date: string; haul: number; won: boolean } | null }
export interface Prefs { muted: boolean; belief: boolean; level: Level; map: MapId }

const read = (key: string): unknown => {
  try { return JSON.parse(localStorage.getItem(key) ?? 'null') } catch { return null }
}
const write = (key: string, value: unknown) => {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
  } catch { /* storage is off: the game still plays, it just won't be remembered */ }
}

export function loadGame(): Game | null {
  const g = read(SAVE) as Game | null
  if (!g || (g.map !== undefined && !isMapId(g.map))) return null
  const size = mapOf(g).stations.length
  const station = (n: unknown) => Number.isInteger(n) && (n as number) >= 0 && (n as number) < size
  const ok = g.version === 2 && !g.result && g.turn >= 1 && g.turn <= LAST_TURN && station(g.thief?.at) &&
    Array.isArray(g.squad) && g.squad.every(station) && Array.isArray(g.belief) && g.belief.length === size
  return ok ? g : null
}
export const saveGame = (g: Game | null) => write(SAVE, g && !g.result ? g : null)
export const loadRecords = (): Records => ({ lines: {}, daily: null, ...(read(RECORDS) as Partial<Records> | null) })
export function loadPrefs(): Prefs {
  const p: Prefs = { muted: false, belief: true, level: 'easy', map: 'london', ...(read(PREFS) as Partial<Prefs> | null) }
  return isMapId(p.map) ? p : { ...p, map: 'london' }
}
export const savePrefs = (p: Prefs) => write(PREFS, p)

export function recordResult(g: Game): Records {
  const records = loadRecords()
  if (!g.result) return records
  const won = g.result.winner === g.role
  const key = `${g.role}-${g.level}` as const
  const line = records.lines[key] ?? { played: 0, won: 0, best: 0 }
  const haul = g.role === 'thief' && won ? g.result.haul : 0
  records.lines[key] = { played: line.played + 1, won: line.won + (won ? 1 : 0), best: Math.max(line.best, haul) }
  if (g.daily && records.daily?.date !== g.daily) records.daily = { date: g.daily, haul, won } // first try counts
  write(RECORDS, records)
  return records
}
