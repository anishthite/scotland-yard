import { buildMap, type CityMap } from '../map'
import { berlin } from './berlin'
import { london } from './london'
import { newYork } from './newyork'
import { paris } from './paris'
import { sanFrancisco } from './sanfrancisco'
import { tokyo } from './tokyo'

export type MapId = 'london' | 'newyork' | 'sanfrancisco' | 'paris' | 'tokyo' | 'berlin'
export const MAP_IDS: MapId[] = ['london', 'newyork', 'sanfrancisco', 'paris', 'tokyo', 'berlin']
export const MAPS: Record<MapId, CityMap> = {
  london: buildMap(london),
  newyork: buildMap(newYork),
  sanfrancisco: buildMap(sanFrancisco),
  paris: buildMap(paris),
  tokyo: buildMap(tokyo),
  berlin: buildMap(berlin),
}
export const isMapId = (id: unknown): id is MapId => typeof id === 'string' && id in MAPS
/** Games saved before there was a choice of map were all played in London. */
export const mapOf = (g: { map?: MapId }): CityMap => MAPS[g.map ?? 'london']
