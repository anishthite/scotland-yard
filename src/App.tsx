import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Board } from './Board'
import { chooseDetective, chooseGadget, chooseThief } from './game/ai'
import {
  clock, exitsOpen, haul, isHour, LAST_TURN, LOOT_NEEDED, lootCount, moveDetective, moveThief, newGame, quit, squadMoves, thiefMoves,
  useCamera as sweepCamera, useHelicopter as flyHelicopter, type Game, type Level, type Role, type Ticket,
} from './game/engine'
import type { Ride } from './game/map'
import { MAP_IDS, MAPS, mapOf, type MapId } from './game/maps'
import { setMuted, sounds, unlockSound } from './sound'
import { loadGame, loadPrefs, loadRecords, recordResult, saveGame, savePrefs, type Prefs } from './storage'
import { THIEF_LESSON, type Lesson } from './tutorial'

const RIDE: Record<Ticket, string> = { cab: 'Cab', bus: 'Bus', tube: 'Tube', ferry: 'Ferry', smoke: 'Hidden' }
/** A ride's name in this city: the fast line is the Subway in New York and the Métro in Paris. */
const rideName = (g: Game, ride: Ticket) => (ride === 'tube' ? mapOf(g).metro : RIDE[ride])
const LEVELS: Level[] = ['easy', 'medium', 'hard']
const LEVEL_NAME: Record<Level, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }
const today = () => new Date().toLocaleDateString('en-CA')
const dailySeed = (date: string) => [...date].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261)
const freshSeed = () => crypto.getRandomValues(new Uint32Array(1))[0]
/** Today's case moves round the boards, one a day. */
const dailyMap = (date: string): MapId => MAP_IDS[dailySeed(date) % MAP_IDS.length]
type Start = (role: Role, level: Level, seed: number, map: MapId, daily?: string) => void

/** Every rule on one page. */
function Rules({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [onClose])
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="rules-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="rules-title">How to play</h2>
        <h3>The night</h3>
        <p>The thief has from 9pm to midnight: {LAST_TURN} turns of ten minutes. Each turn the thief moves, then every detective moves once.</p>
        <h3>Winning</h3>
        <p><b>Thief:</b> steal {LOOT_NEEDED} of the 5 treasures (yellow gems), then reach a getaway. Getaways stay locked until you hold {LOOT_NEEDED}. Staying for a fourth or fifth is worth more.</p>
        <p><b>Squad:</b> land a detective on the thief, or hold out until midnight. The thief is also caught if every way out is blocked.</p>
        <h3>Getting around</h3>
        <ul className="rides">
          <li><i className="ride cab">Cab</i> one stop, along the thin pale lines.</li>
          <li><i className="ride bus">Bus</i> further, along the red lines.</li>
          <li><i className="ride tube">Tube</i> furthest, between blue stations. Each city has its own name for it: Subway, Métro, BART.</li>
          <li><i className="ride ferry">Ferry</i> along the river. Thief only.</li>
        </ul>
        <p>Nobody can move onto a station a detective is standing on.</p>
        <h3>What the police know</h3>
        <p>Every thief move tells the police the ride but not the station. They learn the station when a theft sets off an alarm, and when city cameras spot the thief on the hour (10pm, 11pm, midnight). The orange glow on the map shows everywhere the thief could be.</p>
        <h3>Gadgets</h3>
        <p><b>Smoke</b> (thief) hides how you travelled. <b>Dash</b> (thief) gives two moves in one turn.</p>
        <p><b>Cameras</b> (squad) check one station and everywhere one move from it. <b>Helicopter</b> (squad) finds the thief outright.</p>
        <button className="key main" onClick={onClose} autoFocus>Got it</button>
      </div>
    </div>
  )
}

function Home({ prefs, saved, onPrefs, onStart, onResume, onLearn }: {
  prefs: Prefs; saved: Game | null; onPrefs: (p: Prefs) => void
  onStart: Start; onResume: () => void; onLearn: () => void
}) {
  const [rules, setRules] = useState(false)
  const backdrop = useMemo(() => newGame('thief', 'medium', dailySeed(today()), null, prefs.map), [prefs.map])
  const records = useMemo(loadRecords, [])
  const doneToday = records.daily?.date === today() ? records.daily : null
  const thief = records.lines[`thief-${prefs.level}`]
  const squad = records.lines[`squad-${prefs.level}`]
  const newcomer = !saved && !Object.keys(records.lines).length
  return (
    <main className="home">
      <div className="backdrop" aria-hidden="true">
        <Board game={backdrop} legal={[]} origin={null} picked={null} aiming={false} showBelief={false} trail={null} thiefAt={backdrop.start} still onPick={() => {}} />
      </div>
      <div className="intro">
        <h1>Pursuit</h1>
        <p className="lead">Three treasures, one getaway, and the police know every time an alarm goes off. Be gone by midnight.</p>
        {newcomer && <button className="go learn" onClick={onLearn}><b>Learn to play</b><span>A guided first heist, about two minutes</span></button>}
        {saved && <button className="go resume" onClick={onResume}><b>Carry on</b><span>{saved.role === 'thief' ? 'Thief' : 'Squad'} in {mapOf(saved).name}, {clock(saved.turn - 1)}pm</span></button>}
        <button className="go as-thief" onClick={() => onStart('thief', prefs.level, freshSeed(), prefs.map)}>
          <b>Play the thief</b><span>{thief?.played ? `Escaped ${thief.won} of ${thief.played}. Best haul £${thief.best}m` : 'Steal, hide and run'}</span>
        </button>
        <button className="go as-squad" onClick={() => onStart('squad', prefs.level, freshSeed(), prefs.map)}>
          <b>Run the squad</b><span>{squad?.played ? `Won ${squad.won} of ${squad.played}` : 'Read the trail and close in'}</span>
        </button>
        <fieldset className="levels">
          <legend>Difficulty</legend>
          {LEVELS.map((l) => (
            <label key={l}><input type="radio" name="level" checked={prefs.level === l} onChange={() => onPrefs({ ...prefs, level: l })} /><span>{LEVEL_NAME[l]}</span></label>
          ))}
        </fieldset>
        <fieldset className="maps">
          <legend>Map</legend>
          {MAP_IDS.map((id) => (
            <label key={id}><input type="radio" name="map" checked={prefs.map === id} onChange={() => onPrefs({ ...prefs, map: id })} /><span><b>{MAPS[id].name}</b></span></label>
          ))}
          <p>{MAPS[prefs.map].blurb}</p>
        </fieldset>
        <button className="plain" onClick={() => onStart('thief', 'medium', dailySeed(today()), dailyMap(today()), today())}>
          {doneToday ? `Today's case: ${doneToday.won ? `£${doneToday.haul}m` : 'caught'}. Play it again` : "Play today's case, the same for everyone"}
        </button>
        <div className="help">
          {!newcomer && <button className="plain" onClick={onLearn}>Tutorial</button>}
          <button className="plain" onClick={() => setRules(true)}>How to play</button>
        </div>
        {rules && <Rules onClose={() => setRules(false)} />}
      </div>
    </main>
  )
}

function Clock({ game }: { game: Game }) {
  const done = game.turn - 1
  return (
    <div className="clock">
      <div className="time">{clock(done)}<small>pm</small></div>
      <ol aria-label={`${LAST_TURN - done} turns until midnight`}>
        {Array.from({ length: LAST_TURN }, (_, i) => {
          const step = game.steps.filter((s) => s.turn === i + 1)
          return <li key={i} className={`${i < done ? 'past' : i === done ? 'now' : ''}${isHour(i + 1) ? ' hour' : ''}${step.some((s) => s.seen === 'alarm') ? ' alarm' : ''}`} />
        })}
      </ol>
      <div className="hours" aria-hidden="true"><span>10pm</span><span>11pm</span><span>12am</span></div>
      <p>{isHour(game.turn) ? 'City cameras spot the thief at the end of this turn.' : `City cameras spot the thief in ${6 - (game.turn % 6)} turn${6 - (game.turn % 6) === 1 ? '' : 's'}, on the hour.`}</p>
    </div>
  )
}

/** The night so far, newest first: what the thief did (as far as you are allowed to know) and what the squad did. */
function Log({ game }: { game: Game }) {
  const place = (s: number) => mapOf(game).stations[s].name
  const you = game.role
  const reveal = you === 'thief' || game.result !== null
  const turns = new Map<number, { key: string; who: 'thief' | 'squad'; text: ReactNode }[]>()
  const add = (turn: number, entry: { key: string; who: 'thief' | 'squad'; text: ReactNode }) => turns.set(turn, [...(turns.get(turn) ?? []), entry])
  game.steps.forEach((s, i) => {
    const loot = s.seen === 'alarm' && game.treasures.find((t) => t.at === s.to)
    const dashed = game.steps.filter((o) => o.turn === s.turn).length > 1
    const ride = <i className={`ride ${s.ticket}`}>{rideName(game, s.ticket)}</i>
    const who = you === 'thief' ? 'You' : 'Thief'
    const where = reveal || s.seen ? <> to <b>{place(s.to)}</b></> : null
    add(s.turn, {
      key: `t${i}`, who: 'thief',
      text: <>{ride} {who} moved{where}{dashed ? ' (dash)' : ''}.{loot ? <em className="alarm"> Alarm: {loot.name} stolen!</em> : s.seen === 'hour' ? <em> Spotted by city cameras.</em> : null}</>,
    })
  })
  ;(game.log ?? []).forEach((e, i) => {
    const text = e.kind === 'detective'
      ? e.to === null ? <>Detective {e.who + 1} was boxed in.</> : <>Detective {e.who + 1} moved to <b>{place(e.to)}</b>.</>
      : e.kind === 'camera'
        ? <>Cameras checked around <b>{place(e.at)}</b>: {e.hit ? <em className="alarm">thief nearby!</em> : 'nothing.'}</>
        : <>Helicopter found the thief at <b>{place(e.at)}</b>.</>
    add(e.turn, { key: `s${i}`, who: 'squad', text })
  })
  if (!turns.size) return <p>The night begins. {you === 'thief' ? 'Make your first move.' : `The thief was last seen at ${place(game.start)}.`}</p>
  return (
    <ol className="log">
      {[...turns].sort((a, b) => b[0] - a[0]).map(([turn, entries]) => (
        <li key={turn}>
          <time>{clock(turn - 1)}</time>
          <ul>{entries.map((e) => <li key={e.key} className={e.who}>{e.text}</li>)}</ul>
        </li>
      ))}
    </ol>
  )
}

/** Who moves this turn, and who is moving now. */
function TurnOrder({ game }: { game: Game }) {
  const thiefNow = game.phase === 'thief'
  return (
    <ol className="order" aria-label="Turn order">
      <li className={`thief${thiefNow ? ' now' : ''}`}>{game.role === 'thief' ? 'You' : 'Thief'}{game.thief.dashing ? ' (2nd)' : ''}</li>
      {game.squad.map((_, i) => (
        <li key={i} className={`cop${!thiefNow && game.cursor === i ? ' now' : !thiefNow && game.cursor > i ? ' done' : ''}`} aria-label={`Detective ${i + 1}`}>{i + 1}</li>
      ))}
    </ol>
  )
}

function ending(g: Game): { title: string; text: string } {
  const place = (s: number) => mapOf(g).stations[s].name
  const r = g.result!
  const won = r.winner === g.role
  const you = g.role === 'thief'
  switch (r.reason) {
    case 'escaped': return you
      ? { title: `Away with £${r.haul}m`, text: r.haul >= 14 ? 'Nobody has ever taken more in one night.' : 'A clean getaway. There was more out there, though.' }
      : { title: 'The thief got away', text: `£${r.haul}m left ${mapOf(g).name} from ${place(g.thief.at)}.` }
    case 'caught': return { title: you ? 'Caught' : 'Got them', text: `Detective ${(r.by ?? 0) + 1} made the arrest at ${place(g.thief.at)}.` }
    case 'cornered': return { title: won ? 'Cornered' : 'Nowhere to go', text: `Every way out of ${place(g.thief.at)} was blocked.` }
    case 'midnight': return { title: you ? 'Too late' : `${mapOf(g).name} is sealed`, text: 'Midnight came and the getaways were shut down.' }
    case 'quit': return { title: 'Case closed', text: you ? 'You gave yourself up.' : 'You called off the search.' }
  }
}

function Play({ initial, lesson, prefs, onPrefs, onHome, onStart }: {
  initial: Game; lesson?: Lesson; prefs: Prefs; onPrefs: (p: Prefs) => void; onHome: () => void; onStart: Start
}) {
  const [game, setGame] = useState(initial)
  const [stepAt, setStepAt] = useState(0)
  const [rules, setRules] = useState(false)
  const step = lesson?.steps[stepAt]
  const map = mapOf(game)
  const place = (s: number) => map.stations[s].name
  const [news, setNews] = useState('')
  const [smoke, setSmoke] = useState(false)
  const [dash, setDash] = useState(false)
  const [aiming, setAiming] = useState(false)
  const [picked, setPicked] = useState<number | null>(null)
  const [replay, setReplay] = useState<number | null>(null)
  const [confirmQuit, setConfirmQuit] = useState(false)
  const recorded = useRef(false)

  const you = game.role
  const myTurn = !game.result && game.phase === you
  const moves = useMemo(() => thiefMoves(game), [game])
  // In the tutorial only the move the step asks for is allowed, and only once the right gadget is on.
  const expected = step?.expect
  const geared = !expected || (!!expected.smoke === smoke && (!!expected.dash === dash || game.thief.dashing))
  const legal = useMemo(() => {
    if (!myTurn) return []
    if (lesson) return expected && geared ? [map.at(expected.to)] : []
    if (aiming) return map.stations.map((s) => s.id)
    return you === 'thief' ? [...new Set(moves.map((m) => m.to))] : squadMoves(game)
  }, [game, myTurn, aiming, you, moves, map, lesson, expected, geared])

  /** Apply a thief move and tell the player what the other side learned from it. */
  const thiefGoes = useCallback((g: Game, to: number, ride: Ride, options: { smoke?: boolean; dash?: boolean }) => {
    const place = (s: number) => mapOf(g).stations[s].name
    const next = moveThief(g, { to, ride }, options)
    if (next === g) return
    const step = next.steps[next.steps.length - 1]
    const loot = next.treasures.find((t) => t.at === to)
    if (step.seen === 'alarm') sounds.alarm()
    else if (step.seen === 'hour') sounds.seen()
    else if (options.smoke) sounds.smoke()
    else sounds[ride]()
    const thiefSees = g.role === 'thief'
    if (step.seen === 'alarm') setNews(thiefSees ? `You took ${loot?.name}. The alarm is ringing.` : `Alarm at ${place(to)}! ${loot?.name} is gone.`)
    else if (step.seen === 'hour') setNews(thiefSees ? `The city cameras caught you at ${place(to)}.` : `Cameras spotted the thief at ${place(to)}.`)
    else setNews(thiefSees ? '' : options.smoke ? 'The thief moved without being noticed.' : `The thief took ${ride === 'tube' ? `the ${mapOf(game).metro}` : `a ${RIDE[ride].toLowerCase()}`}.`)
    setGame(next)
  }, [])

  // The computer's turns, one move at a time so they can be followed.
  useEffect(() => {
    if (game.result || game.phase === game.role) return
    const first = game.phase === 'thief' || game.cursor === 0
    const timer = setTimeout(() => {
      if (game.phase === 'thief') {
        const c = chooseThief(game)
        if (c) thiefGoes(game, c.move.to, c.move.ride, c.options)
        return
      }
      const place = (s: number) => mapOf(game).stations[s].name
      const gadget = lesson ? null : chooseGadget(game)
      if (gadget?.kind === 'helicopter') {
        sounds.seen()
        setNews(`A police helicopter found you at ${place(game.thief.at)}.`)
        setGame(flyHelicopter(game))
        return
      }
      if (gadget?.kind === 'camera') {
        const { game: next, hit } = sweepCamera(game, gadget.at)
        sounds.seen()
        setNews(hit ? `Police cameras around ${place(gadget.at)} know you're nearby.` : `Police checked cameras around ${place(gadget.at)}. You weren't there.`)
        setGame(next)
        return
      }
      sounds.police()
      const scripted = lesson?.squad[game.turn]?.[game.cursor]
      setGame(moveDetective(game, scripted ? mapOf(game).at(scripted) : chooseDetective(game)))
    }, first ? 850 : 430)
    return () => clearTimeout(timer)
  }, [game, thiefGoes, lesson])

  // A detective with nowhere to go loses the move.
  useEffect(() => {
    if (myTurn && you === 'squad' && !squadMoves(game).length) {
      setNews(`Detective ${game.cursor + 1} is boxed in and can't move.`)
      setGame(moveDetective(game, null))
    }
  }, [game, myTurn, you])

  useEffect(() => {
    if (!lesson) saveGame(game)
    if (!game.result || recorded.current) return
    recorded.current = true
    if (!lesson) recordResult(game)
    if (game.result.winner === game.role) sounds.win()
    else sounds.lose()
    setAiming(false)
    setReplay(0)
  }, [game])

  // After the game, walk the thief's real route.
  const route = useMemo(() => [game.start, ...game.steps.map((s) => s.to)], [game])
  useEffect(() => {
    if (replay === null || replay >= route.length - 1) return
    const t = setTimeout(() => setReplay(replay + 1), replay === 0 ? 900 : 480)
    return () => clearTimeout(t)
  }, [replay, route.length])

  const go = (to: number, ride: Ride) => {
    unlockSound()
    setPicked(null)
    setSmoke(false)
    setDash(false)
    thiefGoes(game, to, ride, { smoke, dash })
    if (expected) setStepAt(stepAt + 1)
  }
  const pick = (s: number) => {
    unlockSound()
    if (!myTurn || !legal.includes(s)) return
    if (aiming) {
      const { game: next, hit } = sweepCamera(game, s)
      sounds.seen()
      setNews(hit ? `Yes: the thief is at ${place(s)} or one move away.` : `No sign of the thief around ${place(s)}.`)
      setAiming(false)
      setGame(next)
    } else if (you === 'squad') {
      sounds.police()
      setGame(moveDetective(game, s))
    } else {
      const ways = moves.filter((m) => m.to === s)
      if (expected) go(s, expected.ride)
      else if (ways.length === 1 || smoke) go(s, ways[0].ride)
      else setPicked(s)
    }
  }

  const loot = lootCount(game)
  const goals = exitsOpen(game) ? game.exits : game.treasures.filter((t) => !t.taken)
  const nearest = [...goals].sort((a, b) => map.thiefDist[game.thief.at][a.at] - map.thiefDist[game.thief.at][b.at])[0]
  const steps = nearest && map.thiefDist[game.thief.at][nearest.at]
  const open = exitsOpen(game)
  const beginner = !lesson && game.steps.length < 4 && !(loadRecords().lines[`${you}-${game.level}`]?.played)
  let prompt: string
  if (game.result) prompt = ''
  else if (!myTurn) prompt = you === 'thief' ? `Detective ${game.cursor + 1} is moving` : 'The thief is on the move'
  else if (aiming) prompt = 'Pick a station. Cameras check it and everywhere one move away.'
  else if (you === 'squad') prompt = `Move detective ${game.cursor + 1}`
  else if (game.thief.dashing) prompt = 'Dash: take your second move'
  else if (open) prompt = 'Getaways are open. Reach one, or risk another treasure'
  else prompt = `Your move. Steal ${LOOT_NEEDED - loot} more treasure${LOOT_NEEDED - loot === 1 ? '' : 's'}`
  const spots = game.belief.filter((w) => w > 0).length
  const status = game.result ? '' : you === 'squad'
    ? (game.lastSeen.turn === game.turn && game.phase === 'squad') || game.steps.at(-1)?.seen ? `You know where the thief is: ${place(game.lastSeen.at)}.` : `The thief could be at any of ${spots} glowing station${spots === 1 ? '' : 's'}.`
    : prefs.belief ? `The police think you could be at ${spots} place${spots === 1 ? '' : 's'}.` : ''
  const tip = !beginner || !myTurn ? '' : you === 'thief'
    ? ['Tap a white station to travel there. Yellow gems are treasures.', 'The orange glow is where the police think you could be. The more spread out, the better.', 'A small police badge on a station means a detective could reach it next turn.', 'Smoke hides how you travelled, so the glow spreads further.'][game.steps.length] ?? ''
    : ['The orange glow shows where the thief could be.', 'Land on the thief to make the arrest. Surround the glow.', 'Short of clues? Check the cameras.', ''][game.steps.length - 1] ?? ''

  const thiefVisible = replay !== null ? route[replay] : you === 'thief' || game.result ? game.thief.at : game.steps.at(-1)?.seen || (game.lastSeen.turn === game.turn && game.phase === 'squad') ? game.lastSeen.at : null
  const choices = picked === null ? [] : moves.filter((m) => m.to === picked)
  const end = game.result && ending(game)

  return (
    <main className="play">
      <section className="stage">
        <Board
          game={game} legal={legal} origin={myTurn && !aiming ? (you === 'thief' ? game.thief.at : game.squad[game.cursor]) : null}
          picked={picked} aiming={aiming} showBelief={!game.result && (you === 'squad' || prefs.belief)}
          trail={replay !== null ? route.slice(0, replay + 1) : null} thiefAt={thiefVisible} onPick={pick}
        />
        {lesson && !game.result && (
          <div className={`coach${myTurn ? '' : ' waiting'}`} role="status">
            <small>Tutorial · step {Math.min(stepAt + 1, lesson.steps.length)} of {lesson.steps.length}</small>
            {myTurn && step ? <>
              <b>{step.title}</b>
              <p>{step.text}</p>
              {news && <p className="news">{news}</p>}
              {!expected && <button className="key main" onClick={() => { unlockSound(); setStepAt(stepAt + 1) }}>Next</button>}
              {expected && !geared && <p className="hint">First turn on {expected.smoke && !smoke ? 'Smoke' : 'Dash'} in the panel{window.innerWidth > 800 ? ' on the right' : ' below'}.</p>}
            </> : <><b>The detectives are moving</b><p>Watch the numbered shields. Each one moves once per turn.</p></>}
          </div>
        )}
        {!lesson && !game.result && (
          <div className={`prompt ${myTurn ? you : 'waiting'}`} role="status">
            <b>{prompt}</b>
            <TurnOrder game={game} />
            {news && <span className="news">{news}</span>}
            {(tip || status) && <span>{tip || status}</span>}
          </div>
        )}
        {choices.length > 1 && (
          <div className="ways" role="group" aria-label={`How to get to ${place(picked!)}`}>
            <b>To {place(picked!)} by</b>
            {choices.map((m) => <button key={m.ride} className={`ride ${m.ride}`} onClick={() => go(m.to, m.ride)}>{rideName(game, m.ride)}</button>)}
            <button className="plain" onClick={() => setPicked(null)}>Cancel</button>
          </div>
        )}
        {end && lesson && (
          <div className="ending thief" role="status">
            <h2>You got away with £{game.result!.haul}m</h2>
            <p>That's the whole game. In a real night the treasures, getaways and detectives change every time, and the detectives think for themselves. You can also play the other side: run the squad, read the thief's trail and use cameras and the helicopter to close in.</p>
            <div className="row">
              <button className="key main" onClick={() => onStart('thief', 'easy', freshSeed(), 'london')}>Play for real</button>
              <button className="key" onClick={() => onStart('squad', 'easy', freshSeed(), 'london')}>Try the squad</button>
              <button className="key" onClick={onHome}>Menu</button>
            </div>
          </div>
        )}
        {end && !lesson && (
          <div className={`ending ${game.result!.winner}`} role="status">
            <h2>{end.title}</h2>
            <p>{end.text}</p>
            <div className="row">
              <button className="key main" onClick={() => onStart(you, game.level, freshSeed(), game.map ?? 'london')}>Play again</button>
              <button className="key" onClick={() => onStart(you, game.level, game.seed, game.map ?? 'london', game.daily ?? undefined)}>Same case</button>
              <button className="key" onClick={() => setReplay(0)}>Replay route</button>
              <button className="key" onClick={onHome}>Menu</button>
            </div>
          </div>
        )}
      </section>

      <aside className="panel">
        <div className={step?.focus === 'clock' ? 'coach-focus' : undefined}><Clock game={game} /></div>
        <div className="kit">
          {you === 'thief' ? <>
            <button className={`gadget${step?.focus === 'smoke' ? ' coach-focus' : ''}`} aria-pressed={smoke} disabled={!myTurn || !game.thief.smoke || (!!lesson && step?.focus !== 'smoke')} onClick={() => { setSmoke(!smoke); setPicked(null) }}>
              <b>Smoke</b><i>{game.thief.smoke}</i><span>Hide how you travel</span>
            </button>
            <button className={`gadget${step?.focus === 'dash' ? ' coach-focus' : ''}`} aria-pressed={dash} disabled={!myTurn || !game.thief.dash || game.thief.dashing || (!!lesson && step?.focus !== 'dash')} onClick={() => setDash(!dash)}>
              <b>Dash</b><i>{game.thief.dash}</i><span>Move twice</span>
            </button>
          </> : <>
            <button className="gadget" aria-pressed={aiming} disabled={!myTurn || !game.cameras} onClick={() => { unlockSound(); setAiming(!aiming) }}>
              <b>Cameras</b><i>{game.cameras}</i><span>Check one area</span>
            </button>
            <button className="gadget" disabled={!myTurn || !game.helicopter} onClick={() => { unlockSound(); sounds.seen(); setAiming(false); setNews(`The helicopter found the thief at ${place(game.thief.at)}.`); setGame(flyHelicopter(game)) }}>
              <b>Helicopter</b><i>{game.helicopter}</i><span>Find the thief now</span>
            </button>
          </>}
        </div>
        <section className={`loot${step?.focus === 'loot' ? ' coach-focus' : ''}`}>
          <h2>{you === 'thief' ? 'Your haul' : 'Stolen'} <b>£{haul(game)}m</b></h2>
          <ol className="goal" aria-label={`${loot} stolen, ${LOOT_NEEDED} needed to open the getaways`}>
            {Array.from({ length: LOOT_NEEDED }, (_, i) => <li key={i} className={loot > i ? 'got' : ''}><svg viewBox="-22 -49 44 39" aria-hidden="true"><path d="M0-12L-20-34L-12-47H12L20-34Z" /></svg></li>)}
            <li className={`way${open ? ' got' : ''}`}>{open ? 'Getaways open' : 'Getaway'}</li>
          </ol>
          <ul>
            {game.treasures.map((t) => (
              <li key={t.at} className={t.taken ? 'taken' : ''}><span>{t.name}<small>{place(t.at)}</small></span><b>{t.taken ? 'Taken' : `£${t.value}m`}</b></li>
            ))}
          </ul>
          <p className={open ? 'open' : ''}>{you === 'thief' && !game.result
            ? `Nearest ${open ? 'getaway' : 'treasure'}: ${place(nearest.at)}, ${steps} move${steps === 1 ? '' : 's'}`
            : open ? `Getaways open: ${game.exits.map((e) => place(e.at)).join(', ')}` : `Getaways open after ${LOOT_NEEDED} thefts`}</p>
        </section>
        <section className={`tickets${step?.focus === 'log' ? ' coach-focus' : ''}`}>
          <h2>What happened</h2>
          <Log game={game} />
        </section>
        <div className="tools">
          {you === 'thief' && <button className="plain" aria-pressed={prefs.belief} onClick={() => onPrefs({ ...prefs, belief: !prefs.belief })}>{prefs.belief ? 'Hide' : 'Show'} police guess</button>}
          <button className="plain" onClick={() => onPrefs({ ...prefs, muted: !prefs.muted })}>Sound {prefs.muted ? 'off' : 'on'}</button>
          <button className="plain" onClick={() => setRules(true)}>Rules</button>
          {lesson && !game.result && <button className="plain" onClick={onHome}>Skip tutorial</button>}
          {!lesson && !game.result && (confirmQuit
            ? <button className="plain" onClick={() => { setConfirmQuit(false); setGame(quit(game)) }} onBlur={() => setConfirmQuit(false)}>Really give up?</button>
            : <button className="plain" onClick={() => setConfirmQuit(true)}>Give up</button>)}
          <button className="plain" onClick={onHome}>Menu</button>
        </div>
      </aside>
      {rules && <Rules onClose={() => setRules(false)} />}
    </main>
  )
}

export function App() {
  const [prefs, setPrefs] = useState(loadPrefs)
  const [session, setSession] = useState<{ id: number; game: Game; lesson?: Lesson } | null>(null)
  const changePrefs = (p: Prefs) => { setPrefs(p); savePrefs(p) }
  useEffect(() => setMuted(prefs.muted), [prefs.muted])
  const open = (game: Game, lesson?: Lesson) => { unlockSound(); setSession((s) => ({ id: (s?.id ?? 0) + 1, game, lesson })) }
  const start: Start = (role, level, seed, map, daily) => open(newGame(role, level, seed, daily ?? null, map))

  if (!session) {
    const saved = loadGame()
    return <Home prefs={prefs} saved={saved} onPrefs={changePrefs} onStart={start} onResume={() => saved && open(saved)} onLearn={() => open(THIEF_LESSON.game(), THIEF_LESSON)} />
  }
  return <Play key={session.id} initial={session.game} lesson={session.lesson} prefs={prefs} onPrefs={changePrefs} onHome={() => setSession(null)} onStart={start} />
}
