// World rendering: dusk sky, sinking sun, island terrain, sea with a
// rising tide line, and the carrier with its runway deck and target
// ring. Parallax layers sell the chase view over recognisable terrain.
(function () {
  'use strict';
  var B = window.BALLAST;

  function skyGradient(ctx, s) {
    var dusk = 1 - s.timeLeft / B.RUN_SECONDS;
    var g = ctx.createLinearGradient(0, 0, 0, B.H);
    g.addColorStop(0, dusk > 0.6 ? '#4a4a7d' : '#7d6ba8');
    g.addColorStop(0.45, '#e88ca0');
    g.addColorStop(0.75, '#f7b267');
    g.addColorStop(1, '#f4845f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, B.W, B.H);
    // The sun sinks with the clock.
    var sunY = 190 + dusk * 330;
    var glow = ctx.createRadialGradient(1010, sunY, 10, 1010, sunY, 190);
    glow.addColorStop(0, 'rgba(255,214,140,0.95)');
    glow.addColorStop(0.35, 'rgba(255,170,100,0.55)');
    glow.addColorStop(1, 'rgba(255,140,90,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(780, sunY - 200, 460, 400);
    ctx.fillStyle = '#ffe3a3';
    ctx.beginPath(); ctx.arc(1010, sunY, 52, 0, Math.PI * 2); ctx.fill();
  }

  function clouds(ctx, s) {
    ctx.fillStyle = 'rgba(255,240,220,0.75)';
    for (var i = 0; i < 9; i++) {
      var x = ((i * 340 - s.scroll * 0.22) % 1500 + 1500) % 1500 - 110;
      var y = 70 + (i % 4) * 62;
      ctx.beginPath();
      ctx.ellipse(x, y, 86, 24, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 52, y + 8, 62, 19, 0, 0, Math.PI * 2);
      ctx.ellipse(x - 58, y + 9, 56, 17, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Island silhouettes with a lighthouse: the recognisable terrain.
  function islands(ctx, s) {
    var sea = B.seaY(s);
    ctx.fillStyle = '#5d5a8c';
    for (var i = 0; i < 5; i++) {
      var x = ((i * 460 - s.scroll * 0.45) % 1900 + 1900) % 1900 - 320;
      var peak = 90 + (i % 3) * 46;
      ctx.beginPath();
      ctx.moveTo(x, sea);
      ctx.quadraticCurveTo(x + 130, sea - peak, x + 270, sea);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#3f4a6e';
    for (var j = 0; j < 4; j++) {
      var ix = ((j * 560 + 240 - s.scroll * 0.68) % 1900 + 1900) % 1900 - 320;
      ctx.beginPath();
      ctx.moveTo(ix, sea);
      ctx.quadraticCurveTo(ix + 90, sea - 58, ix + 210, sea);
      ctx.closePath(); ctx.fill();
      // lighthouse on every other island
      if (j % 2 === 0) {
        var lx = ix + 96, ly = sea - 54;
        ctx.fillStyle = '#f4ead8';
        ctx.fillRect(lx - 7, ly - 52, 14, 52);
        ctx.fillStyle = '#c8433c';
        ctx.fillRect(lx - 7, ly - 40, 14, 10);
        ctx.fillRect(lx - 7, ly - 20, 14, 10);
        ctx.fillStyle = 'rgba(255,227,163,0.85)';
        ctx.beginPath(); ctx.arc(lx, ly - 58, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#3f4a6e';
      }
    }
  }

  function sea(ctx, s) {
    var y = B.seaY(s);
    var g = ctx.createLinearGradient(0, y, 0, B.H);
    g.addColorStop(0, '#2a7d94');
    g.addColorStop(1, '#14455c');
    ctx.fillStyle = g;
    ctx.fillRect(0, y, B.W, B.H - y);
    ctx.strokeStyle = 'rgba(191,232,239,0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (var x = 0; x <= B.W; x += 16) {
      var wy = y + 4 + Math.sin((x + s.scroll * 1.4) * 0.035) * 3.5;
      if (x === 0) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(191,232,239,0.28)';
    for (var row = 0; row < 3; row++) {
      ctx.beginPath();
      for (var x2 = 0; x2 <= B.W; x2 += 22) {
        var wy2 = y + 26 + row * 30 + Math.sin((x2 + s.scroll * (1 + row * 0.3)) * 0.028 + row) * 4;
        if (x2 === 0) ctx.moveTo(x2, wy2); else ctx.lineTo(x2, wy2);
      }
      ctx.stroke();
    }
    if (s.tide > 1) {
      ctx.font = '800 24px "Avenir Next", system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(16,34,48,0.8)';
      var label = 'TIDE +' + Math.round(s.tide);
      ctx.strokeText(label, 492, y + 34);
      ctx.fillStyle = '#bfe8ef';
      ctx.fillText(label, 492, y + 34);
    }
  }

  // The carrier: hull, runway deck with stripes, island tower, flag,
  // and the glowing target ring where souls are banked.
  function carrier(ctx, s) {
    var deck = B.deckY(s);
    var sea = B.seaY(s);
    var x0 = 800, x1 = 1276;
    // banking lane band above the deck
    var laneTop = deck - 150, laneBottom = deck - 34;
    ctx.fillStyle = s.banking ? 'rgba(255,209,102,0.30)' : 'rgba(255,209,102,0.16)';
    ctx.fillRect(x0, laneTop, x1 - x0, laneBottom - laneTop);
    ctx.strokeStyle = 'rgba(255,209,102,0.85)';
    ctx.lineWidth = 3;
    ctx.setLineDash([16, 12]);
    ctx.strokeRect(x0, laneTop, x1 - x0, laneBottom - laneTop);
    ctx.setLineDash([]);
    // hull
    ctx.fillStyle = '#33415e';
    ctx.beginPath();
    ctx.moveTo(x0 + 26, deck);
    ctx.lineTo(x1 - 8, deck);
    ctx.lineTo(x1 - 44, sea + 26);
    ctx.lineTo(x0 + 78, sea + 26);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#22304a';
    ctx.fillRect(x0, deck - 14, x1 - x0, 16);
    // runway stripes
    ctx.fillStyle = '#f4ead8';
    for (var i = 0; i < 7; i++) ctx.fillRect(x0 + 34 + i * 62, deck - 9, 36, 6);
    // target ring on the deck
    var ringPulse = 1 + Math.sin(s.t * 4) * 0.05;
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(1010, deck - 16, 92 * ringPulse, 20 * ringPulse, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,122,89,0.9)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(1010, deck - 16, 58 * ringPulse, 13 * ringPulse, 0, 0, Math.PI * 2);
    ctx.stroke();
    // island tower + flag
    ctx.fillStyle = '#46587a';
    ctx.fillRect(1186, deck - 92, 52, 80);
    ctx.fillStyle = '#ffe3a3';
    for (var w = 0; w < 3; w++) ctx.fillRect(1194 + w * 15, deck - 80, 9, 12);
    ctx.strokeStyle = '#22304a';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(1212, deck - 92); ctx.lineTo(1212, deck - 140); ctx.stroke();
    ctx.fillStyle = '#ff7a59';
    ctx.beginPath();
    var wave = Math.sin(s.t * 6) * 5;
    ctx.moveTo(1212, deck - 140);
    ctx.quadraticCurveTo(1240, deck - 134 + wave, 1264, deck - 126 + wave);
    ctx.quadraticCurveTo(1240, deck - 120 + wave, 1212, deck - 116);
    ctx.closePath(); ctx.fill();
  }

  function hazards(ctx, s) {
    for (var i = 0; i < s.hazards.length; i++) {
      var hz = s.hazards[i];
      if (hz.kind === 'storm') {
        ctx.fillStyle = 'rgba(52,58,92,0.92)';
        for (var k = 0; k < 5; k++) {
          var ox = (k - 2) * 34;
          var oy = Math.sin(hz.phase + k) * 7 + (k % 2) * 12;
          ctx.beginPath();
          ctx.ellipse(hz.x + ox, hz.y + oy, 52, 34, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 5;
        ctx.beginPath();
        var bolt = hz.x + Math.sin(hz.phase * 3) * 18;
        ctx.moveTo(bolt, hz.y + 30);
        ctx.lineTo(bolt - 14, hz.y + 66);
        ctx.lineTo(bolt + 4, hz.y + 66);
        ctx.lineTo(bolt - 12, hz.y + 104);
        ctx.stroke();
      } else {
        // mine balloon: spiked sphere under a small balloon
        ctx.strokeStyle = 'rgba(34,48,74,0.8)';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(hz.x, hz.y - 58); ctx.lineTo(hz.x, hz.y - 24); ctx.stroke();
        ctx.fillStyle = '#c8433c';
        ctx.beginPath(); ctx.ellipse(hz.x, hz.y - 78, 30, 38, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#2b2b3a';
        ctx.beginPath(); ctx.arc(hz.x, hz.y, 27, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#2b2b3a';
        ctx.lineWidth = 6;
        for (var sp = 0; sp < 8; sp++) {
          var a = sp * Math.PI / 4 + hz.phase * 0.3;
          ctx.beginPath();
          ctx.moveTo(hz.x + Math.cos(a) * 24, hz.y + Math.sin(a) * 24);
          ctx.lineTo(hz.x + Math.cos(a) * 40, hz.y + Math.sin(a) * 40);
          ctx.stroke();
        }
        ctx.fillStyle = '#ffd166';
        ctx.beginPath(); ctx.arc(hz.x, hz.y, 7, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  function souls(ctx, s) {
    for (var i = 0; i < s.souls.length; i++) {
      var soul = s.souls[i];
      var x = soul.x + Math.sin(soul.sway) * 10;
      var y = soul.y;
      // parachute canopy
      ctx.fillStyle = i % 2 ? '#ff7a59' : '#ffd166';
      ctx.beginPath();
      ctx.arc(x, y - 34, 34, Math.PI, 0);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(34,48,74,0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 32, y - 34); ctx.lineTo(x - 6, y - 2);
      ctx.moveTo(x + 32, y - 34); ctx.lineTo(x + 6, y - 2);
      ctx.moveTo(x, y - 66); ctx.lineTo(x, y - 4);
      ctx.stroke();
      // the soul: head, coat, waving arm
      ctx.fillStyle = '#f2c49b';
      ctx.beginPath(); ctx.arc(x, y + 4, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = soul.coat;
      ctx.beginPath();
      ctx.moveTo(x - 16, y + 42);
      ctx.quadraticCurveTo(x, y + 6, x + 16, y + 42);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = soul.coat;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(x + 8, y + 16);
      ctx.lineTo(x + 24, y + 2 + Math.sin(s.t * 7 + i) * 6);
      ctx.stroke();
    }
  }

  B.drawWorld = function (ctx, s) {
    skyGradient(ctx, s);
    clouds(ctx, s);
    islands(ctx, s);
    sea(ctx, s);
    carrier(ctx, s);
    hazards(ctx, s);
    souls(ctx, s);
  };

  // The greed label: the nearest soul ahead names what one more adds.
  B.drawGreedLabel = function (ctx, s) {
    if (s.mode !== 'play' || s.aboard < 5 || s.aboard >= B.MAX_ABOARD) return;
    var best = null;
    for (var i = 0; i < s.souls.length; i++) {
      var soul = s.souls[i];
      if (soul.x > B.PLANE_X + 60 && (!best || soul.x < best.x)) best = soul;
    }
    if (!best) return;
    var text = 'ONE MORE +' + B.formatNumber(B.marginalValue(s.aboard));
    ctx.font = '800 34px "Avenir Next", system-ui, sans-serif';
    var w = ctx.measureText(text).width;
    var x = B.clamp(best.x, w / 2 + 16, B.W - w / 2 - 16);
    var y = Math.max(168, best.y - 104);
    ctx.textAlign = 'center';
    ctx.lineWidth = 7;
    ctx.strokeStyle = 'rgba(24,34,54,0.88)';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = '#ffd166';
    ctx.fillText(text, x, y);
  };

  // Carrier label drawn after the plane so the wing never crosses it.
  B.drawCarrierLabel = function (ctx, s) {
    if (s.mode !== 'play') return;
    var deck = B.deckY(s);
    ctx.textAlign = 'center';
    if (s.aboard > 0) {
      var text = s.banking
        ? 'BANKING ' + Math.round(s.bankProgress * 100) + '%'
        : 'BANK ' + B.formatNumber(B.bankValue(s.aboard));
      ctx.font = '800 42px "Avenir Next", system-ui, sans-serif';
      ctx.lineWidth = 8;
      ctx.strokeStyle = 'rgba(24,34,54,0.88)';
      ctx.strokeText(text, 1010, deck - 178);
      ctx.fillStyle = '#ffd166';
      ctx.fillText(text, 1010, deck - 178);
      if (s.banking) {
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.ellipse(1010, deck - 16, 128, 34, 0, -Math.PI / 2, -Math.PI / 2 + s.bankProgress * Math.PI * 2);
        ctx.stroke();
      }
    } else {
      ctx.font = '800 30px "Avenir Next", system-ui, sans-serif';
      ctx.lineWidth = 7;
      ctx.strokeStyle = 'rgba(24,34,54,0.85)';
      ctx.strokeText('CARRIER — BANK HERE', 1010, deck - 178);
      ctx.fillStyle = '#fff3dc';
      ctx.fillText('CARRIER — BANK HERE', 1010, deck - 178);
    }
  };
})();
