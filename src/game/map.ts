// The board: an original, simplified London. Coordinates are in a 1200 x 800 space.
export type Ride = 'cab' | 'bus' | 'tube' | 'ferry'
export interface Station { id: number; name: string; x: number; y: number; south: boolean }
export interface Link { to: number; ride: Ride }
export interface Edge { a: number; b: number; ride: Ride }

const north: [string, number, number][] = [
  ['Wembley', 90, 70], ['Kilburn', 270, 100], ['Hampstead', 420, 55], ['Camden', 535, 120],
  ["King's Cross", 655, 180], ['Highbury', 745, 90], ['Hackney', 900, 105], ['Stratford', 1090, 115],
  ['Paddington', 300, 255], ['Baker Street', 415, 210], ['Euston', 565, 215], ['Angel', 765, 190],
  ['Shoreditch', 862, 220], ['Bethnal Green', 958, 195], ['Mile End', 1035, 255], ['Bow', 1130, 220],
  ['Notting Hill', 200, 310], ["Shepherd's Bush", 85, 310], ['Marble Arch', 390, 300], ['Oxford Circus', 488, 285],
  ['Bloomsbury', 585, 285], ['Holborn', 672, 285], ['Barbican', 765, 270], ['Bank', 805, 345],
  ["St Paul's", 725, 340], ['Liverpool Street', 872, 290], ['Whitechapel', 950, 310], ['Soho', 545, 345],
  ['Covent Garden', 635, 345], ['Piccadilly', 470, 380], ['Hyde Park', 365, 375], ['Kensington', 250, 400],
  ['Hammersmith', 70, 440], ["Earl's Court", 165, 455], ['Knightsbridge', 340, 450], ['Victoria', 440, 480],
  ['Westminster', 540, 490], ['Trafalgar Square', 555, 415], ['Tower Hill', 880, 370], ['Wapping', 965, 378],
  ['Limehouse', 1050, 335], ['Canary Wharf', 1080, 435], ['Chelsea', 315, 535], ['Fulham', 190, 550], ['Pimlico', 440, 555],
]
const south: [string, number, number][] = [
  ['Waterloo', 655, 490], ['Bankside', 725, 440], ['London Bridge', 812, 450], ['Bermondsey', 895, 485],
  ['Rotherhithe', 970, 475], ['Deptford', 1000, 570], ['Greenwich', 1110, 590], ['Elephant & Castle', 735, 545],
  ['Vauxhall', 540, 590], ['Kennington', 640, 585], ['Stockwell', 555, 675], ['Brixton', 640, 745],
  ['Camberwell', 740, 645], ['Peckham', 860, 630], ['New Cross', 950, 665], ['Battersea', 390, 640],
  ['Clapham', 435, 735], ['Putney', 110, 680], ['Wandsworth', 260, 700], ['Dulwich', 800, 735], ['Lewisham', 1060, 710],
]

export const STATIONS: Station[] = [
  ...north.map((s) => [...s, false] as const),
  ...south.map((s) => [...s, true] as const),
].map(([name, x, y, isSouth], id) => ({ id, name, x, y, south: isSouth }))

const byName = new Map(STATIONS.map((s) => [s.name, s.id]))
export const at = (name: string): number => {
  const id = byName.get(name)
  if (id === undefined) throw new Error(`No station called ${name}`)
  return id
}

export const THAMES: [number, number][] = [
  [-40, 560], [20, 520], [70, 530], [105, 590], [160, 628], [240, 618], [310, 590], [385, 592], [450, 605],
  [495, 580], [525, 535], [592, 520], [605, 450], [655, 415], [725, 388], [805, 398], [885, 428], [965, 427],
  [1015, 405], [1022, 470], [1050, 520], [1110, 520], [1145, 470], [1150, 410], [1185, 375], [1240, 370],
]

// Cabs: neighbours on the same bank that have no third station between them (a Gabriel graph), plus bridges.
const BRIDGES: [string, string][] = [
  ['Fulham', 'Putney'], ['Chelsea', 'Battersea'], ['Pimlico', 'Vauxhall'], ['Westminster', 'Waterloo'],
  ["St Paul's", 'Bankside'], ['Bank', 'London Bridge'], ['Tower Hill', 'Bermondsey'], ['Wapping', 'Rotherhithe'],
  ['Canary Wharf', 'Greenwich'],
]
const BUS_LINES = [
  ['Wandsworth', 'Battersea', 'Victoria', 'Piccadilly', 'Oxford Circus', 'Camden', 'Hampstead'],
  ['Hammersmith', 'Kensington', 'Hyde Park', 'Soho', 'Holborn', 'Barbican', 'Shoreditch', 'Hackney'],
  ['Kilburn', 'Paddington', 'Knightsbridge', 'Chelsea', 'Fulham'],
  ['Highbury', 'Angel', "St Paul's"],
  ['Brixton', 'Kennington', 'Waterloo', 'Covent Garden', 'Bloomsbury', 'Camden'],
  ['Lewisham', 'Deptford', 'Bermondsey', 'Elephant & Castle', 'Vauxhall'],
  ['Greenwich', 'New Cross', 'Camberwell', 'Stockwell', 'Battersea', 'Putney'],
  ["Shepherd's Bush", 'Paddington', 'Euston', 'Angel', 'Bethnal Green', 'Bow', 'Limehouse', 'Tower Hill'],
  ['Dulwich', 'Peckham', 'London Bridge'],
]
const TUBE_LINES = [
  ['Hammersmith', 'Notting Hill', 'Baker Street', "King's Cross", 'Liverpool Street', 'Mile End', 'Stratford'],
  ["Shepherd's Bush", 'Marble Arch', 'Holborn', 'Bank', 'Mile End'],
  ['Hampstead', 'Euston', 'Trafalgar Square', 'Waterloo', 'Elephant & Castle', 'Clapham'],
  ['Highbury', "King's Cross", 'Oxford Circus', 'Victoria', 'Stockwell', 'Brixton'],
  ['Wembley', 'Baker Street', 'Westminster', 'London Bridge', 'Canary Wharf', 'Stratford'],
  ["Earl's Court", 'Victoria', 'Westminster', 'Tower Hill', 'Whitechapel'],
]
const FERRY = ['Putney', 'Chelsea', 'Westminster', 'Tower Hill', 'Greenwich']

const d2 = (a: Station, b: Station) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2

function buildEdges(): Edge[] {
  const edges: Edge[] = []
  for (const a of STATIONS)
    for (const b of STATIONS) {
      if (a.id >= b.id || a.south !== b.south) continue
      const d = d2(a, b)
      if (d > 235 ** 2) continue
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } as Station
      if (STATIONS.some((c) => c !== a && c !== b && d2(c, mid) < d / 4)) continue
      edges.push({ a: a.id, b: b.id, ride: 'cab' })
    }
  for (const [a, b] of BRIDGES) edges.push({ a: at(a), b: at(b), ride: 'cab' })
  const addLine = (line: string[], ride: Ride) => {
    for (let i = 1; i < line.length; i++) edges.push({ a: at(line[i - 1]), b: at(line[i]), ride })
  }
  BUS_LINES.forEach((l) => addLine(l, 'bus'))
  TUBE_LINES.forEach((l) => addLine(l, 'tube'))
  addLine(FERRY, 'ferry')
  return edges
}

export const EDGES = buildEdges()
export const LINKS: Link[][] = STATIONS.map(() => [])
for (const e of EDGES) {
  LINKS[e.a].push({ to: e.b, ride: e.ride })
  LINKS[e.b].push({ to: e.a, ride: e.ride })
}

/** Where a detective can go. The river is the thief's alone. */
export const LAND: number[][] = LINKS.map((ls) => [...new Set(ls.filter((l) => l.ride !== 'ferry').map((l) => l.to))])
const ANY: number[][] = LINKS.map((ls) => [...new Set(ls.map((l) => l.to))])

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
/** Moves needed by land, and moves needed if the ferry is allowed. */
export const DIST = allDistances(LAND)
export const THIEF_DIST = allDistances(ANY)

export interface TreasureSpot { at: number; name: string; value: number }
export const TREASURES: TreasureSpot[] = ([
  ['Bloomsbury', 'The Jade Mask', 3], ['Tower Hill', 'The Crown Jewels', 5], ['Kensington', 'A Dinosaur Egg', 2],
  ['Bankside', 'The Lost Canvas', 3], ['Trafalgar Square', 'The Golden Frame', 4], ['Bank', 'The Gold Reserve', 5],
  ['Knightsbridge', 'The Blue Diamond', 4], ['Greenwich', "The Navigator's Clock", 2], ['Westminster', 'The Great Seal', 4],
  ['Covent Garden', 'The Opera Tiara', 3], ['Canary Wharf', 'The Bearer Bonds', 3], ['Camden', 'The Master Tape', 1],
  ['Battersea', 'The Chrome Turbine', 1], ['Shoreditch', 'The Stolen Mural', 1], ['Baker Street', "The Detective's Pipe", 2],
  ['Brixton', 'The Platinum Record', 1], ['Peckham', 'The Racing Trophy', 1], ['Notting Hill', 'The First Edition', 2],
] as [string, string, number][]).map(([s, name, value]) => ({ at: at(s), name, value }))

export interface ExitSpot { at: number; name: string }
export const EXITS: ExitSpot[] = ([
  ['Wembley', 'Helicopter'], ['Stratford', 'Night train'], ['Hammersmith', 'Getaway car'], ['Putney', 'Speedboat'],
  ['Dulwich', 'Light aircraft'], ['Lewisham', 'Night coach'], ['Hampstead', 'Hot-air balloon'], ['Hackney', 'Motorbike'],
] as [string, string][]).map(([s, name]) => ({ at: at(s), name }))
