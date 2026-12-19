// Boot, fixed-step loop, camera, and the deterministic ?shot= states
// used for the proof screenshots. Staged states are honestly reachable
// game states with the live formulas, frozen for capture; any press
// leaves staging and starts a normal run.
(function () {
  'use strict';
  var B = window.BALLAST;
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var state = B.newRun(20261219);
  state.planeY = 268;

  function stageShot(n) {
    var s = B.newRun(777);
    s.mode = 'play';
    s.staged = true;
    s.t = 12.4;
    s.scroll = 4200;
    if (n === 0) {
      s.mode = 'menu';
      s.planeY = 330;
      s.aboard = 9;
      s.zoom = 1.18;
    } else if (n === 1) {
      // Peak decision: x9 aboard, bank 2,475 vs one more +525.
      s.banked = 18; s.aboard = 9; s.score = 5210; s.rescued = 27;
      s.deliveries = 3; s.biggestBank = 8; s.tide = 40;
      s.timeLeft = 54; s.planeY = 262; s.vy = 90; s.pitch = 0.14;
      s.zoom = 1.16;
      B.spawnSoul(s, 760, 300);
      B.spawnSoul(s, 1020, 190);
      B.spawnHazard(s, 'storm', 900, 300);
      B.spawnHazard(s, 'mine', 1130, 430);
    } else if (n === 2) {
      // Full ladder: x12, bank 4,200, wings at full sag.
      s.banked = 12; s.aboard = 12; s.score = 2980; s.rescued = 24;
      s.deliveries = 2; s.biggestBank = 7; s.tide = 26;
      s.timeLeft = 71; s.planeY = 268; s.vy = 150; s.pitch = 0.22;
      s.zoom = 1.13;
      B.spawnSoul(s, 820, 210);
      B.spawnHazard(s, 'mine', 860, 400);
    } else if (n === 3) {
      // Banking in the deck lane, tide risen, ring filling.
      s.banked = 21; s.aboard = 7; s.score = 6840; s.rescued = 28;
      s.deliveries = 4; s.biggestBank = 9; s.tide = 46;
      s.timeLeft = 38; s.planeY = B.deckY(s) - 92; s.vy = 20; s.pitch = 0.02;
      s.banking = true; s.bankProgress = 0.72;
      s.zoom = 1.12;
      B.popup(s, 640, 168, 'TIDE RISES +46', '#bfe8ef', 30);
      B.spawnSoul(s, 700, 240);
    } else if (n === 4) {
      // Dusk wins at 27/30: the loss screen with the full breakdown.
      s.banked = 27; s.aboard = 2; s.score = 9120; s.rescued = 34;
      s.deliveries = 5; s.biggestBank = 10; s.tide = 59;
      s.timeLeft = 0; s.planeY = 420; s.zoom = 1.12;
      s.mode = 'over'; s.endAt = s.t - 2; s.best = 9120;
    } else if (n === 5) {
      s.banked = 32; s.aboard = 0; s.score = 11840; s.rescued = 32;
      s.deliveries = 4; s.biggestBank = 12; s.tide = 70;
      s.timeLeft = 17; s.planeY = 300; s.zoom = 1.12;
      s.mode = 'win'; s.endAt = s.t - 2; s.best = 11840;
    }
    return s;
  }

  var params = new URLSearchParams(window.location.search);
  if (params.has('shot')) {
    state = stageShot(parseInt(params.get('shot'), 10) || 0);
  }

  B.bindInput(canvas, {
    onMute: function () { B.audio.toggleMute(); },
    onPause: function () {
      if (state.mode === 'play' && !state.staged) state.paused = !state.paused;
    },
    onConfirm: function () {
      if (state.staged) { state = B.startRun(state); return; }
      if (state.mode === 'menu') state = B.startRun(state);
      else if ((state.mode === 'over' || state.mode === 'win') && state.t - state.endAt > 0.7) {
        state = B.startRun(state);
      }
    }
  });

  function render() {
    var s = state;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, B.W, B.H);
    // Camera zooms toward the plane as the load, and the decision, grows.
    var shakeX = s.shake > 0 ? (Math.random() - 0.5) * s.shake : 0;
    var shakeY = s.shake > 0 ? (Math.random() - 0.5) * s.shake : 0;
    ctx.translate(B.PLANE_X + shakeX, s.planeY + shakeY);
    ctx.scale(s.zoom, s.zoom);
    ctx.translate(-B.PLANE_X, -s.planeY);
    B.drawWorld(ctx, s);
    B.drawPlane(ctx, s);
    B.drawCarrierLabel(ctx, s);
    B.drawGreedLabel(ctx, s);
    B.drawFx(ctx, s);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    B.drawHud(ctx, s);
    if (s.mode === 'menu') B.drawMenu(ctx, s);
    if (s.mode === 'over' || s.mode === 'win') B.drawResults(ctx, s);
  }

  var last = performance.now();
  var accumulator = 0;
  var STEP = 1 / 120;
  function frame(now) {
    var dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    accumulator += dt;
    while (accumulator >= STEP) {
      B.update(state, STEP);
      accumulator -= STEP;
    }
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Exposed for the headless test harness.
  B._state = function () { return state; };
  B._stageShot = stageShot;
  B._render = render;
})();
