// Menu and results screens. The menu stages the full ladder so the
// trade-off is visible before the first input; results count the
// score up and break the run down.
(function () {
  'use strict';
  var B = window.BALLAST;
  var FONT = '"Avenir Next", system-ui, sans-serif';

  function text(ctx, str, x, y, size, colour, weight) {
    ctx.font = (weight || 800) + ' ' + size + 'px ' + FONT;
    ctx.textAlign = 'center';
    ctx.lineWidth = Math.max(4, size / 7);
    ctx.strokeStyle = 'rgba(24,34,54,0.82)';
    ctx.strokeText(str, x, y);
    ctx.fillStyle = colour || '#fff3dc';
    ctx.fillText(str, x, y);
  }

  B.drawMenu = function (ctx, s) {
    var pop = B.easeOutBack(Math.min(1, s.t / 0.7));
    ctx.save();
    ctx.translate(640, 128);
    ctx.scale(pop, pop);
    text(ctx, 'BALLAST', 0, 0, 104, '#fff3dc');
    ctx.restore();
    text(ctx, 'Every soul you rescue bends your wings.', 640, 182, 34, '#ffd166');
    text(ctx, 'Bank them on the carrier before the weight drags you into the sea.', 640, 224, 27, '#fff3dc', 700);

    ctx.fillStyle = 'rgba(18,26,42,0.82)';
    ctx.beginPath(); ctx.roundRect(664, 286, 572, 252, 20); ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,0.5)';
    ctx.lineWidth = 2.5; ctx.stroke();
    var lines = [
      ['HOLD ↑ / SPACE', 'climb, weaker loaded'],
      ['↓ / LOW TOUCH', 'dive to the deck lane'],
      ['CATCH', 'souls on the rope ladder'],
      ['BANK', 'x9 = 2,475 · one more +525'],
      ['GOAL', '30 souls home in 120 s of dusk']
    ];
    for (var i = 0; i < lines.length; i++) {
      ctx.font = '800 23px ' + FONT;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffd166';
      ctx.fillText(lines[i][0], 696, 338 + i * 44);
      ctx.font = '600 23px ' + FONT;
      ctx.fillStyle = '#f4ead8';
      ctx.fillText(lines[i][1], 696 + 216, 338 + i * 44);
    }
    var pulse = 1 + Math.sin(s.t * 3.2) * 0.03;
    ctx.save();
    ctx.translate(640, 646);
    ctx.scale(pulse, pulse);
    text(ctx, 'PRESS SPACE OR TAP TO FLY', 0, 0, 36, '#ffd166');
    ctx.restore();
    if (s.best > 0) text(ctx, 'BEST ' + B.formatNumber(s.best), 640, 690, 22, '#cdbfa5', 700);
  };

  B.drawResults = function (ctx, s) {
    var won = s.mode === 'win';
    ctx.fillStyle = 'rgba(16,22,35,0.45)';
    ctx.fillRect(0, 0, B.W, B.H);
    var rise = B.easeOutCubic(Math.min(1, (s.t - s.endAt) / 0.55));
    var panelY = 88 + (1 - rise) * 60;
    ctx.fillStyle = 'rgba(18,26,42,0.92)';
    ctx.beginPath(); ctx.roundRect(340, panelY, 600, 528, 24); ctx.fill();
    ctx.strokeStyle = won ? '#ffd166' : 'rgba(255,157,138,0.7)';
    ctx.lineWidth = 3; ctx.stroke();

    text(ctx, won ? 'EVERY SOUL HOME' : 'DUSK WINS', 640, panelY + 84, 58, won ? '#ffd166' : '#ff9d8a');
    text(ctx, s.banked + ' / ' + B.GOAL + ' SOULS BANKED', 640, panelY + 140, 34, '#fff3dc');
    var countT = Math.min(1, (s.t - s.endAt) / 1.1);
    var shown = Math.round(s.score * B.easeOutCubic(countT));
    text(ctx, B.formatNumber(shown), 640, panelY + 222, 76, '#ffd166');
    text(ctx, 'SCORE', 640, panelY + 254, 18, '#cdbfa5');

    var rows = [
      ['RESCUED', String(s.rescued)],
      ['DELIVERIES', String(s.deliveries)],
      ['BIGGEST BANK', 'x' + s.biggestBank + ' = ' + B.formatNumber(B.bankValue(s.biggestBank))],
      ['STILL ABOARD', 'x' + s.aboard],
      ['TIDE AT DUSK', '+' + Math.round(s.tide)],
      ['BEST', B.formatNumber(s.best)]
    ];
    for (var i = 0; i < rows.length; i++) {
      var y = panelY + 296 + i * 33;
      ctx.font = '700 22px ' + FONT;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#cdbfa5';
      ctx.fillText(rows[i][0], 440, y);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#fff3dc';
      ctx.fillText(rows[i][1], 840, y);
    }
    if (s.t - s.endAt > 0.7) {
      text(ctx, 'SPACE OR TAP TO FLY AGAIN', 640, panelY + 500, 26, '#ffd166');
    }
  };
})();
