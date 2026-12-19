// Particles and floating labels: pickup bursts, splashes, bank
// celebrations, and the popups that name what just changed.
(function () {
  'use strict';
  var B = window.BALLAST;

  B.burst = function (s, x, y, colour, count, speed) {
    for (var i = 0; i < count; i++) {
      var angle = s.rng() * Math.PI * 2;
      var v = (0.3 + s.rng() * 0.7) * (speed || 160);
      s.particles.push({
        x: x, y: y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v - 60,
        life: 0, ttl: 0.55 + s.rng() * 0.5,
        size: 3 + s.rng() * 5,
        colour: colour
      });
    }
  };

  B.splash = function (s, x, y) {
    for (var i = 0; i < 22; i++) {
      s.particles.push({
        x: x + (s.rng() - 0.5) * 70, y: y,
        vx: (s.rng() - 0.5) * 130,
        vy: -(120 + s.rng() * 220),
        life: 0, ttl: 0.6 + s.rng() * 0.5,
        size: 3 + s.rng() * 6,
        colour: '#bfe8ef'
      });
    }
  };

  B.popup = function (s, x, y, text, colour, size) {
    s.popups.push({ x: x, y: y, text: text, colour: colour || '#fff3dc', size: size || 30, life: 0, ttl: 1.5 });
  };

  B.stepFx = function (s, dt) {
    var i, p;
    for (i = s.particles.length - 1; i >= 0; i--) {
      p = s.particles[i];
      p.life += dt;
      p.vy += 520 * dt;
      p.x += p.vx * dt - B.SCROLL * 0.35 * dt;
      p.y += p.vy * dt;
      if (p.life >= p.ttl) s.particles.splice(i, 1);
    }
    for (i = s.popups.length - 1; i >= 0; i--) {
      p = s.popups[i];
      p.life += dt;
      p.y -= 42 * dt;
      if (p.life >= p.ttl) s.popups.splice(i, 1);
    }
  };

  B.drawFx = function (ctx, s) {
    var i, p;
    for (i = 0; i < s.particles.length; i++) {
      p = s.particles[i];
      ctx.globalAlpha = Math.max(0, 1 - p.life / p.ttl);
      ctx.fillStyle = p.colour;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    for (i = 0; i < s.popups.length; i++) {
      p = s.popups[i];
      var scale = B.easeOutBack(Math.min(1, p.life / 0.28));
      ctx.globalAlpha = Math.min(1, (p.ttl - p.life) / 0.4);
      ctx.font = '800 ' + Math.round(p.size * scale) + 'px "Avenir Next", system-ui, sans-serif';
      ctx.lineWidth = 6;
      ctx.strokeStyle = 'rgba(24,34,54,0.85)';
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = p.colour;
      ctx.fillText(p.text, p.x, p.y);
    }
    ctx.globalAlpha = 1;
  };
})();
