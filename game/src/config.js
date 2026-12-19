// BALLAST tuning: the weight curve is the difficulty curve.
// Every soul aboard raises the sink rate and fades the climb, so greed
// is felt in the controls and drawn on the wings, not shown as a stat.
(function () {
  'use strict';
  var B = window.BALLAST = window.BALLAST || {};

  B.W = 1280;
  B.H = 720;
  B.GOAL = 30;              // souls to bank before dusk
  B.RUN_SECONDS = 120;      // one dusk
  B.MAX_ABOARD = 12;        // rope-ladder capacity
  B.HULL = 3;
  B.PLANE_X = 430;          // chase view: the aircraft holds this column
  B.CEILING_Y = 86;         // storm ceiling, px from the top
  B.SEA_BASE_Y = 612;       // waterline before the tide rises
  B.TIDE_PER_SOUL = 2.2;    // px the sea climbs per banked soul
  B.TIDE_MAX = 72;
  B.BANK_SECONDS = 1.15;    // hold the deck lane this long to bank
  B.SCROLL = 235;           // world speed toward the plane, px/s

  // Sink grows 255 -> 440 px/s and climb fades 427 -> 100 px/s as the
  // ladder fills from empty to twelve souls.
  B.sinkRate = function (aboard) {
    return 255 + (440 - 255) * (aboard / B.MAX_ABOARD);
  };
  B.climbRate = function (aboard) {
    return 427 - (427 - 100) * (aboard / B.MAX_ABOARD);
  };

  // Banking pays n * (50 + 25n): 3 = 375, 9 = 2,475, 12 = 4,200.
  // Quadratic greed, quadratic risk.
  B.bankValue = function (n) {
    return n <= 0 ? 0 : n * (50 + 25 * n);
  };
  // What one more soul adds to the bank you are already carrying.
  B.marginalValue = function (aboard) {
    return B.bankValue(aboard + 1) - B.bankValue(aboard);
  };

  B.PALETTE = {
    ink: '#22304a',
    cream: '#fff3dc',
    amber: '#ffb454',
    coral: '#ff7a59',
    teal: '#2e8f86',
    deepSea: '#1d5f73',
    hullRed: '#c8433c'
  };

  // Passenger coat colours, cycled down the ladder.
  B.COATS = ['#ff7a59', '#ffd166', '#7bd3a8', '#7ab5ff', '#e58ac2', '#f4ead8'];
})();
