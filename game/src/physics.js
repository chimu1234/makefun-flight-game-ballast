// Flight model and rules. The load is the difficulty: sink and climb
// come straight from the tuning curve, banking needs a held lane
// above the carrier deck, and every delivery raises the tide.
(function () {
  'use strict';
  var B = window.BALLAST;

  function spawnSoul(s, x, y) {
    s.souls.push({
      x: x !== undefined ? x : B.W + 60,
      y: y !== undefined ? y : 150 + s.rng() * 300,
      sway: s.rng() * Math.PI * 2,
      coat: B.COATS[Math.floor(s.rng() * B.COATS.length)]
    });
  }
  B.spawnSoul = spawnSoul;

  function spawnHazard(s, kind, x, y) {
    s.hazards.push({
      kind: kind || (s.rng() < 0.55 ? 'storm' : 'mine'),
      x: x !== undefined ? x : B.W + 90,
      y: y !== undefined ? y : 130 + s.rng() * 380,
      r: kind === 'mine' ? 28 : 54,
      phase: s.rng() * Math.PI * 2
    });
  }
  B.spawnHazard = spawnHazard;

  function hurt(s, why) {
    if (s.invulnerable > 0 || s.mode !== 'play') return;
    s.hull--;
    s.invulnerable = 1.4;
    s.wingSpring.kick(-7);
    s.squash = -0.22;                       // stretch on damage
    if (!B.reducedMotion) { s.hitStop = 0.09; s.shake = 14; }
    var knocked = Math.min(2, s.aboard);
    s.aboard -= knocked;
    B.burst(s, B.PLANE_X + 40, s.planeY, '#ff7a59', 26, 240);
    B.popup(s, B.PLANE_X + 60, s.planeY - 90,
      knocked > 0 ? why + '  -' + knocked + ' SOULS' : why, '#ff9d8a', 32);
    B.audio.hurt();
    if (s.hull <= 0) B.endRun(s, false, 'The wings gave out.');
  }

  function bankSouls(s) {
    if (s.mode !== 'play' || s.aboard <= 0) return;
    var n = s.aboard;
    var value = B.bankValue(n);
    s.score += value;
    s.banked += n;
    s.deliveries++;
    s.biggestBank = Math.max(s.biggestBank, n);
    s.aboard = 0;
    s.bankProgress = 0;
    s.banking = false;
    s.warnedFull = false;
    s.wingSpring.kick(8);                   // wings spring up past neutral
    s.squash = 0.2;                         // squash as the load leaves
    var tideRise = Math.min(B.TIDE_MAX - s.tide, n * B.TIDE_PER_SOUL);
    s.tide += tideRise;
    B.burst(s, 1010, B.deckY(s) - 40, '#ffd166', 34, 260);
    B.popup(s, 1010, B.deckY(s) - 150, '+' + B.formatNumber(value), '#ffd166', 44);
    if (tideRise > 0.5) {
      B.popup(s, 640, 168, 'TIDE RISES +' + Math.round(s.tide), '#bfe8ef', 30);
    }
    B.audio.bank();
    if (s.banked >= B.GOAL) B.endRun(s, true, 'Every soul home before dark.');
  }
  B.bankSouls = bankSouls;

  // Instruments the HUD reads: altitude, airspeed, heading.
  B.instruments = function (s) {
    var altFt = Math.max(0, Math.round((B.seaY(s) - s.planeY) * 2.4));
    var speedKt = Math.round(74 + s.aboard * 1.6 - s.vy * 0.045);
    var heading = Math.round(90 + s.pitch * 55);
    return { altFt: altFt, speedKt: speedKt, heading: ((heading % 360) + 360) % 360 };
  };

  B.update = function (s, dt) {
    if (s.paused || s.staged) return;
    s.t += dt;
    if (s.mode !== 'play') { B.stepFx(s, dt); return; }
    if (s.hitStop > 0) { s.hitStop -= dt; dt *= 0.12; }   // 90 ms hit-stop

    s.timeLeft -= dt;
    s.scroll += B.SCROLL * dt;
    s.invulnerable = Math.max(0, s.invulnerable - dt);
    s.shake = Math.max(0, s.shake - 60 * dt);
    s.squash = B.approach(s.squash, 0, 7, dt);
    s.wingSpring.step(dt);

    // --- flight: weight bends the climb and the sink ---
    var targetVy;
    if (B.input.climb) targetVy = -B.climbRate(s.aboard);
    else if (B.input.dive) targetVy = B.sinkRate(s.aboard) * 1.45;
    else targetVy = B.sinkRate(s.aboard) * 0.42;
    s.vy = B.approach(s.vy, targetVy, 3.4, dt);
    s.planeY += s.vy * dt;
    s.pitch = B.approach(s.pitch, B.clamp(s.vy / 620, -0.5, 0.55), 5, dt);
    var zoomTarget = B.reducedMotion ? 1.1 : 1 + Math.min(0.3, s.aboard * 0.025);
    s.zoom = B.approach(s.zoom, zoomTarget, 2.2, dt);

    if (s.planeY < B.CEILING_Y) { s.planeY = B.CEILING_Y; s.vy = Math.max(s.vy, 40); }
    if (s.planeY > B.seaY(s) - 26) {
      s.planeY = B.seaY(s) - 26;
      B.splash(s, B.PLANE_X, B.seaY(s));
      B.audio.splash();
      hurt(s, 'SEA STRIKE');
      s.vy = -260;
      if (s.mode !== 'play') return;
    }

    // --- spawns: first soul on the flight line teaches the loop ---
    s.spawnSoulIn -= dt;
    if (s.spawnSoulIn <= 0) {
      spawnSoul(s);
      s.spawnSoulIn = 1.15 + s.rng() * 1.1;
    }
    s.spawnHazardIn -= dt;
    if (s.spawnHazardIn <= 0) {
      spawnHazard(s);
      s.spawnHazardIn = Math.max(3.1, 5.7 - s.t * 0.02) + s.rng() * 1.6;
    }

    // --- parachutists drift toward the ladder ---
    var i, soul;
    for (i = s.souls.length - 1; i >= 0; i--) {
      soul = s.souls[i];
      soul.x -= B.SCROLL * dt;
      soul.y += 26 * dt;
      soul.sway += dt * 2.2;
      var ladderX = B.PLANE_X - 6;
      var ladderTop = s.planeY + 34;
      var ladderBottom = s.planeY + 34 + Math.max(1, s.aboard) * 17 + 60;
      if (Math.abs(soul.x - ladderX) < 46 && soul.y > ladderTop - 30 && soul.y < ladderBottom) {
        if (s.aboard < B.MAX_ABOARD) {
          s.aboard++;
          s.rescued++;
          s.wingSpring.kick(-4.5);          // weight lands, wings dip
          s.planeY += 7;                    // anticipation dip
          B.burst(s, ladderX, soul.y, '#ffd166', 14, 150);
          B.popup(s, ladderX + 90, soul.y - 46, 'x' + s.aboard + ' ABOARD', '#fff3dc', 28);
          B.audio.pickup(s.aboard);
          s.souls.splice(i, 1);
          continue;
        }
        if (!s.warnedFull) {
          s.warnedFull = true;
          B.popup(s, ladderX + 110, soul.y - 60, 'LADDER FULL — BANK THEM', '#ff9d8a', 30);
          B.audio.warn();
        }
      }
      if (soul.x < -70 || soul.y > B.seaY(s) - 8) s.souls.splice(i, 1);
    }

    // --- hazards ---
    for (i = s.hazards.length - 1; i >= 0; i--) {
      var hz = s.hazards[i];
      hz.x -= B.SCROLL * dt;
      hz.phase += dt * 2;
      var dx = hz.x - (B.PLANE_X + 30);
      var dy = hz.y - s.planeY;
      if (dx * dx + dy * dy < (hz.r + 34) * (hz.r + 34)) {
        hurt(s, hz.kind === 'mine' ? 'MINE BALLOON' : 'STORM CELL');
        s.hazards.splice(i, 1);
        if (s.mode !== 'play') return;
        continue;
      }
      if (hz.x < -140) s.hazards.splice(i, 1);
    }

    // --- banking: hold the glowing lane above the carrier deck ---
    var deck = B.deckY(s);
    var inLane = s.planeY > deck - 150 && s.planeY < deck - 34;
    if (inLane && s.aboard > 0) {
      s.banking = true;
      s.bankProgress += dt / B.BANK_SECONDS;
      if (s.bankProgress >= 1) bankSouls(s);
    } else {
      s.banking = false;
      s.bankProgress = Math.max(0, s.bankProgress - dt * 1.6);
    }

    B.stepFx(s, dt);

    if (s.timeLeft <= 0 && s.mode === 'play') {
      s.timeLeft = 0;
      if (s.banked >= B.GOAL) B.endRun(s, true, 'Every soul home before dark.');
      else B.endRun(s, false, 'Dusk wins. ' + (B.GOAL - s.banked) + ' still out there.');
    }
  };
})();
