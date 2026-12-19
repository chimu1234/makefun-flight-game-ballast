// Hand-written easing and springs (no library, no CDN).
// Motion law for BALLAST: anticipation before a bank, overshoot when
// weight lands or leaves, squash on delivery, stretch on damage.
(function () {
  'use strict';
  var B = window.BALLAST;

  B.clamp = function (v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); };
  B.lerp = function (a, b, t) { return a + (b - a) * t; };

  B.easeOutCubic = function (t) { return 1 - Math.pow(1 - t, 3); };
  B.easeInOut = function (t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  };
  // Popups and the menu title land with a small overshoot past 1.
  B.easeOutBack = function (t) {
    var c = 1.70158;
    var u = t - 1;
    return 1 + (c + 1) * u * u * u + c * u * u;
  };

  // Frame-rate independent approach: k is the fraction closed per second.
  B.approach = function (value, target, k, dt) {
    return value + (target - value) * (1 - Math.exp(-k * dt));
  };

  // A damped spring for the wing flex: pickup bends the wings down,
  // banking releases them up past neutral, damage recoils.
  B.makeSpring = function (stiffness, damping) {
    return {
      x: 0, v: 0,
      kick: function (impulse) { this.v += impulse; },
      step: function (dt) {
        var force = -stiffness * this.x - damping * this.v;
        this.v += force * dt;
        this.x += this.v * dt;
        return this.x;
      }
    };
  };

  B.formatNumber = function (n) {
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  };
})();
