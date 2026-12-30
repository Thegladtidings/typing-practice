/* =========================================================
   Keycraft.Keyboard — ANSI US QWERTY map, opposite-hand
   Shift guide, anatomical reaching SVG hands, live
   home-to-target vector arrows & heatmap renderer
   ========================================================= */
(function (root) {
  'use strict';

  var FINGER_LABELS = {
    lp: 'Left Pinky',
    lr: 'Left Ring',
    lm: 'Left Middle',
    li: 'Left Index',
    lt: 'Left Thumb',
    rt: 'Right Thumb',
    ri: 'Right Index',
    rm: 'Right Middle',
    rr: 'Right Ring',
    rp: 'Right Pinky'
  };

  var FINGER_HOME_KEY = {
    lp: 'a',
    lr: 's',
    lm: 'd',
    li: 'f',
    lt: ' ',
    rt: ' ',
    ri: 'j',
    rm: 'k',
    rr: 'l',
    rp: ';'
  };

  // Every row sums neatly to ~15 keycap units via flex-grow weights
  var ROWS = [
    [
      { code: '`', label: '`', shift: '~', w: 1, finger: 'lp', hand: 'L' },
      { code: '1', label: '1', shift: '!', w: 1, finger: 'lp', hand: 'L' },
      { code: '2', label: '2', shift: '@', w: 1, finger: 'lr', hand: 'L' },
      { code: '3', label: '3', shift: '#', w: 1, finger: 'lm', hand: 'L' },
      { code: '4', label: '4', shift: '$', w: 1, finger: 'li', hand: 'L' },
      { code: '5', label: '5', shift: '%', w: 1, finger: 'li', hand: 'L' },
      { code: '6', label: '6', shift: '^', w: 1, finger: 'ri', hand: 'R' },
      { code: '7', label: '7', shift: '&', w: 1, finger: 'ri', hand: 'R' },
      { code: '8', label: '8', shift: '*', w: 1, finger: 'rm', hand: 'R' },
      { code: '9', label: '9', shift: '(', w: 1, finger: 'rr', hand: 'R' },
      { code: '0', label: '0', shift: ')', w: 1, finger: 'rp', hand: 'R' },
      { code: '-', label: '-', shift: '_', w: 1, finger: 'rp', hand: 'R' },
      { code: '=', label: '=', shift: '+', w: 1, finger: 'rp', hand: 'R' },
      { code: 'Backspace', label: '⌫', w: 2, finger: 'rp', hand: 'R', special: true }
    ],
    [
      { code: 'Tab', label: 'Tab', w: 1.5, finger: 'lp', hand: 'L', special: true },
      { code: 'q', label: 'Q', w: 1, finger: 'lp', hand: 'L' },
      { code: 'w', label: 'W', w: 1, finger: 'lr', hand: 'L' },
      { code: 'e', label: 'E', w: 1, finger: 'lm', hand: 'L' },
      { code: 'r', label: 'R', w: 1, finger: 'li', hand: 'L' },
      { code: 't', label: 'T', w: 1, finger: 'li', hand: 'L' },
      { code: 'y', label: 'Y', w: 1, finger: 'ri', hand: 'R' },
      { code: 'u', label: 'U', w: 1, finger: 'ri', hand: 'R' },
      { code: 'i', label: 'I', w: 1, finger: 'rm', hand: 'R' },
      { code: 'o', label: 'O', w: 1, finger: 'rr', hand: 'R' },
      { code: 'p', label: 'P', w: 1, finger: 'rp', hand: 'R' },
      { code: '[', label: '[', shift: '{', w: 1, finger: 'rp', hand: 'R' },
      { code: ']', label: ']', shift: '}', w: 1, finger: 'rp', hand: 'R' },
      { code: '\\', label: '\\', shift: '|', w: 1.5, finger: 'rp', hand: 'R' }
    ],
    [
      { code: 'CapsLock', label: 'Caps', w: 1.75, finger: 'lp', hand: 'L', special: true },
      { code: 'a', label: 'A', w: 1, finger: 'lp', hand: 'L', home: true },
      { code: 's', label: 'S', w: 1, finger: 'lr', hand: 'L', home: true },
      { code: 'd', label: 'D', w: 1, finger: 'lm', hand: 'L', home: true },
      { code: 'f', label: 'F', w: 1, finger: 'li', hand: 'L', home: true, bump: true },
      { code: 'g', label: 'G', w: 1, finger: 'li', hand: 'L' },
      { code: 'h', label: 'H', w: 1, finger: 'ri', hand: 'R' },
      { code: 'j', label: 'J', w: 1, finger: 'ri', hand: 'R', home: true, bump: true },
      { code: 'k', label: 'K', w: 1, finger: 'rm', hand: 'R', home: true },
      { code: 'l', label: 'L', w: 1, finger: 'rr', hand: 'R', home: true },
      { code: ';', label: ';', shift: ':', w: 1, finger: 'rp', hand: 'R', home: true },
      { code: "'", label: "'", shift: '"', w: 1, finger: 'rp', hand: 'R' },
      { code: 'Enter', label: 'Enter ↵', w: 2.25, finger: 'rp', hand: 'R', special: true }
    ],
    [
      { code: 'ShiftLeft', label: 'Shift', w: 2.25, finger: 'lp', hand: 'L', special: true },
      { code: 'z', label: 'Z', w: 1, finger: 'lp', hand: 'L' },
      { code: 'x', label: 'X', w: 1, finger: 'lr', hand: 'L' },
      { code: 'c', label: 'C', w: 1, finger: 'lm', hand: 'L' },
      { code: 'v', label: 'V', w: 1, finger: 'li', hand: 'L' },
      { code: 'b', label: 'B', w: 1, finger: 'li', hand: 'L' },
      { code: 'n', label: 'N', w: 1, finger: 'ri', hand: 'R' },
      { code: 'm', label: 'M', w: 1, finger: 'ri', hand: 'R' },
      { code: ',', label: ',', shift: '<', w: 1, finger: 'rm', hand: 'R' },
      { code: '.', label: '.', shift: '>', w: 1, finger: 'rr', hand: 'R' },
      { code: '/', label: '/', shift: '?', w: 1, finger: 'rp', hand: 'R' },
      { code: 'ShiftRight', label: 'Shift', w: 2.75, finger: 'rp', hand: 'R', special: true }
    ],
    [
      { code: 'ControlLeft', label: 'Ctrl', w: 1.5, finger: 'lp', hand: 'L', special: true },
      { code: 'AltLeft', label: 'Alt', w: 1.5, finger: 'lt', hand: 'L', special: true },
      { code: ' ', label: 'Space', w: 6.5, finger: 'lt', hand: 'B', special: true },
      { code: 'AltRight', label: 'Alt', w: 1.5, finger: 'rt', hand: 'R', special: true },
      { code: 'ControlRight', label: 'Ctrl', w: 1.5, finger: 'rp', hand: 'R', special: true }
    ]
  ];

  // Exact ergonomic reach vector from each finger's home key to each physical key
  // row: +2 number row, +1 top row, 0 home row, -1 bottom row
  // col: negative = left, positive = right (in keycap units)
  var KEY_MOTION = {
    // Left Pinky (home: A)
    'a': { row: 0, col: 0, arrow: '•', dir: 'home' },
    'q': { row: 1, col: -0.25, arrow: '↑', dir: 'up' },
    'z': { row: -1, col: 0.45, arrow: '↓', dir: 'down' },
    '1': { row: 2, col: -0.75, arrow: '⇑', dir: 'up-far' },
    '`': { row: 2, col: -1.35, arrow: '↖', dir: 'up-left' },
    'Tab': { row: 1, col: -1.0, arrow: '↖', dir: 'up-left' },
    // Left Ring (home: S)
    's': { row: 0, col: 0, arrow: '•', dir: 'home' },
    'w': { row: 1, col: -0.25, arrow: '↑', dir: 'up' },
    'x': { row: -1, col: 0.45, arrow: '↓', dir: 'down' },
    '2': { row: 2, col: -0.75, arrow: '⇑', dir: 'up-far' },
    // Left Middle (home: D)
    'd': { row: 0, col: 0, arrow: '•', dir: 'home' },
    'e': { row: 1, col: -0.25, arrow: '↑', dir: 'up' },
    'c': { row: -1, col: 0.45, arrow: '↓', dir: 'down' },
    '3': { row: 2, col: -0.75, arrow: '⇑', dir: 'up-far' },
    // Left Index (home: F)
    'f': { row: 0, col: 0, arrow: '•', dir: 'home' },
    'g': { row: 0, col: 1.0, arrow: '→', dir: 'right' },
    'r': { row: 1, col: -0.25, arrow: '↑', dir: 'up' },
    't': { row: 1, col: 0.75, arrow: '↗', dir: 'up-right' },
    'v': { row: -1, col: 0.45, arrow: '↓', dir: 'down' },
    'b': { row: -1, col: 1.35, arrow: '↘', dir: 'down-right' },
    '4': { row: 2, col: -0.75, arrow: '⇑', dir: 'up-far' },
    '5': { row: 2, col: 0.25, arrow: '↗', dir: 'up-right' },
    // Right Index (home: J)
    'j': { row: 0, col: 0, arrow: '•', dir: 'home' },
    'h': { row: 0, col: -1.0, arrow: '←', dir: 'left' },
    'u': { row: 1, col: -0.25, arrow: '↑', dir: 'up' },
    'y': { row: 1, col: -1.2, arrow: '↖', dir: 'up-left' },
    'm': { row: -1, col: 0.45, arrow: '↓', dir: 'down' },
    'n': { row: -1, col: -0.55, arrow: '↙', dir: 'down-left' },
    '7': { row: 2, col: -0.65, arrow: '⇑', dir: 'up-far' },
    '6': { row: 2, col: -1.45, arrow: '↖', dir: 'up-left' },
    // Right Middle (home: K)
    'k': { row: 0, col: 0, arrow: '•', dir: 'home' },
    'i': { row: 1, col: -0.25, arrow: '↑', dir: 'up' },
    ',': { row: -1, col: 0.45, arrow: '↓', dir: 'down' },
    '8': { row: 2, col: -0.65, arrow: '⇑', dir: 'up-far' },
    // Right Ring (home: L)
    'l': { row: 0, col: 0, arrow: '•', dir: 'home' },
    'o': { row: 1, col: -0.25, arrow: '↑', dir: 'up' },
    '.': { row: -1, col: 0.45, arrow: '↓', dir: 'down' },
    '9': { row: 2, col: -0.65, arrow: '⇑', dir: 'up-far' },
    // Right Pinky (home: ;)
    ';': { row: 0, col: 0, arrow: '•', dir: 'home' },
    "'": { row: 0, col: 1.0, arrow: '→', dir: 'right' },
    'Enter': { row: 0, col: 1.8, arrow: '→', dir: 'right' },
    'p': { row: 1, col: -0.25, arrow: '↑', dir: 'up' },
    '[': { row: 1, col: 0.75, arrow: '↗', dir: 'up-right' },
    ']': { row: 1, col: 1.5, arrow: '↗', dir: 'up-right' },
    '\\': { row: 1, col: 2.0, arrow: '↗', dir: 'up-right' },
    '/': { row: -1, col: 0.45, arrow: '↓', dir: 'down' },
    '0': { row: 2, col: -0.65, arrow: '⇑', dir: 'up-far' },
    '-': { row: 2, col: 0.35, arrow: '↗', dir: 'up-right' },
    '=': { row: 2, col: 1.15, arrow: '↗', dir: 'up-right' },
    'Backspace': { row: 2, col: 1.8, arrow: '↗', dir: 'up-right' },
    // Thumbs
    ' ': { row: 0, col: 0, arrow: '↓', dir: 'tap' }
  };

  var REACH_NOTES = {
    'f': 'Home anchor (raised bump) — rest Left Index here.',
    'j': 'Home anchor (raised bump) — rest Right Index here.',
    'd': 'Home key — rest Left Middle here.',
    'k': 'Home key — rest Right Middle here.',
    's': 'Home key — rest Left Ring here.',
    'l': 'Home key — rest Right Ring here.',
    'a': 'Home key — rest Left Pinky here.',
    ';': 'Home key — rest Right Pinky here.',
    'g': 'Slide Left Index right from F (same home row), then return.',
    'h': 'Slide Right Index left from J (same home row), then return.',
    'q': 'Reach Left Pinky straight up-left from A to Q, then return to A.',
    'w': 'Reach Left Ring up from S to W — keep other fingers lightly on A, D, F.',
    'e': 'Lift Left Middle straight up from D to E, then return to D.',
    'r': 'Lift Left Index straight up from F to R — keep your wrist neutral.',
    't': 'Reach Left Index diagonally up-right from F to T, then snap back to F.',
    'y': 'Reach Right Index diagonally up-left from J to Y, then snap back to J.',
    'u': 'Lift Right Index straight up from J to U, then return to J.',
    'i': 'Lift Right Middle straight up from K to I, then return to K.',
    'o': 'Lift Right Ring straight up from L to O, then return to L.',
    'p': 'Reach Right Pinky straight up from ; to P, then return to ;.',
    'z': 'Curl Left Pinky down from A to Z without rotating your wrist.',
    'x': 'Curl Left Ring down from S to X.',
    'c': 'Curl Left Middle down from D to C.',
    'v': 'Curl Left Index down from F to V.',
    'b': 'Stretch Left Index diagonally down-right from F to B.',
    'n': 'Stretch Right Index diagonally down-left from J to N.',
    'm': 'Curl Right Index down from J to M.',
    ',': 'Curl Right Middle down from K to comma (,).',
    '.': 'Curl Right Ring down from L to period (.).',
    '/': 'Curl Right Pinky down from ; to slash (/).',
    '1': 'Long reach: Left Pinky straight up past Q to 1.',
    '2': 'Long reach: Left Ring up past W to 2.',
    '3': 'Long reach: Left Middle up past E to 3.',
    '4': 'Long reach: Left Index up past R to 4.',
    '5': 'Diagonal reach: Left Index up-right past T to 5.',
    '6': 'Diagonal reach: Right Index up-left past Y to 6.',
    '7': 'Long reach: Right Index up past U to 7.',
    '8': 'Long reach: Right Middle up past I to 8.',
    '9': 'Long reach: Right Ring up past O to 9.',
    '0': 'Long reach: Right Pinky up past P to 0.',
    '-': 'Top-right reach: Right Pinky right of 0.',
    '=': 'Top-right stretch: Right Pinky two keys right of 0.',
    '[': 'Right Pinky up-right past P.',
    ']': 'Right Pinky up-right past [.',
    '\\': 'Far right stretch: Right Pinky past ].',
    "'": 'Home row right: Right Pinky one key right of ;.',
    '`': 'Top-left corner: Left Pinky above Tab.',
    ' ': 'Tap lightly with either resting thumb.',
    '\n': 'Home row right edge: tap Enter with Right Pinky and return to ;.',
    '\t': 'Upper-left edge: tap Tab with Left Pinky and return to A.'
  };

  // Lookup tables
  var CHAR_MAP = {};

  ROWS.forEach(function (row) {
    row.forEach(function (k) {
      if (k.code.length === 1) {
        CHAR_MAP[k.code] = {
          code: k.code,
          display: k.code === ' ' ? 'Space' : k.code.toUpperCase(),
          needsShift: false,
          shiftCode: null,
          finger: k.finger,
          hand: k.hand
        };
        if (/^[a-z]$/.test(k.code)) {
          var upper = k.code.toUpperCase();
          var oppShift = k.hand === 'L' ? 'ShiftRight' : 'ShiftLeft';
          CHAR_MAP[upper] = {
            code: k.code,
            display: upper,
            needsShift: true,
            shiftCode: oppShift,
            shiftFinger: oppShift === 'ShiftRight' ? 'rp' : 'lp',
            finger: k.finger,
            hand: k.hand
          };
        }
        if (k.shift) {
          var sShift = k.hand === 'L' ? 'ShiftRight' : 'ShiftLeft';
          CHAR_MAP[k.shift] = {
            code: k.code,
            display: k.shift,
            needsShift: true,
            shiftCode: sShift,
            shiftFinger: sShift === 'ShiftRight' ? 'rp' : 'lp',
            finger: k.finger,
            hand: k.hand
          };
        }
      }
    });
  });

  CHAR_MAP['\n'] = { code: 'Enter', display: 'Enter', needsShift: false, shiftCode: null, finger: 'rp', hand: 'R' };
  CHAR_MAP['\t'] = { code: 'Tab', display: 'Tab', needsShift: false, shiftCode: null, finger: 'lp', hand: 'L' };

  function resolveChar(ch) {
    if (CHAR_MAP[ch]) return CHAR_MAP[ch];
    if (ch && ch.length === 1) {
      var low = ch.toLowerCase();
      if (CHAR_MAP[low]) return CHAR_MAP[low];
    }
    return null;
  }

  function getKeyMotion(code) {
    return KEY_MOTION[code] || { row: 0, col: 0, arrow: '•', dir: 'home' };
  }

  function getKeyCoachInfo(ch) {
    var info = resolveChar(ch);
    if (!info) return null;
    var base = info.code;
    var fingerName = base === ' ' ? 'Either Thumb' : (FINGER_LABELS[info.finger] || '');
    var homeKey = FINGER_HOME_KEY[info.finger] || base;
    var motion = getKeyMotion(base);
    var shiftName = info.needsShift ? (info.shiftCode === 'ShiftRight' ? 'Right Shift (Right Pinky)' : 'Left Shift (Left Pinky)') : null;
    var reach = REACH_NOTES[base] || ('Press with ' + fingerName + '.');
    if (info.needsShift) {
      reach = 'Hold ' + shiftName + ', then press ' + base.toUpperCase() + ' with ' + fingerName + (base !== homeKey ? ' (from ' + homeKey.toUpperCase() + ')' : '') + '.';
    }
    return {
      char: ch,
      code: base,
      display: ch === '\n' ? 'Enter' : (ch === '\t' ? 'Tab' : (ch === ' ' ? 'Space' : ch)),
      finger: info.finger,
      fingerName: fingerName,
      homeKey: homeKey === ' ' ? 'Space' : homeKey.toUpperCase(),
      motion: motion,
      needsShift: info.needsShift,
      shiftCode: info.shiftCode,
      shiftLabel: info.needsShift ? (info.shiftCode === 'ShiftRight' ? 'R-Shift' : 'L-Shift') : null,
      hand: info.hand,
      note: reach
    };
  }

  function renderKeyboard(container, options) {
    if (!container) return;
    var opts = options || {};
    container.innerHTML = '';
    if (opts.showFingerColors !== false) {
      container.classList.add('show-fingers');
    } else {
      container.classList.remove('show-fingers');
    }

    var rowsHost = document.createElement('div');
    rowsHost.className = 'kb-rows-host';

    ROWS.forEach(function (row) {
      var rowEl = document.createElement('div');
      rowEl.className = 'kb-row';

      row.forEach(function (k) {
        var el = document.createElement('div');
        el.className = 'kb-key';
        if (k.special) el.classList.add('special');
        if (k.home) el.classList.add('home-key');
        if (k.bump) el.classList.add('home-anchor');
        el.style.flexGrow = String(k.w);
        el.setAttribute('data-code', k.code);
        el.setAttribute('data-finger', k.finger);

        if (k.shift) {
          var sub = document.createElement('span');
          sub.className = 'sub-label';
          sub.textContent = k.shift;
          el.appendChild(sub);
        }
        var main = document.createElement('span');
        main.className = 'main-label';
        main.textContent = k.label;
        el.appendChild(main);

        rowEl.appendChild(el);
      });

      rowsHost.appendChild(rowEl);
    });

    container.appendChild(rowsHost);

    // Transparent vector overlay for live home-key -> target-key reach arrows
    if (!opts.noOverlay) {
      var svgNS = 'http://www.w3.org/2000/svg';
      var svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('class', 'kb-vector-overlay');
      svg.setAttribute('aria-hidden', 'true');
      container.appendChild(svg);
    }
  }

  // Sculpted anatomical left & right SVG hands with home-row labels + reach animations
  function buildLeftHandSVG() {
    return [
      '<svg class="hand-svg hand-left" viewBox="0 0 162 152" role="presentation">',
      '  <g class="hand-base">',
      '    <path class="hand-palm" d="M22,82 C19,70 30,63 40,66 L108,64 C118,64 125,74 124,90 L118,125 C115,137 104,142 90,142 L48,142 C32,142 24,132 23,118 Z"/>',
      '    <line class="hand-home-rule" x1="12" y1="54" x2="118" y2="54" />',
      '    <text class="hand-side-label" x="72" y="130" text-anchor="middle">LEFT HAND</text>',
      '  </g>',
      // Left Pinky (A)
      '  <g class="finger-unit" data-finger-unit="lp">',
      '    <rect class="finger-ghost" x="18" y="34" width="18" height="44" rx="9"/>',
      '    <g class="finger-mover" data-mover="lp">',
      '      <rect class="finger-pad" data-pad="lp" x="18" y="34" width="18" height="44" rx="9"/>',
      '      <rect class="finger-nail" x="22" y="38" width="10" height="8" rx="4"/>',
      '      <text class="finger-home-lbl" x="27" y="64" text-anchor="middle">A</text>',
      '    </g>',
      '  </g>',
      // Left Ring (S)
      '  <g class="finger-unit" data-finger-unit="lr">',
      '    <rect class="finger-ghost" x="41" y="18" width="20" height="58" rx="10"/>',
      '    <g class="finger-mover" data-mover="lr">',
      '      <rect class="finger-pad" data-pad="lr" x="41" y="18" width="20" height="58" rx="10"/>',
      '      <rect class="finger-nail" x="45.5" y="22" width="11" height="9" rx="4.5"/>',
      '      <text class="finger-home-lbl" x="51" y="54" text-anchor="middle">S</text>',
      '    </g>',
      '  </g>',
      // Left Middle (D)
      '  <g class="finger-unit" data-finger-unit="lm">',
      '    <rect class="finger-ghost" x="66" y="10" width="21" height="64" rx="10.5"/>',
      '    <g class="finger-mover" data-mover="lm">',
      '      <rect class="finger-pad" data-pad="lm" x="66" y="10" width="21" height="64" rx="10.5"/>',
      '      <rect class="finger-nail" x="71" y="14" width="11" height="9.5" rx="4.5"/>',
      '      <text class="finger-home-lbl" x="76.5" y="50" text-anchor="middle">D</text>',
      '    </g>',
      '  </g>',
      // Left Index (F)
      '  <g class="finger-unit" data-finger-unit="li">',
      '    <rect class="finger-ghost" x="92" y="20" width="21" height="56" rx="10.5"/>',
      '    <g class="finger-mover" data-mover="li">',
      '      <rect class="finger-pad" data-pad="li" x="92" y="20" width="21" height="56" rx="10.5"/>',
      '      <rect class="finger-nail" x="97" y="24" width="11" height="9" rx="4.5"/>',
      '      <text class="finger-home-lbl" x="102.5" y="55" text-anchor="middle">F</text>',
      '    </g>',
      '  </g>',
      // Left Thumb (Space)
      '  <g class="finger-unit" data-finger-unit="lt">',
      '    <rect class="finger-ghost" x="112" y="79" width="40" height="19" rx="9.5" transform="rotate(-24 132 88)"/>',
      '    <g class="finger-mover" data-mover="lt">',
      '      <rect class="finger-pad" data-pad="lt" x="112" y="79" width="40" height="19" rx="9.5" transform="rotate(-24 132 88)"/>',
      '      <text class="finger-home-lbl" x="131" y="92" text-anchor="middle">SPC</text>',
      '    </g>',
      '  </g>',
      '  <text class="hand-reach-badge" data-reach-badge="L" x="72" y="149" text-anchor="middle"></text>',
      '</svg>'
    ].join('');
  }

  function buildRightHandSVG() {
    return [
      '<svg class="hand-svg hand-right" viewBox="0 0 162 152" role="presentation">',
      '  <g class="hand-base">',
      '    <path class="hand-palm" d="M38,90 C37,74 44,64 54,64 L122,66 C132,63 143,70 140,82 L139,118 C138,132 130,142 114,142 L72,142 C58,142 47,137 44,125 Z"/>',
      '    <line class="hand-home-rule" x1="44" y1="54" x2="150" y2="54" />',
      '    <text class="hand-side-label" x="90" y="130" text-anchor="middle">RIGHT HAND</text>',
      '  </g>',
      // Right Thumb (Space)
      '  <g class="finger-unit" data-finger-unit="rt">',
      '    <rect class="finger-ghost" x="10" y="79" width="40" height="19" rx="9.5" transform="rotate(24 30 88)"/>',
      '    <g class="finger-mover" data-mover="rt">',
      '      <rect class="finger-pad" data-pad="rt" x="10" y="79" width="40" height="19" rx="9.5" transform="rotate(24 30 88)"/>',
      '      <text class="finger-home-lbl" x="31" y="92" text-anchor="middle">SPC</text>',
      '    </g>',
      '  </g>',
      // Right Index (J)
      '  <g class="finger-unit" data-finger-unit="ri">',
      '    <rect class="finger-ghost" x="49" y="20" width="21" height="56" rx="10.5"/>',
      '    <g class="finger-mover" data-mover="ri">',
      '      <rect class="finger-pad" data-pad="ri" x="49" y="20" width="21" height="56" rx="10.5"/>',
      '      <rect class="finger-nail" x="54" y="24" width="11" height="9" rx="4.5"/>',
      '      <text class="finger-home-lbl" x="59.5" y="55" text-anchor="middle">J</text>',
      '    </g>',
      '  </g>',
      // Right Middle (K)
      '  <g class="finger-unit" data-finger-unit="rm">',
      '    <rect class="finger-ghost" x="75" y="10" width="21" height="64" rx="10.5"/>',
      '    <g class="finger-mover" data-mover="rm">',
      '      <rect class="finger-pad" data-pad="rm" x="75" y="10" width="21" height="64" rx="10.5"/>',
      '      <rect class="finger-nail" x="80" y="14" width="11" height="9.5" rx="4.5"/>',
      '      <text class="finger-home-lbl" x="85.5" y="50" text-anchor="middle">K</text>',
      '    </g>',
      '  </g>',
      // Right Ring (L)
      '  <g class="finger-unit" data-finger-unit="rr">',
      '    <rect class="finger-ghost" x="101" y="18" width="20" height="58" rx="10"/>',
      '    <g class="finger-mover" data-mover="rr">',
      '      <rect class="finger-pad" data-pad="rr" x="101" y="18" width="20" height="58" rx="10"/>',
      '      <rect class="finger-nail" x="105.5" y="22" width="11" height="9" rx="4.5"/>',
      '      <text class="finger-home-lbl" x="111" y="54" text-anchor="middle">L</text>',
      '    </g>',
      '  </g>',
      // Right Pinky (;)
      '  <g class="finger-unit" data-finger-unit="rp">',
      '    <rect class="finger-ghost" x="126" y="34" width="18" height="44" rx="9"/>',
      '    <g class="finger-mover" data-mover="rp">',
      '      <rect class="finger-pad" data-pad="rp" x="126" y="34" width="18" height="44" rx="9"/>',
      '      <rect class="finger-nail" x="130" y="38" width="10" height="8" rx="4"/>',
      '      <text class="finger-home-lbl" x="135" y="64" text-anchor="middle">;</text>',
      '    </g>',
      '  </g>',
      '  <text class="hand-reach-badge" data-reach-badge="R" x="90" y="149" text-anchor="middle"></text>',
      '</svg>'
    ].join('');
  }

  function renderHands(containerOrLeft, maybeRight) {
    if (maybeRight) {
      if (containerOrLeft) containerOrLeft.innerHTML = buildLeftHandSVG();
      maybeRight.innerHTML = buildRightHandSVG();
      return;
    }
    if (!containerOrLeft) return;
    containerOrLeft.innerHTML = buildLeftHandSVG() + buildRightHandSVG();
  }

  function normalizeHandsList(handsTarget) {
    if (!handsTarget) return [];
    if (Array.isArray(handsTarget)) return handsTarget.filter(Boolean);
    return [handsTarget];
  }

  function findKeyEl(container, code) {
    if (!container) return null;
    var keys = container.querySelectorAll('.kb-key');
    for (var i = 0; i < keys.length; i++) {
      if (keys[i].getAttribute('data-code') === code) return keys[i];
    }
    return null;
  }

  function drawVectorArrow(kbContainer, fromEl, toEl, fingerCode) {
    if (!kbContainer) return;
    var svg = kbContainer.querySelector('.kb-vector-overlay');
    if (!svg) return;
    svg.innerHTML = '';
    if (!fromEl || !toEl || fromEl === toEl) return;

    var w = kbContainer.clientWidth;
    var h = kbContainer.clientHeight;
    if (w <= 0 || h <= 0) return;

    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    svg.setAttribute('width', String(w));
    svg.setAttribute('height', String(h));

    var kbRect = kbContainer.getBoundingClientRect();
    var r1 = fromEl.getBoundingClientRect();
    var r2 = toEl.getBoundingClientRect();
    if (r1.width <= 0 || r2.width <= 0) return;

    var x1 = r1.left - kbRect.left + r1.width / 2;
    var y1 = r1.top - kbRect.top + r1.height / 2;
    var x2 = r2.left - kbRect.left + r2.width / 2;
    var y2 = r2.top - kbRect.top + r2.height / 2;

    var dx = x2 - x1;
    var dy = y2 - y1;
    var dist = Math.sqrt(dx * dx + dy * dy) || 1;
    // Trim start/end slightly so arrow meets cleanly outside text centers
    var trimStart = 12;
    var trimEnd = 15;
    var sx = x1 + (dx / dist) * trimStart;
    var sy = y1 + (dy / dist) * trimStart;
    var ex = x2 - (dx / dist) * trimEnd;
    var ey = y2 - (dy / dist) * trimEnd;

    // Subtle arc perpendicular to line for sleek visual lift
    var mx = (sx + ex) / 2;
    var my = (sy + ey) / 2;
    var perp = Math.abs(dy) > 10 ? 0 : -12;
    var cx = mx;
    var cy = my + perp;

    var color = 'var(--f-' + (fingerCode || 'li') + ')';
    var ns = 'http://www.w3.org/2000/svg';

    var defs = document.createElementNS(ns, 'defs');
    var marker = document.createElementNS(ns, 'marker');
    var mid = 'kbArrow_' + Math.random().toString(36).slice(2, 7);
    marker.setAttribute('id', mid);
    marker.setAttribute('markerWidth', '7');
    marker.setAttribute('markerHeight', '7');
    marker.setAttribute('refX', '5.5');
    marker.setAttribute('refY', '3.5');
    marker.setAttribute('orient', 'auto');
    var tip = document.createElementNS(ns, 'path');
    tip.setAttribute('d', 'M0,0.6 L6.2,3.5 L0,6.4 Z');
    tip.style.fill = color;
    marker.appendChild(tip);
    defs.appendChild(marker);
    svg.appendChild(defs);

    var path = document.createElementNS(ns, 'path');
    path.setAttribute('d', 'M' + sx.toFixed(1) + ',' + sy.toFixed(1) + ' Q' + cx.toFixed(1) + ',' + cy.toFixed(1) + ' ' + ex.toFixed(1) + ',' + ey.toFixed(1));
    path.setAttribute('class', 'kb-reach-line');
    path.style.stroke = color;
    path.setAttribute('marker-end', 'url(#' + mid + ')');
    svg.appendChild(path);

    var originDot = document.createElementNS(ns, 'circle');
    originDot.setAttribute('cx', sx.toFixed(1));
    originDot.setAttribute('cy', sy.toFixed(1));
    originDot.setAttribute('r', '3.6');
    originDot.style.fill = color;
    originDot.setAttribute('opacity', '0.92');
    svg.appendChild(originDot);
  }

  function clearHands(handEls) {
    handEls.forEach(function (rootEl) {
      var prevPads = rootEl.querySelectorAll('.active-finger, .active-shift');
      for (var i = 0; i < prevPads.length; i++) {
        prevPads[i].classList.remove('active-finger', 'active-shift');
        prevPads[i].style.fill = '';
        prevPads[i].style.stroke = '';
      }
      var movers = rootEl.querySelectorAll('.finger-mover');
      for (var j = 0; j < movers.length; j++) {
        movers[j].style.transform = '';
      }
      var units = rootEl.querySelectorAll('.finger-unit');
      for (var u = 0; u < units.length; u++) {
        units[u].classList.remove('unit-active', 'unit-shifting', 'unit-reaches');
      }
      var badges = rootEl.querySelectorAll('.hand-reach-badge');
      for (var b = 0; b < badges.length; b++) {
        badges[b].textContent = '';
        badges[b].style.fill = '';
      }
    });
  }

  function activateFingerOnHands(handEls, fingerCode, isShift, motion, labelText) {
    var tx = 0;
    var ty = 0;
    var reaches = false;
    if (!isShift && motion && (motion.row !== 0 || motion.col !== 0)) {
      tx = motion.col * 7.2;
      ty = -motion.row * 6.8;
      reaches = true;
    }

    handEls.forEach(function (rootEl) {
      var pad = rootEl.querySelector('[data-pad="' + fingerCode + '"]');
      var unit = rootEl.querySelector('[data-finger-unit="' + fingerCode + '"]');
      var mover = rootEl.querySelector('[data-mover="' + fingerCode + '"]');
      if (pad) {
        pad.classList.add(isShift ? 'active-shift' : 'active-finger');
        if (!isShift) {
          pad.style.fill = 'var(--f-' + fingerCode + ')';
          pad.style.stroke = 'var(--f-' + fingerCode + ')';
        }
      }
      if (unit) {
        unit.classList.add(isShift ? 'unit-shifting' : 'unit-active');
        if (reaches) unit.classList.add('unit-reaches');
      }
      if (mover && reaches) {
        mover.style.transform = 'translate(' + tx.toFixed(1) + 'px, ' + ty.toFixed(1) + 'px)';
      }
      if (labelText) {
        var side = fingerCode[0] === 'l' ? 'L' : 'R';
        var badge = rootEl.querySelector('[data-reach-badge="' + side + '"]');
        if (badge) {
          badge.textContent = labelText;
          badge.style.fill = isShift ? 'var(--accent)' : 'var(--f-' + fingerCode + ')';
        }
      }
    });
  }

  function highlightChar(kbContainer, handsTarget, ch) {
    var handEls = normalizeHandsList(handsTarget);
    if (kbContainer) {
      var prev = kbContainer.querySelectorAll('.target-next, .target-shift, .target-origin');
      for (var i = 0; i < prev.length; i++) {
        prev[i].classList.remove('target-next', 'target-shift', 'target-origin');
        prev[i].style.removeProperty('--origin-color');
      }
      var svg = kbContainer.querySelector('.kb-vector-overlay');
      if (svg) svg.innerHTML = '';
    }
    clearHands(handEls);

    var info = resolveChar(ch);
    if (!info) {
      return {
        label: 'Done',
        finger: null,
        colorVar: '--accent'
      };
    }

    var motion = getKeyMotion(info.code);
    var homeCode = FINGER_HOME_KEY[info.finger] || info.code;
    var keyEl = findKeyEl(kbContainer, info.code);
    var originEl = homeCode !== info.code && info.code !== ' ' ? findKeyEl(kbContainer, homeCode) : null;

    if (kbContainer) {
      if (originEl) {
        originEl.classList.add('target-origin');
        originEl.style.setProperty('--origin-color', 'var(--f-' + info.finger + ')');
      }
      if (keyEl) keyEl.classList.add('target-next');
      if (info.needsShift && info.shiftCode) {
        var shiftEl = findKeyEl(kbContainer, info.shiftCode);
        if (shiftEl) shiftEl.classList.add('target-shift');
      }
      if (originEl && keyEl) {
        drawVectorArrow(kbContainer, originEl, keyEl, info.finger);
      }
    }

    // Highlight active reaching finger(s) on anatomical SVG hands
    if (info.code === ' ') {
      activateFingerOnHands(handEls, 'lt', false, motion, 'SPACE');
      activateFingerOnHands(handEls, 'rt', false, motion, 'SPACE');
    } else {
      var badgeLabel = (motion.row !== 0 || motion.col !== 0)
        ? (homeCode.toUpperCase() + ' ' + motion.arrow + ' ' + info.display)
        : (info.display + ' (home)');
      activateFingerOnHands(handEls, info.finger, false, motion, badgeLabel);
    }

    if (info.needsShift && info.shiftFinger) {
      var sTxt = info.shiftCode === 'ShiftRight' ? 'HOLD R-SHIFT' : 'HOLD L-SHIFT';
      activateFingerOnHands(handEls, info.shiftFinger, true, null, sTxt);
    }

    var fingerName = info.code === ' ' ? 'Either Thumb' : (FINGER_LABELS[info.finger] || '');
    var cueText;
    var reachSuffix = '';
    if (info.code !== ' ' && homeCode !== info.code) {
      reachSuffix = ' (from ' + homeCode.toUpperCase() + ' ' + motion.arrow + ')';
    } else if (info.code !== ' ') {
      reachSuffix = ' (home)';
    }

    if (info.needsShift) {
      var shiftName = info.shiftCode === 'ShiftRight' ? 'Right Shift' : 'Left Shift';
      cueText = shiftName + ' + ' + fingerName + reachSuffix + ' \u2192 ' + info.display;
    } else {
      cueText = fingerName + reachSuffix + ' \u2192 ' + info.display;
    }

    return {
      label: cueText,
      finger: info.finger,
      colorVar: info.code === ' ' ? '--f-lt' : ('--f-' + info.finger)
    };
  }

  var flashTimers = {};

  function flashKey(kbContainer, keyChar, ok) {
    if (!kbContainer || !keyChar) return;
    var code = keyChar;
    if (keyChar === '\n') code = 'Enter';
    else if (keyChar === '\t') code = 'Tab';
    else if (keyChar.length === 1) {
      var info = resolveChar(keyChar);
      if (info) code = info.code;
    }

    var el = findKeyEl(kbContainer, code);
    if (!el) return;
    var cls = ok ? 'pressed-ok' : 'pressed-err';
    el.classList.remove('pressed-ok', 'pressed-err');
    el.classList.add(cls);

    if (flashTimers[code]) clearTimeout(flashTimers[code]);
    flashTimers[code] = setTimeout(function () {
      el.classList.remove('pressed-ok', 'pressed-err');
    }, 150);
  }

  function heatColor(ratio, isDark) {
    var r = Math.max(0, Math.min(1, ratio));
    var hue = 148 - r * 145;
    var sat = isDark ? 62 : 70;
    var light = isDark ? 34 : 78;
    var borderLight = isDark ? 48 : 54;
    return {
      bg: 'hsl(' + Math.round(hue) + ', ' + sat + '%, ' + light + '%)',
      border: 'hsl(' + Math.round(hue) + ', ' + sat + '%, ' + borderLight + '%)',
      text: isDark ? '#f4f7f5' : '#182026'
    };
  }

  function updateHeatmap(kbContainer, keyStats, mode, isDark) {
    if (!kbContainer) return;
    var statMap = keyStats || {};
    var viewMode = mode === 'speed' ? 'speed' : 'accuracy';

    var latencies = [];
    Object.keys(statMap).forEach(function (k) {
      if (k === 'Enter' || k === 'Tab' || k === 'Space' || k.length !== 1) return;
      var s = statMap[k];
      if (s.latencyCount >= 2) latencies.push(s.totalLatencyMs / s.latencyCount);
    });
    latencies.sort(function (a, b) { return a - b; });
    var fastMs = latencies.length ? latencies[Math.floor(latencies.length * 0.15)] : 160;
    var slowMs = latencies.length ? latencies[Math.floor(latencies.length * 0.9)] : 420;
    if (slowMs - fastMs < 60) slowMs = fastMs + 120;

    var keys = kbContainer.querySelectorAll('.kb-key');
    for (var i = 0; i < keys.length; i++) {
      var el = keys[i];
      var code = el.getAttribute('data-code');
      if (!code || code.length !== 1) {
        el.style.background = '';
        el.style.borderColor = '';
        el.style.color = '';
        el.title = '';
        continue;
      }

      var lookup = code === ' ' ? 'Space' : code.toLowerCase();
      var stat = statMap[lookup];
      if (!stat || (stat.hits + stat.misses) === 0) {
        el.style.background = '';
        el.style.borderColor = '';
        el.style.color = '';
        el.title = (code === ' ' ? 'Space' : code.toUpperCase()) + ': No data yet';
        continue;
      }

      var total = stat.hits + stat.misses;
      var acc = (stat.hits / total) * 100;
      var avgMs = stat.latencyCount > 0 ? Math.round(stat.totalLatencyMs / stat.latencyCount) : 0;

      var ratio;
      if (viewMode === 'speed') {
        ratio = avgMs > 0 ? (avgMs - fastMs) / (slowMs - fastMs) : 0.4;
      } else {
        ratio = (100 - acc) / 15;
      }

      var color = heatColor(ratio, isDark);
      el.style.background = color.bg;
      el.style.borderColor = color.border;
      el.style.color = color.text;
      el.title = (code === ' ' ? 'Space' : code.toUpperCase()) +
        ' — Acc: ' + acc.toFixed(1) + '% (' + stat.hits + '/' + total + ')' +
        (avgMs > 0 ? ' · Avg: ' + avgMs + 'ms' : '');
    }
  }

  root.Keycraft = root.Keycraft || {};
  root.Keycraft.Keyboard = {
    FINGER_LABELS: FINGER_LABELS,
    FINGER_HOME_KEY: FINGER_HOME_KEY,
    KEY_MOTION: KEY_MOTION,
    ROWS: ROWS,
    resolveChar: resolveChar,
    getKeyMotion: getKeyMotion,
    getKeyCoachInfo: getKeyCoachInfo,
    renderKeyboard: renderKeyboard,
    renderHands: renderHands,
    highlightChar: highlightChar,
    flashKey: flashKey,
    updateHeatmap: updateHeatmap
  };
})(window);
