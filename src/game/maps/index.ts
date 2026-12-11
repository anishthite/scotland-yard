import { buildMap, type CityMap } from '../map'
import { docklands } from './docklands'
import { london } from './london'
import { richmond } from './richmond'
import { westEnd } from './westend'

export type MapId = 'london' | 'westend' | 'docklands' | 'richmond'
export const MAP_IDS: MapId[] = ['london', 'westend', 'docklands', 'richmond']
export const MAPS: Record<MapId, CityMap> = {
  london: buildMap(london),
  westend: buildMap(westEnd),
  docklands: buildMap(docklands),
  richmond: buildMap(richmond),
}
export const isMapId = (id: unknown): id is MapId => typeof id === 'string' && id in MAPS
/** Games saved before there was a choice of map were all played on Greater London. */
export const mapOf = (g: { map?: MapId }): CityMap => MAPS[g.map ?? 'london']
