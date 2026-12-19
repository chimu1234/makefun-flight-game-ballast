// The aircraft and its load. Wing sag, the swinging passenger row and
// the rope ladder are the weight readout: you can see the trade-off
// bending the plane before any number tells you.
(function () {
  'use strict';
  var B = window.BALLAST;

  function passenger(ctx, x, y, coat, phase) {
    var swing = Math.sin(phase) * 4;
    ctx.fillStyle = '#f2c49b';
    ctx.beginPath(); ctx.arc(x + swing, y, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(34,48,74,0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = coat;
    ctx.beginPath();
    ctx.moveTo(x - 17 + swing, y + 30);
    ctx.quadraticCurveTo(x + swing, y + 4, x + 17 + swing, y + 30);
    ctx.closePath(); ctx.fill();
    ctx.stroke();
    // legs kicking over the sea
    ctx.strokeStyle = '#33415e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x - 5 + swing, y + 32);
    ctx.lineTo(x - 9 + swing + Math.sin(phase * 1.7) * 5, y + 50);
    ctx.moveTo(x + 6 + swing, y + 32);
    ctx.lineTo(x + 11 + swing - Math.sin(phase * 1.7) * 5, y + 50);
    ctx.stroke();
  }

  B.drawPlane = function (ctx, s) {
    var x = B.PLANE_X;
    var y = s.planeY;
    var load = s.aboard / B.MAX_ABOARD;
    var flex = s.wingSpring.x;
    // Wing tip sag: up to ~98 px at a full ladder, plus spring motion.
    var sag = load * 62 - flex * 14;
    var crouch = s.banking ? s.bankProgress * 10 : 0;

    ctx.save();
    ctx.translate(x, y + crouch);
    ctx.rotate(s.pitch * 0.55);
    ctx.scale(1 + s.squash * 0.5, 1 - s.squash * 0.5);
    if (s.invulnerable > 0 && Math.floor(s.t * 14) % 2 === 0) ctx.globalAlpha = 0.55;

    // far wing (behind fuselage), sagging with the load
    ctx.fillStyle = '#d96f4e';
    ctx.strokeStyle = 'rgba(34,48,74,0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-6, -16);
    ctx.quadraticCurveTo(58, -34 + sag * 0.55, 128, -18 + sag * 0.8);
    ctx.quadraticCurveTo(60, 2 + sag * 0.4, -2, 8);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // tail
    ctx.fillStyle = '#c8433c';
    ctx.beginPath();
    ctx.moveTo(-118, -6);
    ctx.lineTo(-158, -58);
    ctx.lineTo(-128, -62);
    ctx.lineTo(-96, -14);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-112, 4);
    ctx.lineTo(-150, 30);
    ctx.lineTo(-118, 34);
    ctx.lineTo(-92, 12);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // fuselage
    var body = ctx.createLinearGradient(0, -34, 0, 36);
    body.addColorStop(0, '#fff3dc');
    body.addColorStop(0.55, '#ffb454');
    body.addColorStop(1, '#e07b39');
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(-128, 2);
    ctx.quadraticCurveTo(-70, -30, 30, -30);
    ctx.quadraticCurveTo(118, -28, 148, -4);
    ctx.quadraticCurveTo(152, 14, 110, 26);
    ctx.quadraticCurveTo(20, 40, -70, 30);
    ctx.quadraticCurveTo(-124, 22, -128, 2);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // rescue stripe + roundel
    ctx.fillStyle = '#c8433c';
    ctx.fillRect(-84, 8, 150, 11);
    ctx.fillStyle = '#2e8f86';
    ctx.beginPath(); ctx.arc(-52, -8, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3dc';
    ctx.beginPath(); ctx.arc(-52, -8, 8, 0, Math.PI * 2); ctx.fill();

    // cockpit canopy with the pilot lit inside
    ctx.fillStyle = '#bfe8ef';
    ctx.beginPath();
    ctx.moveTo(18, -28);
    ctx.quadraticCurveTo(52, -58, 92, -34);
    ctx.quadraticCurveTo(104, -24, 96, -18);
    ctx.lineTo(26, -18);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f2c49b';
    ctx.beginPath(); ctx.arc(62, -32, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a4a2b';
    ctx.beginPath(); ctx.arc(62, -38, 11, Math.PI, 0); ctx.fill();
    // scarf streaming in the slipstream
    ctx.strokeStyle = '#c8433c';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(52, -26);
    ctx.quadraticCurveTo(18, -22 + Math.sin(s.t * 9) * 6, -16, -14 + Math.sin(s.t * 9 + 1) * 9);
    ctx.stroke();

    // near wing, the big sagging readout
    ctx.fillStyle = '#f4845f';
    ctx.strokeStyle = 'rgba(34,48,74,0.75)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-16, 12);
    ctx.quadraticCurveTo(52, 2 + sag * 0.5, 138, 16 + sag);
    ctx.quadraticCurveTo(140, 34 + sag, 118, 38 + sag);
    ctx.quadraticCurveTo(48, 38 + sag * 0.35, -10, 30);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c8433c';
    ctx.beginPath();
    ctx.ellipse(132, 26 + sag, 12, 9, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // propeller blur + spinner
    ctx.strokeStyle = 'rgba(255,243,220,0.55)';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.ellipse(156, 2, 10, 62, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#33415e';
    ctx.beginPath(); ctx.arc(150, 2, 12, 0, Math.PI * 2); ctx.fill();

    ctx.restore();

    // rope ladder + passenger row (world space, pendulum follow-through)
    if (s.aboard > 0 || s.mode === 'menu') {
      var count = s.mode === 'menu' ? 9 : s.aboard;
      var topY = y + 30;
      var sway = Math.sin(s.t * 1.6) * (8 + load * 14) - s.vy * 0.02;
      ctx.strokeStyle = 'rgba(58,42,28,0.9)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x - 16, topY);
      ctx.quadraticCurveTo(x - 16 + sway * 0.5, topY + count * 17, x - 16 + sway, topY + count * 27 + 22);
      ctx.moveTo(x + 16, topY);
      ctx.quadraticCurveTo(x + 16 + sway * 0.5, topY + count * 17, x + 16 + sway, topY + count * 27 + 22);
      ctx.stroke();
      ctx.lineWidth = 3;
      for (var r = 0; r <= count; r++) {
        var ry = topY + 14 + r * 27;
        var rx = sway * (r / Math.max(1, count));
        ctx.beginPath();
        ctx.moveTo(x - 16 + rx, ry);
        ctx.lineTo(x + 16 + rx, ry);
        ctx.stroke();
      }
      for (var i = 0; i < count; i++) {
        var py = topY + 20 + i * 27;
        var px = x + sway * ((i + 1) / Math.max(1, count));
        // while banking, souls are hauled up the ladder
        if (s.banking) py -= s.bankProgress * 26;
        passenger(ctx, px, py, B.COATS[i % B.COATS.length], s.t * 2.4 + i * 0.9);
      }
    }
  };
})();
