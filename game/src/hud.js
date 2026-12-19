// HUD: goal and load pills up top, and a lit instrument panel with
// altitude, airspeed, heading and an artificial horizon, so the
// flight readouts are part of every frame, not a menu extra.
(function () {
  'use strict';
  var B = window.BALLAST;
  var FONT = '"Avenir Next", system-ui, sans-serif';

  function pill(ctx, x, y, w, h) {
    ctx.fillStyle = 'rgba(24,34,54,0.78)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,243,220,0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function label(ctx, text, x, y, size, colour, align) {
    ctx.font = '800 ' + size + 'px ' + FONT;
    ctx.textAlign = align || 'center';
    ctx.fillStyle = colour || '#fff3dc';
    ctx.fillText(text, x, y);
  }

  B.drawHud = function (ctx, s) {
    if (s.mode !== 'play') return;
    var inst = B.instruments(s);

    // goal pill: banked / goal
    pill(ctx, 24, 20, 218, 72);
    label(ctx, s.banked + ' / ' + B.GOAL, 133, 66, 44, '#fff3dc');
    label(ctx, 'SOULS HOME', 133, 86, 15, '#cdbfa5');

    // load pill: the decision number
    pill(ctx, 258, 20, 282, 72);
    label(ctx, 'x' + s.aboard + ' ABOARD', 399, 66, 38, s.aboard >= 9 ? '#ffb454' : '#fff3dc');
    label(ctx, s.aboard > 0 ? 'BANK ' + B.formatNumber(B.bankValue(s.aboard)) : 'LADDER EMPTY',
      399, 86, 16, '#ffd166');

    // clock + hull
    pill(ctx, 526, 20, 228, 72);
    var secs = Math.max(0, Math.ceil(s.timeLeft));
    var clock = Math.floor(secs / 60) + ':' + ('0' + (secs % 60)).slice(-2);
    label(ctx, clock, 600, 66, 42, s.timeLeft < 20 ? '#ff9d8a' : '#fff3dc');
    for (var i = 0; i < B.HULL; i++) {
      ctx.fillStyle = i < s.hull ? '#ff7a59' : 'rgba(255,243,220,0.22)';
      ctx.beginPath();
      var hx = 676 + i * 30, hy = 52;
      ctx.moveTo(hx, hy + 12);
      ctx.bezierCurveTo(hx - 16, hy - 6, hx - 6, hy - 20, hx, hy - 8);
      ctx.bezierCurveTo(hx + 6, hy - 20, hx + 16, hy - 6, hx, hy + 12);
      ctx.fill();
    }
    label(ctx, 'DUSK LEFT · HULL', 640, 86, 15, '#cdbfa5');

    // score pill
    pill(ctx, 1032, 20, 224, 72);
    label(ctx, B.formatNumber(s.score), 1144, 66, 42, '#ffd166');
    label(ctx, 'SCORE', 1144, 86, 15, '#cdbfa5');

    // --- instrument panel, bottom left ---
    var px = 24, py = 556, pw = 436, ph = 140;
    ctx.fillStyle = 'rgba(18,26,42,0.88)';
    ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 18); ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,0.55)';
    ctx.lineWidth = 2.5; ctx.stroke();

    // artificial horizon
    var cx = px + 64, cy = py + 70;
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, 48, 0, Math.PI * 2); ctx.clip();
    ctx.translate(cx, cy);
    ctx.rotate(-s.pitch * 0.8);
    ctx.fillStyle = '#7ab5ff'; ctx.fillRect(-70, -70, 140, 70);
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(-70, 0, 140, 70);
    ctx.fillStyle = '#fff3dc'; ctx.fillRect(-70, -2, 140, 4);
    ctx.restore();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, 48, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#fff3dc'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 30, cy); ctx.lineTo(cx - 10, cy);
    ctx.moveTo(cx + 10, cy); ctx.lineTo(cx + 30, cy);
    ctx.stroke();
    ctx.fillStyle = '#ffb454';
    ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();

    // ALT / SPD / HDG readouts, lit amber on dark glass
    var cols = [
      ['ALT', B.formatNumber(inst.altFt) + ' FT'],
      ['SPD', inst.speedKt + ' KT'],
      ['HDG', ('00' + inst.heading).slice(-3) + '°']
    ];
    for (var c = 0; c < 3; c++) {
      var gx = px + 172 + c * 88;
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath(); ctx.roundRect(gx - 38, py + 26, 76, 62, 10); ctx.fill();
      label(ctx, cols[c][0], gx, py + 48, 16, '#8fd8c9');
      label(ctx, cols[c][1], gx, py + 78, 21, '#ffb454');
    }
    label(ctx, 'SINK ' + Math.round(B.sinkRate(s.aboard)) + ' · CLIMB ' + Math.round(B.climbRate(s.aboard)),
      px + 260, py + 118, 17, '#cdbfa5');

    if (s.t < 10 && !s.staged) {
      label(ctx, 'HOLD ↑ / SPACE TO CLIMB · ↓ TO DIVE · M MUTE · P PAUSE',
        640, 706, 20, 'rgba(255,243,220,0.92)');
    }
    if (s.paused) {
      ctx.fillStyle = 'rgba(16,22,35,0.55)';
      ctx.fillRect(0, 0, B.W, B.H);
      label(ctx, 'PAUSED', 640, 350, 64, '#fff3dc');
      label(ctx, 'P to resume', 640, 396, 26, '#cdbfa5');
    }
  };
})();
