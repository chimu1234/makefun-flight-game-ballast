# BALLAST: every soul you rescue bends your wings — bank 9 for 2,475, or take one more for +525 as the tide rises

[![Bounty](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![Rank](https://make.fun/badge/best-flight-game-20261219-1200/chimu1234/makefun-flight-game-ballast/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![Reward](https://make.fun/badge/best-flight-game-20261219-1200/chimu1234/makefun-flight-game-ballast/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)

A rescue flight game at dusk. Parachutists drift over the sea; you catch
them on a rope ladder under your plane and bank them on the carrier deck.
Every soul aboard is ballast: the wings sag, the sink rate grows, the
climb fades — and the payout multiplies. The decision is drawn on the
aircraft itself, and both outcomes are labelled in the world: the deck
ring reads **BANK 2,475** while the next soul ahead reads **ONE MORE +525**.

## How to play

1. Hold **↑ / W / SPACE** (or touch) to climb, **↓ / S** (or low touch) to
   dive. The chase camera zooms in as the load — and the decision — grows.
2. Catch parachutists on the ladder (12 max). Storm cells and mine
   balloons cost hull and knock souls loose; the sea does too.
3. Hold the glowing lane above the carrier runway deck to bank. Bank
   **30 souls in 120 seconds** of dusk; every delivery raises the tide
   and shrinks the sky. **M** mutes, **P** pauses.

## The mechanic, in numbers

- Sink grows **255 → 440 px/s** and climb fades **427 → 100 px/s** from an
  empty ladder to a full one: weight is the difficulty curve.
- Banking pays **n × (50 + 25n)**: 3 souls = 375, 9 = 2,475, 12 = 4,200.
  Greed is quadratic; so is the risk, and the marginal soul is labelled
  with its exact added value once you carry five or more.
- The tide rises **2.2 px per banked soul** (max +72): the sea and the
  carrier deck climb toward the storm ceiling all run long.
- Lit instruments every frame — **ALT ft, SPD kt, HDG°**, artificial
  horizon, sink/climb readouts — plus a target ring and runway stripes
  on the deck, island terrain with lighthouses, and a sun that sinks
  with the clock.

## Feel

Hand-written easing only, no library and no network: wing-flex spring
overshoot on pickup and bank, an anticipation dip as weight lands,
squash on delivery, 90 ms hit-stop and stretch on damage, passenger
pendulum follow-through, souls hauled up the ladder while banking,
easeOutBack popups, count-up results. Respects
`prefers-reduced-motion` (no shake or hit-stop, mild fixed zoom).
WebAudio feedback is synthesized live.

## Source layout

```
game/
  index.html          page shell, loads the classic scripts in order
  style.css           stage shell around the canvas
  src/
    config.js         weight curve, tide and goal tuning
    easing.js         hand-written easing and the wing spring
    audio.js          WebAudio feedback, muted-safe
    input.js          keyboard, mouse and touch climb/dive
    state.js          run state, seeded RNG, best score
    particles.js      bursts, splashes, floating labels
    physics.js        weight-driven flight, banking, hazards, tide
    render-world.js   dusk sky, islands, sea, carrier, hazards, souls
    render-plane.js   aircraft, sagging wings, ladder, passengers
    hud.js            goal/load pills and the instrument panel
    screens.js        menu and results
    main.js           fixed-step loop, camera, ?shot= staging
main.ts               hand-in program: copies game/ + screenshots/, writes dossier
serve.ts              local static server for playtesting
vendor/makefun-game.ts  the kit's dossier library, unchanged
screenshots/          four proof shots from the shipped game (?shot=1..4)
```

Open `game/index.html` in any desktop browser — no build step, no
network — or run `node serve.ts` and open http://localhost:8080.
