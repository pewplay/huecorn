/* Huecorn — an original PewPlay platformer. Guide a unicorn through seven
 * grey meadows, collecting rainbow crystals in order; each crystal wakes
 * the blocks and gadgets of its colour. All code, art and sound from code.
 * Zero-bar HUD: mode/level top-left, big scoreboard top-centre with the
 * crystal order as square tiles under it, red fullscreen + pause/sound
 * top-right (also in the menu), faint touch arrows + JUMP on touch only.
 * Copyright (c) 2026 PewPlay · MIT License (see LICENSE) */
(function () {
  'use strict';

  var T = 40, VIEW_W = 960, VIEW_H = 540, STEP = 1 / 120;
  var COLORS = {
    red:    { name: 'Red',    hex: '#ff6b5e', sym: '▲', cry: 'R', block: 'r', note: 523.25, wakes: 'red blocks turn solid' },
    orange: { name: 'Orange', hex: '#ff9f43', sym: '◆', cry: 'O', block: 'o', note: 587.33, wakes: 'orange platforms start moving' },
    yellow: { name: 'Yellow', hex: '#ffd166', sym: '★', cry: 'Y', block: 'y', note: 659.25, wakes: 'yellow floors blink in and out' },
    green:  { name: 'Green',  hex: '#3ddc84', sym: '●', cry: 'G', block: 'g', note: 698.46, wakes: 'green pads bounce you sky-high' },
    blue:   { name: 'Blue',   hex: '#4da3ff', sym: '■', cry: 'B', block: 'b', note: 783.99, wakes: 'blue portals link up' },
    indigo: { name: 'Indigo', hex: '#7b7ff2', sym: '☾', cry: 'I', block: 'i', note: 880.00, wakes: 'indigo blocks crumble underhoof' },
    violet: { name: 'Violet', hex: '#b388ff', sym: '✦', cry: 'V', block: 'v', note: 1046.5, wakes: 'the violet crystal is unstable — dash for the door!' }
  };
  var MODES = {
    gentle:  { label: 'Gentle',      mult: 1,   countdown: 16, coyote: 0.16 },
    classic: { label: 'Classic',     mult: 1,   countdown: 11, coyote: 0.10 },
    swift:   { label: 'Swift ×1.5',  mult: 1.5, countdown: 9,  coyote: 0.10 }
  };
  var LEVELS = [
    { name: "Red Meadow", order: ["red"], map: [
      "..............................................",
      "..............................................",
      "..............................................",
      "..............................................",
      "...........................................D..",
      ".........................................=====",
      "..............................................",
      "......................................rr......",
      ".......R......................................",
      "......===..........................rr.........",
      "...............................===............",
      "..S.........C...rrrrrrrrrrr.......^^^.........",
      "################...........###################",
      "################...^^^^^...###################"
    ] },
    { name: "Orange Steps", order: ["red", "orange"], map: [
      "....................................................",
      "....................................................",
      "....................................................",
      "....................................................",
      "....................................................",
      "....................................................",
      "....................................................",
      "....................................................",
      "......R....................O..........o.............",
      ".....===..................===....o........o.........",
      "..............................................===...",
      "..S...........rrrrrr....C........................D..",
      "##############......###########.............########",
      "##############.^^^^.###########^^^^^^^^^^^^^########"
    ] },
    { name: "Yellow Hollow", order: ["red", "orange", "yellow"], map: [
      "........................................................",
      "........................................................",
      "........................................................",
      "........................................................",
      "........................................................",
      "........................................................",
      "........................................................",
      "........................................................",
      "......R...............O............o...Y................",
      ".....===.............===.......o......===...............",
      ".........................................yyyyy..===.....",
      "..S..........rrrrr........C.........................D...",
      "#############.....###########.................##########",
      "#############^^^^^###########^^^^^^^^^^^^^^^^^##########"
    ] },
    { name: "Green Launch", order: ["red", "orange", "yellow", "green"], map: [
      "......................................................",
      "......................................................",
      "......................................................",
      "...................................................D..",
      "................................................======",
      "......................................................",
      "......................................................",
      "..............................................G.......",
      "......R..............O...............Y.......===......",
      ".....===............===......o......===...............",
      "................................o.......yyyy..........",
      "..S..........rrrr........C..............^^^^.....gC...",
      "#############....###########......###########...######",
      "#############^^^^###########......###########...######"
    ] },
    { name: "Blue Crossing", order: ["red", "orange", "yellow", "green", "blue"], map: [
      ".....................................................#....",
      ".....................................................#....",
      ".....................................................#....",
      "................................................B....#....",
      "..............................................=====..#....",
      ".....................................................#....",
      ".....................................................#....",
      "............................................G........#....",
      "......R.............O.............Y........===.......#....",
      ".....===...........===......o....===.................#....",
      ".....................................yyyy............#....",
      "..S..........rrr........C............^^^^......g.C.1.#.2D.",
      "#############...###########....###########################",
      "#############^^^###########....###########################"
    ] },
    { name: "Indigo Deep", order: ["red", "orange", "yellow", "green", "blue", "indigo"], map: [
      "............................................................",
      "............................................................",
      "............................................................",
      "............................................B...............",
      "..........................................=====.............",
      "............................................................",
      "..........................................................D.",
      "........................................G...............====",
      ".....R............O.............Y......===........I.........",
      "....===..........===......o....===...............===........",
      "...................................yyy.............iiiiiiii.",
      "..S.........rrr.......C............^^^.....g.1..2C..........",
      "############...##########....######################.........",
      "############^^^##########....######################^^^^^^^^^"
    ] },
    { name: "Violet Dawn", order: ["red", "orange", "yellow", "green", "blue", "indigo", "violet"], map: [
      "..............................................................",
      "..............................................................",
      "..............................................................",
      "...........................................B..................",
      ".........................................=====................",
      "..............................................................",
      "............................................................V.",
      ".......................................G.................=====",
      ".....R............O............Y......===...........I.........",
      "....===..........===.....o....===..................===........",
      "..................................yyy.................iiiii...",
      "..S.........rrr......C............^^^.....g.D.1...2...........",
      "############...#########....#########.################........",
      "############^^^#########....#########.################^^^^^^^^"
    ] }
  ];


  /* ---------- endless rainbow: generated meadows, same safe geometry ---------- */
  var RAINBOW = ['red', 'orange', 'yellow', 'green', 'blue', 'indigo', 'violet'];
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function endlessDef(n, seed) {
    var rng = mulberry32((seed ^ Math.imul(n, 2654435761)) >>> 0);
    var ri = function (a, b) { return a + Math.floor(rng() * (b - a + 1)); };
    var k = Math.min(7, 1 + Math.ceil(n / 2));           // 2 colours, +1 every 2 meadows, 7 from meadow 11
    var diff = Math.min(1, (n - 1) / 14);                // wider gaps as meadows go by
    var rows = [];
    for (var y = 0; y < 14; y++) rows.push([]);
    function set(x, yy, ch) { while (rows[yy].length <= x) rows[yy].push('.'); rows[yy][x] = ch; }
    function ground(x0, x1) { for (var x = x0; x <= x1; x++) { set(x, 12, '#'); set(x, 13, '#'); } }
    function perch(x, yy) { set(x, yy, '='); set(x + 1, yy, '='); set(x + 2, yy, '='); }
    function spikes(x0, x1, yy) { for (var x = x0; x <= x1; x++) set(x, yy, '^'); }
    var x = 0, i, g, land, far;
    // spawn + red crystal
    ground(0, 11); set(2, 11, 'S'); perch(5, 9); set(6, 8, 'R'); x = 12;
    // red bridge over a spike pit
    g = ri(3, 3 + Math.round(3 * diff));
    for (i = 0; i < g; i++) set(x + i, 11, 'r');
    spikes(x, x + g - 1, 13);
    ground(x + g, x + g + 5); set(x + g + 2, 11, 'C'); x = x + g + 6;
    // orange moving platforms over a longer pit
    ground(x, x + 5); perch(x + 1, 9); set(x + 2, 8, 'O'); x += 6;
    var np = ri(2, 2 + Math.round(2 * diff));
    for (i = 0; i < np; i++) set(x + 2 + i * 4, i % 2 ? 8 : 9, 'o');
    spikes(x, x + 4 * np + 1, 13);
    land = x + 4 * np + 2;
    perch(land, 10); ground(land, land + 7); set(land + 4, 11, 'C'); x = land + 8;
    if (k === 2) { ground(x, x + 5); set(x + 3, 11, 'D'); x += 7; }
    if (k >= 3) {  // yellow blinking floor over spikes
      ground(x, x + 7); perch(x + 1, 9); set(x + 2, 8, 'Y');
      var yw = ri(3, 3 + Math.round(2 * diff));
      for (i = 0; i < yw; i++) { set(x + 5 + i, 10, 'y'); set(x + 5 + i, 11, '^'); }
      ground(x + 5, x + 5 + yw + 5); set(x + 6 + yw, 11, 'C'); x = x + 5 + yw + 6;
      if (k === 3) { ground(x, x + 5); set(x + 3, 11, 'D'); x += 7; }
    }
    if (k >= 4) {  // green bounce pad (blue perch above it when blue follows)
      ground(x, x + 9); perch(x + 1, 8); set(x + 2, 7, 'G');
      set(x + 6, 11, 'g'); set(x + 8, 11, 'C');
      if (k === 4) {
        for (i = 0; i < 6; i++) set(x + 4 + i, 4, '=');
        set(x + 7, 3, 'D'); x += 11;
      } else {
        for (i = 0; i < 5; i++) set(x + 4 + i, 4, '=');
        set(x + 6, 3, 'B'); x += 10;
        // blue portals across a pit too wide to jump
        ground(x, x + 5); set(x + 2, 11, '1');
        spikes(x + 6, x + 15, 13);
        far = x + 16; ground(far, far + 7); set(far + 1, 11, '2'); set(far + 3, 11, 'C');
        if (k === 5) { set(far + 5, 11, 'D'); x = far + 8; } else x = far + 8;
      }
    }
    if (k >= 6) {  // indigo crumbling bridge
      ground(x, x + 4); perch(x + 1, 9); set(x + 2, 8, 'I');
      var iw = ri(5, 5 + Math.round(3 * diff));
      for (i = 0; i < iw; i++) set(x + 5 + i, 10, 'i');
      spikes(x + 5, x + 4 + iw, 13);
      far = x + 5 + iw; ground(far, far + 10);
      if (k === 6) {
        for (i = 0; i < 4; i++) set(far + 2 + i, 7, '=');
        set(far + 4, 6, 'D'); x = far + 11;
      } else {  // violet crystal on a perch, door on the ground below
        for (i = 0; i < 5; i++) set(far + 1 + i, 7, '=');
        set(far + 3, 6, 'V'); set(far + 7, 11, 'D'); x = far + 11;
      }
    }
    var W = x;
    var map = rows.map(function (r) {
      while (r.length < W) r.push('.');
      return r.slice(0, W).join('');
    });
    return { name: 'Endless Meadow ' + n, order: RAINBOW.slice(0, k), map: map,
             endless: n, countdownBonus: -Math.min(5, Math.max(0, Math.floor((n - 11) / 2))) };
  }

  var $ = function (id) { return document.getElementById(id); };
  var canvas = $('game'), ctx = canvas.getContext('2d');
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function store(k, v) { try { if (v === undefined) return localStorage.getItem('huecorn:' + k); localStorage.setItem('huecorn:' + k, v); } catch (e) { return null; } }

  var mode = MODES[store('mode')] ? store('mode') : 'classic';
  var soundOn = store('sound') !== 'off';
  var unlocked = Math.max(1, Math.min(LEVELS.length, parseInt(store('unlocked') || '1', 10) || 1));
  var screen = 'start';           // start | play | pause | panel
  var run = null, lv = null, particles = [], bannerTimer = 0, hintAt = 0;
  var keys = { left: false, right: false, jump: false };
  var jumpBuffer = 0, lastTickSec = -1;

  /* ---------- audio (all synthesized) ---------- */
  var AC = null;
  function tone(freq, dur, type, vol, when, slide) {
    if (!soundOn) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended') AC.resume();
      var t = AC.currentTime + (when || 0);
      var o = AC.createOscillator(), g = AC.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
      g.gain.setValueAtTime(vol || 0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur + 0.02);
    } catch (e) { /* no audio */ }
  }
  var sfx = {
    jump: function () { tone(420, 0.16, 'sine', 0.10, 0, 760); },
    double: function () { tone(620, 0.16, 'sine', 0.10, 0, 1020); },
    wall: function () { tone(520, 0.13, 'triangle', 0.10, 0, 880); },
    bounce: function () { tone(300, 0.24, 'sine', 0.14, 0, 980); },
    portal: function () { tone(900, 0.28, 'sine', 0.10, 0, 300); tone(450, 0.28, 'sine', 0.07, 0.05, 1200); },
    crystal: function (note) { tone(note, 0.22, 'triangle', 0.14); tone(note * 1.25, 0.22, 'triangle', 0.12, 0.07); tone(note * 1.5, 0.34, 'triangle', 0.12, 0.14); },
    checkpoint: function () { tone(784, 0.18, 'sine', 0.10); tone(1175, 0.26, 'sine', 0.09, 0.09); },
    die: function () { tone(340, 0.34, 'sawtooth', 0.07, 0, 90); },
    denied: function () { tone(196, 0.14, 'square', 0.05); },
    tick: function () { tone(1180, 0.07, 'square', 0.06); },
    clear: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.26, 'triangle', 0.12, i * 0.1); }); },
    win: function () { [523, 587, 659, 698, 784, 880, 1047, 1319].forEach(function (f, i) { tone(f, 0.32, 'triangle', 0.12, i * 0.11); }); }
  };

  /* ---------- level setup ---------- */
  function parseLevel(idx, defOverride) {
    var def = defOverride || LEVELS[idx], map = def.map, H = map.length, W = map[0].length;
    var L = {
      idx: idx, def: def, map: map, W: W, H: H,
      crystals: [], active: {}, next: 0, checkpoints: [], pads: [], portals: [],
      platforms: [], crumbles: {}, door: null, spawn: { x: 80, y: 400 },
      time: 0, countdown: null, camX: 0, portalCd: 0, deathsAtStart: run ? run.deaths : 0
    };
    def.order.forEach(function (c) { L.active[c] = false; });
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var ch = map[y][x], px = x * T, py = y * T;
      if (ch === 'S') L.spawn = { x: px + 6, y: py + 4 };
      else if (ch === 'D') L.door = { x: px, y: py };
      else if (ch === 'C') L.checkpoints.push({ x: px, y: py, lit: false });
      else if (ch === 'g') L.pads.push({ x: px, y: py });
      else if (ch === '1' || ch === '2') L.portals.push({ x: px, y: py, id: ch });
      else if (ch === 'o') L.platforms.push({ baseX: px, x: px, y: py + 8, w: T, h: 14, dx: 0 });
      else if (ch === 'i') L.crumbles[x + ',' + y] = { state: 'solid', t: 0 };
      else {
        for (var c in COLORS) if (COLORS[c].cry === ch) L.crystals.push({ color: c, x: px, y: py, taken: false });
      }
    }
    L.crystals.sort(function (a, b) { return def.order.indexOf(a.color) - def.order.indexOf(b.color); });
    L.respawn = { x: L.spawn.x, y: L.spawn.y };
    L.player = freshPlayer(L.spawn);
    L.camX = clamp(L.player.x - VIEW_W / 2, 0, Math.max(0, W * T - VIEW_W));
    return L;
  }
  function freshPlayer(at) {
    return { x: at.x, y: at.y, w: 28, h: 36, vx: 0, vy: 0, face: 1, grounded: false,
             coyote: 0, jumps: 0, wall: 0, wallDir: 0, onPlatform: null, invuln: 0, runPhase: 0, dead: 0 };
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function tileAt(tx, ty) {
    if (tx < 0 || tx >= lv.W) return '#';
    if (ty < 0 || ty >= lv.H) return '.';
    return lv.map[ty][tx];
  }
  function yellowSolid() { var ph = lv.time % 3.4; return ph < 2.2; }
  function yellowWarn() { var ph = lv.time % 3.4; return ph >= 1.8 && ph < 2.2; }
  function solidAt(tx, ty) {
    var ch = tileAt(tx, ty);
    if (ch === '#' || ch === '=') return true;
    if (ch === 'r') return !!lv.active.red;
    if (ch === 'y') return !!lv.active.yellow && yellowSolid();
    if (ch === 'i') { var c = lv.crumbles[tx + ',' + ty]; return !!lv.active.indigo && c && c.state !== 'gone'; }
    return false;
  }
  function overlap(a, bx, by, bw, bh) {
    return a.x < bx + bw && a.x + a.w > bx && a.y < by + bh && a.y + a.h > by;
  }

  /* ---------- run / screens ---------- */
  function startRun(fromLevel) {
    run = { mode: mode, level: fromLevel, score: 0, deaths: 0, time: 0, endless: false, meadow: 0, seed: 0 };
    loadLevel(fromLevel);
    show('play');
    banner('Level ' + (fromLevel + 1) + ' · ' + lv.def.name);
    announce('Level ' + (fromLevel + 1) + ', ' + lv.def.name + '. Collect the ' +
      COLORS[lv.def.order[0]].name + ' crystal first.');
  }
  function startEndless(seed) {
    run = { mode: mode, level: 0, score: 0, deaths: 0, time: 0, endless: true,
            meadow: 1, seed: seed || Math.floor(Math.random() * 1e9) };
    loadEndless(1);
    show('play');
    banner('Endless rainbow ∞ · Meadow 1');
    announce('Endless rainbow, meadow 1. Collect the ' +
      COLORS[lv.def.order[0]].name + ' crystal first. Meadows never end: ' +
      'more colours and wider gaps as you go.');
  }
  function loadLevel(idx) {
    run.level = idx;
    lv = parseLevel(idx);
    particles = []; lastTickSec = -1;
    updateHud(); buildChips();
  }
  function loadEndless(n) {
    run.meadow = n;
    lv = parseLevel(0, endlessDef(n, run.seed));
    particles = []; lastTickSec = -1;
    updateHud(); buildChips();
  }
  function show(s) {
    screen = s;
    $('start').classList.toggle('hidden', s !== 'start');
    $('play').classList.toggle('hidden', s === 'start');
    $('overlay').classList.toggle('hidden', !(s === 'pause' || s === 'panel'));
    if (s === 'start') refreshStart();
  }
  function refreshStart() {
    document.querySelectorAll('.pp-seg [data-mode]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.mode === mode ? 'true' : 'false');
      b.classList.toggle('sel', b.dataset.mode === mode);
    });
    var cont = $('btn-continue');
    if (unlocked > 1) {
      cont.classList.remove('hidden');
      cont.textContent = 'Continue at level ' + unlocked + ' · ' + LEVELS[unlocked - 1].name;
    } else cont.classList.add('hidden');
    var best = bestFor(mode), rec = $('record');
    var eb = bestEndless();
    rec.textContent = (best
      ? 'Best ' + MODES[mode].label + ' run: ' + best.score + ' points · ' + fmtTime(best.time) + ' · ' + best.deaths + ' deaths'
      : 'No completed ' + MODES[mode].label + ' run yet — the rainbow is waiting.') +
      (eb ? ' · Endless best: ' + eb.score + ' points, ' + eb.meadows + (eb.meadows === 1 ? ' meadow' : ' meadows') : '');
    $('btn-endless').textContent = 'Endless rainbow ∞' + (eb ? ' · best ' + eb.score : '');
    $('btn-sound').setAttribute('aria-pressed', soundOn ? 'true' : 'false');
    $('btn-sound').setAttribute('aria-label', soundOn ? 'Sound on' : 'Sound off');
  }
  function bestEndless() {
    try { var b = JSON.parse(store('endlessBest') || 'null'); return b && b.score ? b : null; } catch (e) { return null; }
  }
  function bestFor(m) {
    try { var b = JSON.parse(store('best-' + m) || 'null'); return b && b.score ? b : null; } catch (e) { return null; }
  }
  function banner(text) {
    var b = $('banner'); b.textContent = text; b.classList.add('show'); bannerTimer = 1.9;
  }
  function announce(text) { $('live').textContent = text; }
  function hint(text) {
    var now = performance.now();
    if (now - hintAt < 2600) return;
    hintAt = now; banner(text); announce(text); sfx.denied();
  }
  function fmtTime(s) {
    s = Math.max(0, Math.floor(s));
    return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
  }
  function updateHud() {
    if (!run || !lv) return;
    $('hud-mode-name').textContent = run.endless ? 'Endless rainbow ∞' : MODES[run.mode].label;
    $('stat-level').textContent = run.endless ? '∞ Meadow ' + run.meadow : (run.level + 1) + ' · ' + lv.def.name;
    $('sb-next').textContent = lv.next < lv.def.order.length
      ? 'Next: ' + COLORS[lv.def.order[lv.next]].sym + ' ' + COLORS[lv.def.order[lv.next]].name
      : 'Door open!';
    $('stat-score').textContent = run.score;
    $('stat-time').textContent = fmtTime(run.time);
    $('stat-deaths').textContent = run.deaths;
    var cd = $('countdown');
    if (lv.countdown !== null) {
      cd.classList.remove('hidden');
      cd.textContent = '✦ Violet crystal: ' + Math.max(0, lv.countdown).toFixed(1) + 's — reach the door!';
      cd.classList.toggle('urgent', lv.countdown < 3.5);
    } else cd.classList.add('hidden');
  }
  function buildChips() {
    var box = $('crystals'); box.innerHTML = '';
    lv.def.order.forEach(function (c, i) {
      var col = COLORS[c], chip = document.createElement('span');
      chip.className = 'chip' + (i < lv.next ? ' done' : i === lv.next ? ' next' : '');
      chip.setAttribute('role', 'listitem');
      chip.setAttribute('aria-label', col.name + ' crystal' + (i < lv.next ? ', collected' : i === lv.next ? ', collect next' : ', locked'));
      chip.innerHTML = '<span class="dot" style="background:' + col.hex + '"></span>' +
        col.sym + ' ' + col.name + (i < lv.next ? ' <span class="tick">✓</span>' : '');
      box.appendChild(chip);
    });
    var door = document.createElement('span');
    var open = lv.next >= lv.def.order.length;
    door.className = 'chip' + (open ? ' door-open done' : '');
    door.setAttribute('role', 'listitem');
    door.textContent = open ? '▸ Door open!' : '▸ Door';
    box.appendChild(door);
  }

  /* ---------- gameplay ---------- */
  function die(cause) {
    var p = lv.player;
    run.deaths++;
    burst(p.x + p.w / 2, p.y + p.h / 2, '#f2f2f7', 16);
    sfx.die();
    if (lv.countdown !== null) {
      // violet crystal returns to its perch
      lv.countdown = null; lv.active.violet = false; lv.next--;
      lv.crystals.forEach(function (c) { if (c.color === 'violet') c.taken = false; });
      banner(cause === 'burst' ? '✦ The violet crystal burst!' : 'Ouch! The violet crystal flew back…');
      buildChips();
    } else if (cause === 'spikes') banner('Ouch! Mind the spikes.');
    else if (cause === 'fall') banner('Down you go…');
    announce('Death ' + run.deaths + '. Back to the last lantern.');
    lv.player = freshPlayer(lv.respawn);
    lv.player.invuln = 1;
    lv.camX = clamp(lv.player.x - VIEW_W / 2, 0, Math.max(0, lv.W * T - VIEW_W));
    updateHud();
  }
  function burst(x, y, color, n) {
    if (reduced) return;
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 220;
      particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
                       life: 0.55 + Math.random() * 0.4, color: color, r: 2 + Math.random() * 3 });
    }
  }
  function collectCrystal(c) {
    var col = COLORS[c.color];
    c.taken = true; lv.active[c.color] = true; lv.next++;
    run.score += Math.round(100 * MODES[run.mode].mult);
    burst(c.x + T / 2, c.y + T / 2, col.hex, 26);
    sfx.crystal(col.note);
    if (c.color === 'violet') {
      lv.countdown = Math.max(6, MODES[run.mode].countdown + (lv.def.countdownBonus || 0)); lastTickSec = -1;
      banner('✦ Violet! ' + lv.countdown + ' seconds — dash for the door!');
      announce('Violet crystal collected. ' + lv.countdown + ' seconds to reach the door.');
    } else {
      banner(col.sym + ' ' + col.name + ' crystal! ' + cap(col.wakes) + '.');
      announce(col.name + ' crystal collected: ' + col.wakes + '.' +
        (lv.next < lv.def.order.length ? ' Next: ' + COLORS[lv.def.order[lv.next]].name + '.' : ' The door is open.'));
    }
    buildChips(); updateHud();
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function levelClear() {
    var bonus = Math.max(100, 500 + Math.max(0, 300 - Math.floor(lv.time) * 2) -
      (run.deaths - lv.deathsAtStart) * 25);
    bonus = Math.round(bonus * MODES[run.mode].mult);
    run.score += bonus;
    lv.countdown = null;
    if (run.endless) {
      sfx.clear();
      var prevE = bestEndless();
      var isBestE = !prevE || run.score > prevE.score;
      if (isBestE) store('endlessBest', JSON.stringify({ score: run.score, meadows: run.meadow }));
      var doneMeadow = run.meadow;
      panel('Endless ∞ · Meadow ' + doneMeadow + ' clear · +' + bonus, lv.def.name + ' glows again!',
        'Score <strong>' + run.score + '</strong> · time ' + fmtTime(run.time) + ' · deaths ' + run.deaths +
        '.<br>Meadow <strong>' + (doneMeadow + 1) + '</strong> is already growing' +
        (doneMeadow < 11 && doneMeadow % 2 === 0 ? ' — with a new colour!' : '.') +
        (isBestE ? '<br>That is a new endless best!' : '<br>Endless best: ' + prevE.score + ' points.'),
        'Next meadow ▸', function () { loadEndless(doneMeadow + 1); show('play');
          banner('Endless rainbow ∞ · Meadow ' + run.meadow); });
      announce('Meadow ' + doneMeadow + ' clear. Bonus ' + bonus + ' points.');
      return;
    }
    unlocked = Math.max(unlocked, Math.min(LEVELS.length, run.level + 2));
    store('unlocked', String(unlocked));
    updateHud();
    if (run.level >= LEVELS.length - 1) {
      sfx.win();
      var prev = bestFor(run.mode);
      var isBest = !prev || run.score > prev.score;
      if (isBest) store('best-' + run.mode, JSON.stringify({ score: run.score, time: Math.floor(run.time), deaths: run.deaths }));
      panel('🌈 The rainbow is back!', 'Huecorn — complete!',
        'Every meadow glows again. Final score <strong>' + run.score + '</strong> in ' +
        fmtTime(run.time) + ' with ' + run.deaths + ' deaths (' + MODES[run.mode].label + ').' +
        (isBest ? ' That is a new best run!' : ' Best: ' + prev.score + ' points.'),
        'Play again', function () { startRun(0); });
      announce('Game complete. Score ' + run.score + '.');
    } else {
      sfx.clear();
      var nextName = LEVELS[run.level + 1].name;
      panel('Level ' + (run.level + 1) + ' clear · +' + bonus, lv.def.name + ' glows again!',
        'Score <strong>' + run.score + '</strong> · time ' + fmtTime(run.time) + ' · deaths ' + run.deaths +
        '.<br>Next: <strong>' + nextName + '</strong> — a new colour is waiting.',
        'Next level ▸', function () { loadLevel(run.level + 1); show('play');
          banner('Level ' + (run.level + 1) + ' · ' + lv.def.name); });
      announce('Level clear. Bonus ' + bonus + ' points.');
    }
  }
  var panelAction = null;
  function panel(eyebrow, title, html, primary, action) {
    $('ov-title').textContent = eyebrow;
    $('ov-name').textContent = title;
    $('ov-text').innerHTML = html;
    $('ov-primary').textContent = primary;
    $('ov-secondary').textContent = 'Main menu';
    panelAction = action;
    show('panel');
    $('ov-primary').focus();
  }
  function pauseGame() {
    if (screen !== 'play') return;
    panel('Paused', lv.def.name,
      'Score <strong>' + run.score + '</strong> · time ' + fmtTime(run.time) + ' · deaths ' + run.deaths +
      '.<br>Crystals: ' + lv.next + '/' + lv.def.order.length +
      (lv.next < lv.def.order.length ? ' — next is ' + COLORS[lv.def.order[lv.next]].sym + ' ' + COLORS[lv.def.order[lv.next]].name + '.' : ' — the door is open!'),
      'Resume', function () { show('play'); });
    show('pause');
  }

  function physics(dt) {
    var p = lv.player, M = MODES[run.mode];
    lv.time += dt; run.time += dt;
    if (lv.portalCd > 0) lv.portalCd -= dt;
    if (p.invuln > 0) p.invuln -= dt;
    if (jumpBuffer > 0) jumpBuffer -= dt;

    // moving orange platforms (global phase, carry the rider)
    var phase = lv.active.orange ? Math.sin(lv.time * (Math.PI * 2 / 3.2)) * 56 : 0;
    lv.platforms.forEach(function (pl) {
      var nx = pl.baseX + phase;
      pl.dx = nx - pl.x; pl.x = nx;
    });
    if (p.onPlatform) p.x += p.onPlatform.dx;

    // crumble timers
    for (var k in lv.crumbles) {
      var c = lv.crumbles[k];
      if (c.state === 'cracking') { c.t += dt; if (c.t > 0.55) { c.state = 'gone'; c.t = 0; } }
      else if (c.state === 'gone') { c.t += dt; if (c.t > 2.6) { c.state = 'solid'; c.t = 0; } }
    }

    // horizontal movement
    var dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    var accel = p.grounded ? 2800 : 1900, maxV = 330;
    if (dir !== 0) {
      p.vx = clamp(p.vx + dir * accel * dt, -maxV, maxV);
      p.face = dir;
    } else {
      var fr = (p.grounded ? 2600 : 350) * dt;
      p.vx = Math.abs(p.vx) <= fr ? 0 : p.vx - Math.sign(p.vx) * fr;
    }

    // gravity + wall slide
    p.vy += 1900 * dt;
    var wallDir = 0;
    if (!p.grounded && p.vy > 0) {
      if (solidAt(Math.floor((p.x - 2) / T), Math.floor((p.y + p.h / 2) / T))) wallDir = -1;
      else if (solidAt(Math.floor((p.x + p.w + 2) / T), Math.floor((p.y + p.h / 2) / T))) wallDir = 1;
      if (wallDir !== 0 && dir === wallDir) {
        p.vy = Math.min(p.vy, 150);
        p.wall = 0.12; p.wallDir = wallDir;
      }
    }
    if (p.wall > 0) p.wall -= dt;
    p.vy = Math.min(p.vy, 980);

    // jumping: ground / coyote / wall / double
    if (p.grounded) { p.coyote = M.coyote; p.jumps = 0; }
    else if (p.coyote > 0) p.coyote -= dt;
    if (jumpBuffer > 0) {
      if (p.grounded || p.coyote > 0) {
        p.vy = -770; p.grounded = false; p.coyote = 0; p.jumps = 1; jumpBuffer = 0; sfx.jump();
        burst(p.x + p.w / 2, p.y + p.h, '#cfd6ff', 6);
      } else if (p.wall > 0) {
        p.vy = -740; p.vx = -p.wallDir * 310; p.face = -p.wallDir;
        p.jumps = 1; p.wall = 0; jumpBuffer = 0; sfx.wall();
      } else if (p.jumps < 2) {
        p.vy = -710; p.jumps = 2; jumpBuffer = 0; sfx.double();
        burst(p.x + p.w / 2, p.y + p.h, '#ffd166', 10);
      }
    }
    if (!keys.jump && p.vy < -300) p.vy += 2600 * dt;   // variable jump height

    // move X, resolve
    p.x += p.vx * dt;
    var ty0 = Math.floor(p.y / T), ty1 = Math.floor((p.y + p.h - 1) / T), tx, ty;
    if (p.vx > 0) {
      tx = Math.floor((p.x + p.w) / T);
      for (ty = ty0; ty <= ty1; ty++) if (solidAt(tx, ty)) { p.x = tx * T - p.w - 0.01; p.vx = 0; break; }
    } else if (p.vx < 0) {
      tx = Math.floor(p.x / T);
      for (ty = ty0; ty <= ty1; ty++) if (solidAt(tx, ty)) { p.x = (tx + 1) * T + 0.01; p.vx = 0; break; }
    }
    p.x = clamp(p.x, 0, lv.W * T - p.w);

    // move Y, resolve
    var wasGrounded = p.grounded, fallSpeed = p.vy;
    p.y += p.vy * dt;
    p.grounded = false; p.onPlatform = null;
    var tx0 = Math.floor(p.x / T), tx1 = Math.floor((p.x + p.w - 1) / T);
    if (p.vy >= 0) {
      ty = Math.floor((p.y + p.h) / T);
      for (tx = tx0; tx <= tx1; tx++) if (solidAt(tx, ty)) {
        p.y = ty * T - p.h; p.vy = 0; p.grounded = true;
        if (tileAt(tx, ty) === 'i' && lv.active.indigo) {
          var cr = lv.crumbles[tx + ',' + ty];
          if (cr && cr.state === 'solid') { cr.state = 'cracking'; cr.t = 0; }
        }
        break;
      }
      if (!p.grounded && lv.active.orange) {
        for (var i = 0; i < lv.platforms.length; i++) {
          var pl = lv.platforms[i];
          if (p.x + p.w > pl.x + 2 && p.x < pl.x + pl.w - 2 &&
              p.y + p.h >= pl.y && p.y + p.h <= pl.y + pl.h + Math.max(10, fallSpeed * dt + 4)) {
            p.y = pl.y - p.h; p.vy = 0; p.grounded = true; p.onPlatform = pl; break;
          }
        }
      }
    } else {
      ty = Math.floor(p.y / T);
      for (tx = tx0; tx <= tx1; tx++) if (solidAt(tx, ty)) { p.y = (ty + 1) * T + 0.01; p.vy = 0; break; }
    }
    if (p.grounded && !wasGrounded && fallSpeed > 520) burst(p.x + p.w / 2, p.y + p.h, '#cfd6ff', 7);
    if (p.grounded) p.runPhase += Math.abs(p.vx) * dt * 0.045;

    // rainbow trail
    if (!reduced && Math.abs(p.vx) + Math.abs(p.vy) > 240 && Math.random() < 0.75) {
      var cols = lv.def.order.filter(function (c) { return lv.active[c]; });
      particles.push({ x: p.x + p.w / 2 - p.face * 14, y: p.y + p.h * 0.62,
        vx: -p.vx * 0.12, vy: 26, life: 0.42,
        color: cols.length ? COLORS[cols[Math.floor(Math.random() * cols.length)]].hex : '#aab4e8',
        r: 3.4 });
    }

    // interactions
    if (p.y > lv.H * T + 60) { die('fall'); return; }
    // spikes (forgiving hitbox: top-middle of the tile)
    for (ty = Math.floor(p.y / T); ty <= Math.floor((p.y + p.h) / T); ty++)
      for (tx = Math.floor(p.x / T); tx <= Math.floor((p.x + p.w) / T); tx++)
        if (tileAt(tx, ty) === '^' && p.invuln <= 0 &&
            overlap(p, tx * T + 9, ty * T + 22, T - 18, T - 22)) { die('spikes'); return; }
    // bounce pads
    if (lv.active.green && p.vy >= -60) {
      for (var j = 0; j < lv.pads.length; j++) {
        var pad = lv.pads[j];
        if (overlap(p, pad.x + 3, pad.y + 16, T - 6, T - 16)) {
          p.vy = -1180; p.jumps = 1; p.grounded = false; sfx.bounce();
          burst(pad.x + T / 2, pad.y + 20, COLORS.green.hex, 12);
          break;
        }
      }
    }
    // portals
    if (lv.active.blue && lv.portalCd <= 0 && lv.portals.length >= 2) {
      for (var q = 0; q < lv.portals.length; q++) {
        var po = lv.portals[q];
        if (overlap(p, po.x + 6, po.y - 84, T - 12, T + 96)) {
          var other = lv.portals[1 - q];
          burst(po.x + T / 2, po.y + T / 2, COLORS.blue.hex, 14);
          p.x = other.x + (T - p.w) / 2; p.y = other.y + T - p.h;
          lv.portalCd = 0.9; sfx.portal();
          burst(other.x + T / 2, other.y + T / 2, COLORS.blue.hex, 14);
          break;
        }
      }
    }
    // checkpoints
    lv.checkpoints.forEach(function (cp) {
      if (!cp.lit && overlap(p, cp.x, cp.y - T, T, T * 2)) {
        cp.lit = true; lv.respawn = { x: cp.x + 6, y: cp.y + 4 };
        sfx.checkpoint(); banner('🏮 Lantern lit — checkpoint!');
        announce('Checkpoint lantern lit.');
      }
    });
    // crystals
    for (var n = 0; n < lv.crystals.length; n++) {
      var cr2 = lv.crystals[n];
      if (cr2.taken) continue;
      if (overlap(p, cr2.x + 4, cr2.y + 4, T - 8, T - 8)) {
        if (lv.def.order[lv.next] === cr2.color) collectCrystal(cr2);
        else hint('Collect ' + COLORS[lv.def.order[lv.next]].sym + ' ' +
                  COLORS[lv.def.order[lv.next]].name + ' first!');
      }
    }
    // door
    if (lv.door && overlap(p, lv.door.x + 4, lv.door.y - T + 6, T - 8, T * 2 - 6)) {
      if (lv.next >= lv.def.order.length) { levelClear(); return; }
      hint('The door needs every crystal: ' + lv.next + '/' + lv.def.order.length + ' collected.');
    }
    // violet countdown
    if (lv.countdown !== null) {
      lv.countdown -= dt;
      var sec = Math.ceil(lv.countdown);
      if (sec !== lastTickSec && sec <= 3 && sec > 0) { lastTickSec = sec; sfx.tick(); }
      if (lv.countdown <= 0) { die('burst'); return; }
    }
    // camera
    var target = clamp(p.x + p.w / 2 - VIEW_W / 2, 0, Math.max(0, lv.W * T - VIEW_W));
    lv.camX += (target - lv.camX) * Math.min(1, dt * 7);
    updateHud();
  }

  /* ---------- drawing ---------- */
  function theme() { return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }
  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function drawSymbol(sym, cx, cy, size, color) {
    ctx.fillStyle = color; ctx.font = '900 ' + size + 'px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(sym, cx, cy + 1);
  }
  function draw() {
    var light = theme() === 'light';
    var sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    if (light) { sky.addColorStop(0, '#a8dcf2'); sky.addColorStop(0.7, '#dff3e4'); sky.addColorStop(1, '#f2ecd8'); }
    else { sky.addColorStop(0, '#46508a'); sky.addColorStop(0.55, '#7a6396'); sky.addColorStop(1, '#c98a9a'); }
    ctx.fillStyle = sky; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    if (!lv) return;
    var camX = lv.camX, camY = 16, t = lv.time;

    // stars / clouds + rainbow arcs for woken colours
    ctx.save();
    for (var i = 0; i < 46; i++) {
      var sx = ((i * 173.3 - camX * 0.18) % (VIEW_W + 40) + VIEW_W + 40) % (VIEW_W + 40) - 20;
      var sy = (i * 67.7) % 240 + 14;
      if (light) {
        ctx.fillStyle = 'rgba(255,255,255,.75)';
        ctx.beginPath(); ctx.ellipse(sx, sy, 26, 9, 0, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(255,255,255,' + (0.35 + 0.3 * Math.sin(t * 2 + i)) + ')';
        ctx.beginPath(); ctx.arc(sx, sy, 1.7, 0, Math.PI * 2); ctx.fill();
      }
    }
    var woken = lv.def.order.filter(function (c) { return lv.active[c]; });
    ctx.globalAlpha = light ? 0.5 : 0.65; ctx.lineWidth = 13;
    woken.forEach(function (c, i) {
      ctx.strokeStyle = COLORS[c].hex;
      ctx.beginPath();
      ctx.arc(VIEW_W * 0.78 - camX * 0.05, 470, 330 - i * 15, Math.PI, Math.PI * 2);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
    // rolling hills
    ctx.fillStyle = light ? 'rgba(120,190,140,.5)' : 'rgba(74,84,128,.85)';
    ctx.beginPath(); ctx.moveTo(0, VIEW_H);
    for (var hx = 0; hx <= VIEW_W; hx += 32)
      ctx.lineTo(hx, 452 + Math.sin((hx + camX * 0.35) * 0.008) * 34);
    ctx.lineTo(VIEW_W, VIEW_H); ctx.closePath(); ctx.fill();
    ctx.restore();

    ctx.save(); ctx.translate(-Math.round(camX), -camY);
    var x0 = Math.max(0, Math.floor(camX / T) - 1), x1 = Math.min(lv.W - 1, x0 + 27);
    for (var ty = 0; ty < lv.H; ty++) for (var tx = x0; tx <= x1; tx++) {
      var ch = lv.map[ty][tx], px = tx * T, py = ty * T;
      if (ch === '#' || ch === '=') {
        var top = tileAt(tx, ty - 1) !== '#' && tileAt(tx, ty - 1) !== '=';
        ctx.fillStyle = light ? '#9aa3b8' : '#5a6288';
        rr(px + 1, py + 1, T - 2, T - 2, 6); ctx.fill();
        if (top) { ctx.fillStyle = woken.length ? '#3ddc84' : (light ? '#a9b4a4' : '#565e86');
          rr(px + 1, py + 1, T - 2, 11, 5); ctx.fill(); }
        ctx.fillStyle = 'rgba(255,255,255,.14)';
        ctx.fillRect(px + 6, py + 16, 5, 5); ctx.fillRect(px + 26, py + 27, 4, 4);
      } else if (ch === '^') {
        ctx.fillStyle = light ? '#5c6478' : '#c9d2f2';
        for (var s = 0; s < 3; s++) {
          ctx.beginPath();
          ctx.moveTo(px + 2 + s * 13, py + T); ctx.lineTo(px + 8 + s * 13, py + 12);
          ctx.lineTo(px + 14 + s * 13, py + T); ctx.closePath(); ctx.fill();
        }
      } else if ('ryi'.indexOf(ch) >= 0) {
        var colName = ch === 'r' ? 'red' : ch === 'y' ? 'yellow' : 'indigo';
        var col = COLORS[colName], on = lv.active[colName];
        var gone = ch === 'i' && lv.crumbles[tx + ',' + ty] && lv.crumbles[tx + ',' + ty].state === 'gone';
        var blinkOff = ch === 'y' && on && !yellowSolid();
        if (gone) continue;
        var shake = 0;
        if (ch === 'i' && lv.crumbles[tx + ',' + ty] && lv.crumbles[tx + ',' + ty].state === 'cracking' && !reduced)
          shake = Math.sin(t * 70 + tx) * 1.6;
        ctx.save(); ctx.translate(shake, 0);
        if (on && !blinkOff) {
          ctx.globalAlpha = ch === 'y' && yellowWarn() && Math.sin(t * 22) > 0 ? 0.45 : 1;
          ctx.fillStyle = col.hex; rr(px + 1, py + 1, T - 2, T - 2, 7); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.35)'; rr(px + 1, py + 1, T - 2, 11, 5); ctx.fill();
          drawSymbol(col.sym, px + T / 2, py + T / 2 + 3, 17, 'rgba(20,16,40,.75)');
          if (ch === 'i' && lv.crumbles[tx + ',' + ty].state === 'cracking') {
            ctx.strokeStyle = 'rgba(20,16,40,.8)'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(px + 8, py + 6); ctx.lineTo(px + 18, py + 18);
            ctx.lineTo(px + 13, py + 30); ctx.moveTo(px + 30, py + 8); ctx.lineTo(px + 22, py + 22);
            ctx.stroke();
          }
        } else {
          ctx.strokeStyle = col.hex; ctx.globalAlpha = blinkOff ? 0.35 : 0.75;
          ctx.setLineDash([6, 5]); ctx.lineWidth = 2.4;
          rr(px + 2, py + 2, T - 4, T - 4, 7); ctx.stroke(); ctx.setLineDash([]);
          drawSymbol(col.sym, px + T / 2, py + T / 2, 16, col.hex);
        }
        ctx.restore(); ctx.globalAlpha = 1;
      }
    }
    // orange moving platforms
    lv.platforms.forEach(function (pl) {
      var col = COLORS.orange;
      if (lv.active.orange) {
        ctx.fillStyle = col.hex; rr(pl.x, pl.y, pl.w, pl.h, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.4)'; rr(pl.x, pl.y, pl.w, 5, 3); ctx.fill();
        drawSymbol(col.sym, pl.x + pl.w / 2, pl.y + pl.h / 2 + 1, 12, 'rgba(20,16,40,.8)');
      } else {
        ctx.strokeStyle = col.hex; ctx.setLineDash([6, 5]); ctx.lineWidth = 2.4;
        rr(pl.baseX + 1, pl.y, pl.w - 2, pl.h, 7); ctx.stroke(); ctx.setLineDash([]);
        drawSymbol(col.sym, pl.baseX + pl.w / 2, pl.y + pl.h / 2 + 1, 12, col.hex);
      }
    });
    // green pads
    lv.pads.forEach(function (pad) {
      var col = COLORS.green, squash = lv.active.green ? Math.sin(t * 5 + pad.x) * 1.5 : 0;
      ctx.fillStyle = lv.active.green ? col.hex : 'rgba(61,220,132,.25)';
      ctx.beginPath(); ctx.ellipse(pad.x + T / 2, pad.y + T - 9 + squash * 0.3, 19, 10 - squash, 0, 0, Math.PI * 2); ctx.fill();
      drawSymbol('●', pad.x + T / 2, pad.y + T - 10, 13, lv.active.green ? 'rgba(10,40,24,.85)' : col.hex);
      if (lv.active.green) drawSymbol('▲', pad.x + T / 2, pad.y + 12 + Math.sin(t * 4) * 3, 15, col.hex);
    });
    // portals
    lv.portals.forEach(function (po) {
      var col = COLORS.blue, cx = po.x + T / 2, cy = po.y - 14;
      ctx.save(); ctx.translate(cx, cy);
      ctx.strokeStyle = col.hex; ctx.lineWidth = 5;
      ctx.globalAlpha = lv.active.blue ? 1 : 0.4;
      ctx.setLineDash(lv.active.blue ? [14, 9] : [5, 6]);
      ctx.lineDashOffset = reduced ? 0 : -t * 46;
      ctx.beginPath(); ctx.ellipse(0, 0, 16, 46, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      if (lv.active.blue) {
        ctx.fillStyle = 'rgba(77,163,255,.28)';
        ctx.beginPath(); ctx.ellipse(0, 0, 13, 43, 0, 0, Math.PI * 2); ctx.fill();
      }
      drawSymbol('■', 0, 0, 14, col.hex);
      ctx.restore(); ctx.globalAlpha = 1;
    });
    // checkpoint lanterns
    lv.checkpoints.forEach(function (cp) {
      var cx = cp.x + T / 2;
      ctx.strokeStyle = light ? '#5c4a2a' : '#8a7a55'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx, cp.y + T); ctx.lineTo(cx, cp.y - 14); ctx.stroke();
      if (cp.lit) {
        var glow = ctx.createRadialGradient(cx, cp.y - 22, 2, cx, cp.y - 22, 44);
        glow.addColorStop(0, 'rgba(255,209,102,.75)'); glow.addColorStop(1, 'rgba(255,209,102,0)');
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cp.y - 22, 44, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = cp.lit ? '#ffd166' : (light ? '#9aa2b5' : '#4a5070');
      rr(cx - 9, cp.y - 34, 18, 22, 5); ctx.fill();
      drawSymbol('★', cx, cp.y - 23, 13, cp.lit ? '#7a4d00' : 'rgba(255,255,255,.6)');
    });
    // door
    if (lv.door) {
      var d = lv.door, open = lv.next >= lv.def.order.length;
      ctx.fillStyle = light ? '#6b5636' : '#4a3a63';
      rr(d.x - 3, d.y - T - 6, T + 6, T * 2 + 6, 16); ctx.fill();
      ctx.fillStyle = open ? '#2ee6c8' : (light ? '#8d99b5' : '#232a52');
      rr(d.x + 3, d.y - T, T - 6, T * 2, 12); ctx.fill();
      if (open) {
        ctx.fillStyle = 'rgba(255,255,255,.75)';
        for (var r2 = 0; r2 < 4; r2++) for (var c2 = 0; c2 < 2; c2++)
          if ((r2 + c2) % 2 === 0) ctx.fillRect(d.x + 6 + c2 * 15, d.y - T + 8 + r2 * 17, 13, 15);
        drawSymbol('✓', d.x + T / 2, d.y - T - 22 + Math.sin(t * 4) * 3, 24, '#2ee6c8');
      } else {
        drawSymbol('🔒', d.x + T / 2, d.y - 6, 20, '#fff');
        drawSymbol(lv.next + '/' + lv.def.order.length, d.x + T / 2, d.y - T + 18, 15, '#fff');
      }
    }
    // crystals
    lv.crystals.forEach(function (c) {
      if (c.taken) return;
      var col = COLORS[c.color], isNext = lv.def.order[lv.next] === c.color;
      var cx = c.x + T / 2, cy = c.y + T / 2 + (reduced ? 0 : Math.sin(t * 2.6 + c.x * 0.05) * 4);
      ctx.save(); ctx.translate(cx, cy);
      if (isNext) {
        var glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 40);
        glow.addColorStop(0, col.hex + 'cc'); glow.addColorStop(1, col.hex + '00');
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = isNext ? 1 : 0.38;
      ctx.fillStyle = col.hex;
      ctx.beginPath(); ctx.moveTo(0, -19); ctx.lineTo(13, 0); ctx.lineTo(0, 19); ctx.lineTo(-13, 0);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath(); ctx.moveTo(0, -19); ctx.lineTo(13, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
      drawSymbol(col.sym, 0, 1, 14, 'rgba(20,16,40,.85)');
      if (isNext && !reduced) drawSymbol('▼', 0, -34 + Math.sin(t * 5) * 3, 16, col.hex);
      ctx.restore(); ctx.globalAlpha = 1;
    });
    // particles
    particles.forEach(function (pt) {
      ctx.globalAlpha = Math.max(0, Math.min(1, pt.life * 2));
      ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
    drawUnicorn(lv.player, t);
    ctx.restore();
  }
  function drawUnicorn(p, t) {
    if (p.invuln > 0 && Math.sin(t * 26) > 0.3) ctx.globalAlpha = 0.45;
    var cx = p.x + p.w / 2, cy = p.y + p.h / 2;
    var gallop = p.grounded && Math.abs(p.vx) > 30;
    var bob = gallop && !reduced ? Math.sin(p.runPhase * 6) * 2.2 : 0;
    ctx.save(); ctx.translate(cx, cy + bob); ctx.scale(p.face * 1.24, 1.24);
    ctx.rotate(clamp(p.vy * 0.00035, -0.22, 0.3) * (p.grounded ? 0.3 : 1));
    var woken = lv.def.order.filter(function (c) { return lv.active[c]; });
    var maneCols = woken.length ? woken.map(function (c) { return COLORS[c].hex; }) : ['#9aa2b5'];
    // tail
    maneCols.forEach(function (hex, i) {
      ctx.strokeStyle = hex; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-17, -4 + i * 2);
      ctx.quadraticCurveTo(-30, 2 + i * 3, -27 - Math.sin(t * 7 + i) * 3, 15 + i * 2);
      ctx.stroke();
    });
    // legs
    ctx.strokeStyle = '#e8eaf4'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    var lp = gallop ? Math.sin(p.runPhase * 6) * 9 : 0;
    var legs = p.grounded ? [[-11, lp], [11, -lp]] : [[-11, 5], [12, -6]];
    legs.forEach(function (leg) {
      ctx.beginPath(); ctx.moveTo(leg[0], 9); ctx.lineTo(leg[0] + leg[1] * 0.6, 19); ctx.stroke();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.arc(leg[0] + leg[1] * 0.6, 20, 3.4, 0, Math.PI * 2); ctx.fill();
    });
    // body + head
    ctx.fillStyle = '#f4f5fb';
    ctx.beginPath(); ctx.ellipse(0, 0, 20, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(17, -13, 11, 9.5, 0.35, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(25, -9, 6.5, 5, 0.3, 0, Math.PI * 2); ctx.fill();   // muzzle
    ctx.fillStyle = '#ffb3c8';
    ctx.beginPath(); ctx.arc(27, -8, 2.2, 0, Math.PI * 2); ctx.fill();              // nose
    ctx.fillStyle = '#f4f5fb';
    ctx.beginPath(); ctx.moveTo(9, -20); ctx.lineTo(13, -27); ctx.lineTo(15, -19); ctx.closePath(); ctx.fill(); // ear
    // horn
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.moveTo(19, -21); ctx.lineTo(27, -36); ctx.lineTo(24, -19); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(160,110,0,.6)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(21.5, -26); ctx.lineTo(25, -25); ctx.moveTo(23.5, -31); ctx.lineTo(26, -30); ctx.stroke();
    // mane
    maneCols.forEach(function (hex, i) {
      ctx.strokeStyle = hex; ctx.lineWidth = 5.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(13 - i * 2.4, -20 + i);
      ctx.quadraticCurveTo(2 - i * 3, -12 + i * 2, 6 - i * 2.6, 2 + i * 2.4);
      ctx.stroke();
    });
    // eye
    ctx.fillStyle = '#23233a';
    ctx.beginPath(); ctx.arc(20, -14, 2.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(20.8, -14.8, 0.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore(); ctx.globalAlpha = 1;
  }

  /* ---------- main loop ---------- */
  var lastTs = 0, acc = 0;
  function frame(ts) {
    requestAnimationFrame(frame);
    var dt = Math.min(0.1, (ts - lastTs) / 1000 || 0);
    lastTs = ts;
    if (bannerTimer > 0) { bannerTimer -= dt; if (bannerTimer <= 0) $('banner').classList.remove('show'); }
    if (screen === 'play' && lv) {
      acc += dt;
      var guard = 0;
      while (acc >= STEP && guard++ < 40) { physics(STEP); acc -= STEP; if (screen !== 'play') { acc = 0; break; } }
      particles = particles.filter(function (pt) {
        pt.life -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 320 * dt;
        return pt.life > 0;
      });
    }
    if (screen !== 'start') draw();
  }
  requestAnimationFrame(frame);

  /* ---------- input ---------- */
  function pressJump() { if (screen === 'play') jumpBuffer = 0.13; }
  document.addEventListener('keydown', function (e) {
    var k = e.key;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].indexOf(k) >= 0) e.preventDefault();
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') keys.left = true;
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') keys.right = true;
    else if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W') {
      if (!e.repeat) pressJump();
      keys.jump = true;
    }
    else if (k === 'Escape' && fsElement()) { /* Esc exits fullscreen, no pause */ }
    else if (k === 'Escape' || k === 'p' || k === 'P') {
      if (screen === 'play') pauseGame();
      else if (screen === 'pause') show('play');
    }
    else if (k === 'm' || k === 'M') toggleSound();
    else if ((k === 'r' || k === 'R') && screen === 'play') {
      run.deaths++; if (run.endless) loadEndless(run.meadow); else loadLevel(run.level); banner(run.endless ? 'Meadow restarted.' : 'Level restarted.');
    }
    else if (k === 'Enter' && screen === 'start') startRun(0);
  });
  document.addEventListener('keyup', function (e) {
    var k = e.key;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') keys.left = false;
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') keys.right = false;
    else if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W') keys.jump = false;
  });
  function bindTouch(id, on, off) {
    var el = $(id);
    el.addEventListener('pointerdown', function (e) { e.preventDefault(); el.setPointerCapture(e.pointerId); on(); });
    ['pointerup', 'pointercancel'].forEach(function (ev) {
      el.addEventListener(ev, function (e) { e.preventDefault(); off(); });
    });
  }
  bindTouch('t-left', function () { keys.left = true; }, function () { keys.left = false; });
  bindTouch('t-right', function () { keys.right = true; }, function () { keys.right = false; });
  bindTouch('t-jump', function () { keys.jump = true; pressJump(); }, function () { keys.jump = false; });
  if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
  window.addEventListener('touchstart', function () { document.body.classList.add('touch'); }, { once: true, passive: true });

  function toggleSound() {
    soundOn = !soundOn; store('sound', soundOn ? 'on' : 'off'); refreshStart();
    if (soundOn) sfx.checkpoint();
  }
  $('btn-sound').addEventListener('click', toggleSound);
  $('btn-pause').addEventListener('click', function () {
    if (screen === 'play') pauseGame(); else if (screen === 'pause') show('play');
  });
  /* fullscreen: red button in-game and in the menu; hidden on iPhone
     Safari (no element fullscreen) and if a request is refused. */
  var btnFs = $('btn-fullscreen');
  function fsElement() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function fsSupported() {
    var el = document.documentElement;
    return !!((document.fullscreenEnabled || document.webkitFullscreenEnabled) &&
              (el.requestFullscreen || el.webkitRequestFullscreen));
  }
  function syncFs() { btnFs.setAttribute('aria-label', fsElement() ? 'Exit fullscreen' : 'Enter fullscreen'); }
  if (!fsSupported()) btnFs.classList.add('hidden');
  document.addEventListener('fullscreenchange', syncFs);
  document.addEventListener('webkitfullscreenchange', syncFs);
  btnFs.addEventListener('click', function (e) {
    e.currentTarget.blur();
    try {
      var el = document.documentElement, pr;
      if (fsElement()) pr = document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen();
      else pr = el.requestFullscreen ? el.requestFullscreen() : el.webkitRequestFullscreen();
      if (pr && pr.catch) pr.catch(function () { btnFs.classList.add('hidden'); });
    } catch (err) { btnFs.classList.add('hidden'); }
  });
  document.querySelectorAll('.pp-seg [data-mode]').forEach(function (b) {
    b.addEventListener('click', function () { mode = b.dataset.mode; store('mode', mode); refreshStart(); });
  });
  $('btn-play').addEventListener('click', function () { startRun(0); });
  $('btn-continue').addEventListener('click', function () { startRun(unlocked - 1); });
  $('btn-endless').addEventListener('click', function () { startEndless(); });
  $('ov-primary').addEventListener('click', function () { if (panelAction) panelAction(); });
  $('ov-secondary').addEventListener('click', function () { show('start'); });

  /* ---------- test / screenshot hooks ---------- */
  function arrange(scene) {
    if (scene === 'endless') {
      startEndless(7);
      lv.def.order.forEach(function (c, i) {
        lv.active[c] = true; lv.crystals[i].taken = true;
      });
      lv.next = lv.def.order.length;
      lv.player.x = lv.door.x + 6; lv.player.y = lv.door.y + 4; lv.player.face = 1;
    } else if (scene === 'portal') {
      startRun(4);
      lv.def.order.forEach(function (c, i) {
        lv.active[c] = true; lv.crystals[i].taken = true;
      });
      lv.next = lv.def.order.length;
      lv.player.x = 45 * T; lv.player.y = 11 * T; lv.player.face = 1;
    } else if (scene === 'violet') {
      startRun(6);
      lv.def.order.forEach(function (c, i) {
        if (c !== 'violet') { lv.active[c] = true; lv.crystals[i].taken = true; }
      });
      lv.next = 6;
      lv.player.x = 59 * T; lv.player.y = 6 * T - 36; lv.player.face = -1;
      collectCrystal(lv.crystals[6]);
      lv.countdown = 7.3;
    } else {
      startRun(1);
      lv.active.red = true; lv.crystals[0].taken = true;
      lv.active.orange = true; lv.crystals[1].taken = true;
      lv.next = 2;
      lv.player.x = 23 * T; lv.player.y = 11 * T; lv.player.face = 1;
    }
    lv.camX = clamp(lv.player.x - VIEW_W / 2, 0, Math.max(0, lv.W * T - VIEW_W));
    buildChips(); updateHud();
    $('banner').classList.remove('show'); bannerTimer = 0;
  }
  window.Huecorn = {
    arrange: arrange,
    levels: LEVELS,
    startEndless: startEndless,
    endlessLevel: function (n, seed) { return endlessDef(n, seed || 7); },
    state: function () {
      return {
        screen: screen, mode: run ? run.mode : mode,
        level: run ? run.level : -1, score: run ? run.score : 0,
        deaths: run ? run.deaths : 0, time: run ? run.time : 0,
        next: lv ? lv.next : 0, active: lv ? Object.assign({}, lv.active) : {},
        countdown: lv ? lv.countdown : null,
        player: lv ? { x: lv.player.x, y: lv.player.y, vx: lv.player.vx, vy: lv.player.vy,
                       grounded: lv.player.grounded, jumps: lv.player.jumps } : null,
        unlocked: unlocked, endless: !!(run && run.endless),
        meadow: run ? run.meadow : 0, endlessBest: bestEndless()
      };
    }
  };

  refreshStart();
  show('start');
})();
