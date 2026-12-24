// The guided first heist: a fixed night on the London map where each step asks for one thing.
// The detectives follow a script so the lesson always plays out the same way.
import { newGame, type Game } from './game/engine'
import type { Ride } from './game/map'
import { MAPS } from './game/maps'

export interface LessonStep {
  title: string
  text: string
  /** The move the player must make. Without one, the step is read and dismissed with Next. */
  expect?: { to: string; ride: Ride; smoke?: boolean; dash?: boolean }
  /** Part of the screen to point at. */
  focus?: 'smoke' | 'dash' | 'log' | 'clock' | 'loot'
}

export interface Lesson {
  steps: LessonStep[]
  /** Where each detective goes, turn by turn. */
  squad: Record<number, string[]>
  game: () => Game
}

const m = MAPS.london
const at = m.at

export const THIEF_LESSON: Lesson = {
  game: () => {
    const g = newGame('thief', 'easy', 1, null, 'london')
    const treasure = (name: string) => ({ ...m.treasures.find((t) => t.at === at(name))!, taken: false })
    const exit = (name: string) => m.exits.find((e) => e.at === at(name))!
    const start = at('Soho')
    return {
      ...g,
      start,
      thief: { at: start, smoke: 1, dash: 1, dashing: false },
      squad: [at('Victoria'), at('Kennington')],
      cameras: 0,
      helicopter: 0,
      treasures: ['Covent Garden', 'Bank', 'Tower Hill', 'Kensington', 'Camden'].map(treasure),
      exits: ['Stratford', 'Putney', 'Wembley'].map(exit),
      belief: m.stations.map((s) => (s.id === start ? 1 : 0)),
      lastSeen: { at: start, turn: 0 },
    }
  },
  squad: {
    1: ['Westminster', 'Waterloo'],
    2: ['Trafalgar Square', 'Covent Garden'],
    3: ['Westminster', "St Paul's"],
    4: ['Tower Hill', 'Bank'],
    5: ['Whitechapel', 'Liverpool Street'],
  },
  steps: [
    {
      title: 'You are the thief',
      text: "It's 9pm and you're at Soho (the orange mask). Steal 3 treasures, then escape through a getaway before midnight. Two detectives (the numbered shields) are out to stop you.",
    },
    {
      title: 'Treasures and getaways',
      text: 'Yellow gems are treasures, marked with what they are worth. Grey badges are getaways: they stay locked until you hold 3 treasures. Your list of treasures is on the right.',
      focus: 'loot',
    },
    {
      title: 'Take a cab',
      text: 'White stations are where you can go. Cabs (thin pale lines) go one stop. Tap Covent Garden to cab there and steal the Opera Tiara.',
      expect: { to: 'Covent Garden', ride: 'cab' },
    },
    {
      title: 'The alarm went off',
      text: 'Stealing sets off an alarm, so the police know exactly where you are. The detectives just moved closer: see "What happened". A small police badge on a station means a detective can reach it next turn.',
      focus: 'log',
    },
    {
      title: 'Hide in the smoke',
      text: 'The police always learn how you travelled, never where to. Smoke hides even that. Turn on Smoke, then cab to Holborn.',
      expect: { to: 'Holborn', ride: 'cab', smoke: true },
      focus: 'smoke',
    },
    {
      title: 'The glow is their guess',
      text: 'The orange glow shows every station the police think you could be at. Smoke made it spread wide. Now take the tube (thick blue lines go furthest) to Bank and grab the Gold Reserve.',
      expect: { to: 'Bank', ride: 'tube' },
    },
    {
      title: 'Dash',
      text: "Detective 2 is one stop away at St Paul's. Dash gives you two moves in one turn. Turn on Dash, then cab to Tower Hill for the Crown Jewels.",
      expect: { to: 'Tower Hill', ride: 'cab', dash: true },
      focus: 'dash',
    },
    {
      title: 'Getaways are open',
      text: 'Three treasures: every getaway padlock turned into a green sign. Use your second move on the ferry (dotted line on the river), which only thieves can take. Sail to Greenwich.',
      expect: { to: 'Greenwich', ride: 'ferry' },
    },
    {
      title: 'Watch the clock',
      text: 'Each turn is ten minutes. On the hour, at 10pm and 11pm, city cameras spot you wherever you are. At midnight the getaways close for good.',
      focus: 'clock',
    },
    {
      title: 'Head for the Night train',
      text: 'The nearest getaway is the Night train at Stratford. Cab over the bridge to Canary Wharf.',
      expect: { to: 'Canary Wharf', ride: 'cab' },
    },
    {
      title: 'Escape',
      text: 'One tube ride to go. Take it to Stratford.',
      expect: { to: 'Stratford', ride: 'tube' },
    },
  ],
}
