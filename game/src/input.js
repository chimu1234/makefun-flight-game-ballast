// Input: hold to climb, dive key or low touch to dive.
// Keyboard, mouse and touch all feed the same two flags, and losing
// focus clears them so the plane never flies on a stuck key.
(function () {
  'use strict';
  var B = window.BALLAST;

  B.input = { climb: false, dive: false, anyPress: 0 };

  B.bindInput = function (canvas, hooks) {
    var keys = {};
    function refresh() {
      B.input.climb = !!(keys.ArrowUp || keys.KeyW || keys.Space || B.input.pointerClimb);
      B.input.dive = !!(keys.ArrowDown || keys.KeyS || B.input.pointerDive);
    }
    window.addEventListener('keydown', function (ev) {
      if (ev.code === 'Space' || ev.code.indexOf('Arrow') === 0) ev.preventDefault();
      if (ev.repeat) return;
      keys[ev.code] = true;
      B.input.anyPress++;
      B.audio.unlock();
      if (ev.code === 'KeyM') hooks.onMute();
      if (ev.code === 'KeyP' || ev.code === 'Escape') hooks.onPause();
      if (ev.code === 'Enter' || ev.code === 'Space') hooks.onConfirm();
      refresh();
    });
    window.addEventListener('keyup', function (ev) {
      keys[ev.code] = false;
      refresh();
    });
    function clearAll() {
      keys = {};
      B.input.pointerClimb = false;
      B.input.pointerDive = false;
      refresh();
    }
    window.addEventListener('blur', clearAll);

    function pointerZone(ev) {
      var rect = canvas.getBoundingClientRect();
      var y = (ev.clientY - rect.top) / rect.height;
      B.input.pointerClimb = y < 0.66;
      B.input.pointerDive = y >= 0.66;
      refresh();
    }
    canvas.addEventListener('pointerdown', function (ev) {
      canvas.setPointerCapture(ev.pointerId);
      B.input.anyPress++;
      B.audio.unlock();
      hooks.onConfirm();
      pointerZone(ev);
    });
    canvas.addEventListener('pointermove', function (ev) {
      if (B.input.pointerClimb || B.input.pointerDive) pointerZone(ev);
    });
    function pointerEnd() {
      B.input.pointerClimb = false;
      B.input.pointerDive = false;
      refresh();
    }
    canvas.addEventListener('pointerup', pointerEnd);
    canvas.addEventListener('pointercancel', pointerEnd);
  };
})();
