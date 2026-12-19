// Run state: one object every system reads. Spawns are seeded so the
// screenshot states and the headless autopilot are reproducible.
(function () {
  'use strict';
  var B = window.BALLAST;

  B.reducedMotion = false;
  try {
    B.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) { B.reducedMotion = false; }

  function loadBest() {
    try {
      var raw = window.localStorage.getItem('ballast-best');
      var n = Number(raw);
      return Number.isFinite(n) && n > 0 ? n : 0;
    } catch (e) { return 0; }
  }
  B.saveBest = function (score) {
    try { window.localStorage.setItem('ballast-best', String(score)); } catch (e) { /* private mode */ }
  };

  // Small deterministic RNG (mulberry32) for spawns and staging.
  B.makeRng = function (seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  B.newRun = function (seed) {
    return {
      mode: 'menu',           // menu | play | over | win
      paused: false,
      staged: false,          // frozen screenshot state
      t: 0,
      timeLeft: B.RUN_SECONDS,
      banked: 0,
      score: 0,
      aboard: 0,
      hull: B.HULL,
      deliveries: 0,
      biggestBank: 0,
      rescued: 0,
      planeY: 300,
      vy: 0,
      pitch: 0,
      zoom: 1,
      tide: 0,                // px the sea has climbed
      bankProgress: 0,
      banking: false,
      invulnerable: 0,
      hitStop: 0,
      shake: 0,
      squash: 0,
      endAt: 0,
      endReason: '',
      scroll: 0,
      spawnSoulIn: 0.4,
      spawnHazardIn: 6.5,
      warnedFull: false,
      souls: [],              // parachutists in the air
      hazards: [],            // storm cells and mine balloons
      particles: [],
      popups: [],
      wingSpring: B.makeSpring(90, 9),
      rng: B.makeRng(seed || 20261219),
      best: loadBest()
    };
  };

  B.seaY = function (s) { return B.SEA_BASE_Y - s.tide; };
  B.deckY = function (s) { return B.seaY(s) - 44; };

  B.startRun = function (s) {
    var fresh = B.newRun(20261219 + Math.floor(Math.random() * 100000));
    fresh.mode = 'play';
    fresh.best = s.best;
    return fresh;
  };

  B.endRun = function (s, won, reason) {
    if (s.mode !== 'play') return;
    s.mode = won ? 'win' : 'over';
    s.endReason = reason;
    s.endAt = s.t;
    if (s.score > s.best) { s.best = s.score; B.saveBest(s.best); }
    if (won) B.audio.win(); else B.audio.lose();
  };
})();
