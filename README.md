# Pursuit

A single-player heist and chase game across six cities: London, New York, San Francisco, Paris, Tokyo and Berlin.

**Play:** [london-pursuit.thite.site](https://london-pursuit.thite.site)

## How it works

The thief has from 9pm to midnight (18 turns) to steal three of five treasures and reach a getaway. Staying for a fourth or fifth is worth more. Detectives win by landing on the thief, or by holding out until midnight.

- **Travel:** cabs go next door, buses go further, the tube goes furthest. Only the thief can take the ferry.
- **What the police know:** how the thief travelled, but not where to. A theft sets off an alarm, and city cameras spot the thief on every hour (turns 6, 12 and 18). Orange on the map shows everywhere the thief could be: a glow when you play the thief, solid dots when you run the squad.
- **Thief's kit:** Smoke hides how you travelled. Dash is two moves in one turn.
- **Squad's kit:** Cameras check one station and its neighbours. The helicopter finds the thief outright.

You can play the thief, or command the whole squad. Treasures, getaways and starting places change every game. Today's case is the same for everyone, and moves to a different map each day.

New players get a **Learn to play** button: a guided two-minute heist on the London map that walks through cabs, alarms, smoke, the tube, dash, the ferry, the clock and a getaway, one step at a time. **How to play** on the menu (and **Rules** in game) has every rule on one page.

## Maps

Six cities, each with its own name for the fast line:

- **London**: the whole city, with long Tube lines and nine bridges over the Thames.
- **New York**: Manhattan is an island between New Jersey and Brooklyn, Queens and the Bronx. Every way off it is a bridge, a tunnel or the Subway.
- **San Francisco**: the city, Marin over the Golden Gate and the East Bay across the water. Two bridges and BART cross the bay.
- **Paris**: close stations, dense Métro lines and the Seine between the Right and Left Banks.
- **Tokyo**: the Metro everywhere, and a water bus down the Sumida to the bay.
- **Berlin**: wide and spread out, with long U-Bahn lines either side of the Spree.

To add a map, write a `MapDef` in `src/game/maps/` and list it in `src/game/maps/index.ts`. The tests check every map for you: it must be connected, cabs may cross water only on a bridge, no station may sit on the water, and both sides must stay winnable at every level.

## Run it

Needs Node 20.19 or newer.

```sh
npm install
npm run dev
npm test            # rules, map checks, fairness and balance (about 1,300 simulated games)
npm run build
npm run test:e2e    # browser tests; build first, and run `npx playwright install chromium` once
```

## Code

- `src/game/map.ts`: turns a map description into a playable board (cab network, distances, label placement)
- `src/game/maps/`: the four maps
- `src/game/engine.ts`: the rules, as pure functions
- `src/game/ai.ts`: both computer players. The detectives only use public information, and a test checks that.
- `src/Board.tsx`, `src/App.tsx`: the map and everything around it
- `src/tutorial.ts`: the guided first heist, as data. A test replays it through the engine, so a rules or map change that breaks it fails the build.

Cloudflare Pages runs `npm run build` and publishes `dist` on each push to `main`.
