// WebAudio feedback, synthesized live. Muted-safe: every call is a
// no-op until the first user gesture creates the context. M toggles.
(function () {
  'use strict';
  var B = window.BALLAST;
  var ctx = null;
  var muted = false;

  function ensureContext() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { ctx = null; }
    return ctx;
  }

  function tone(freq, seconds, type, gain, slideTo) {
    if (muted) return;
    var ac = ensureContext();
    if (!ac) return;
    var t = ac.currentTime;
    var osc = ac.createOscillator();
    var amp = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + seconds);
    amp.gain.setValueAtTime(gain || 0.08, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    osc.connect(amp).connect(ac.destination);
    osc.start(t);
    osc.stop(t + seconds + 0.02);
  }

  B.audio = {
    unlock: ensureContext,
    toggleMute: function () { muted = !muted; return muted; },
    isMuted: function () { return muted; },
    pickup: function (aboard) { tone(520 + aboard * 45, 0.14, 'triangle', 0.09, 780 + aboard * 45); },
    bank: function () {
      tone(523, 0.16, 'triangle', 0.1);
      setTimeout(function () { tone(659, 0.16, 'triangle', 0.1); }, 90);
      setTimeout(function () { tone(784, 0.3, 'triangle', 0.11); }, 180);
    },
    hurt: function () { tone(180, 0.28, 'sawtooth', 0.1, 70); },
    splash: function () { tone(300, 0.35, 'sine', 0.08, 90); },
    warn: function () { tone(880, 0.1, 'square', 0.04); },
    win: function () {
      [523, 659, 784, 1046].forEach(function (f, i) {
        setTimeout(function () { tone(f, 0.34, 'triangle', 0.1); }, i * 130);
      });
    },
    lose: function () { tone(392, 0.7, 'triangle', 0.09, 196); }
  };
})();
