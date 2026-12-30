/* =========================================================
   Keycraft.Game — Modern "Word Rain" typing mini-game
   Calibrated pacing (Zen / Relaxed / Balanced / Arcade),
   length compensation, collision-free spawning, pause/resume,
   ambient starfield, glowing target beam & particle bursts
   ========================================================= */
(function (root) {
  'use strict';

  var POOLS = {
    homerow: ['sad', 'lad', 'dad', 'had', 'gas', 'ash', 'ask', 'all', 'fall', 'hall', 'glad', 'half', 'dash', 'flag', 'glass', 'shall', 'flask', 'salad', 'slash', 'adds', 'lads', 'gash'],
    alphabet: ['cat', 'dog', 'run', 'sun', 'map', 'top', 'box', 'fox', 'zip', 'van', 'jam', 'key', 'cup', 'hat', 'pen', 'red', 'sky', 'joy', 'mix', 'win', 'read', 'play', 'star', 'wave', 'quiz', 'move', 'calm', 'zone', 'brisk', 'craft'],
    common: ['focus', 'light', 'music', 'river', 'clear', 'space', 'track', 'quick', 'build', 'learn', 'write', 'sound', 'green', 'smart', 'solid', 'speed', 'spark', 'clean', 'heart', 'stone', 'world', 'index', 'pilot', 'route', 'touch', 'trust', 'value', 'ready', 'frame', 'prime'],
    symbols: ['100%', '#42', '$9.99', 'a+b', 'x*y', '2026', '08:30', '[0,1]', '(ok)', 'v2.4', 'A&B', 'id_9', '12/09', 'ok!', 'why?', '99.5%', 'p95=12', 'sum=40'],
    code: ['const', 'return', 'async', 'await', 'filter', 'reduce', 'import', 'export', 'class', 'yield', 'def()', 'git', '=>', '{}', '[]', '===', '!=', 'map()', 'forEach', 'length', 'typeof', 'switch']
  };

  // Professionally tuned time-to-ground profiles (arena runway ~374px)
  var DIFFICULTIES = {
    zen: {
      id: 'zen',
      label: 'Zen',
      desc: 'Ultra-calm practice (~26s per word)',
      baseFallSec: 26,
      spawnBase: 4.3,
      spawnMin: 2.5,
      spawnStep: 0.16,
      maxOnScreenBase: 2,
      maxOnScreenCap: 3,
      speedRampPerWave: 0.03,
      lives: 5,
      scoreScale: 0.75
    },
    relaxed: {
      id: 'relaxed',
      label: 'Relaxed',
      desc: 'Comfortable pace (~18s per word)',
      baseFallSec: 18,
      spawnBase: 3.5,
      spawnMin: 1.9,
      spawnStep: 0.16,
      maxOnScreenBase: 3,
      maxOnScreenCap: 4,
      speedRampPerWave: 0.055,
      lives: 4,
      scoreScale: 1.0
    },
    balanced: {
      id: 'balanced',
      label: 'Balanced',
      desc: 'Steady challenge (~13s per word)',
      baseFallSec: 13,
      spawnBase: 2.8,
      spawnMin: 1.35,
      spawnStep: 0.16,
      maxOnScreenBase: 4,
      maxOnScreenCap: 5,
      speedRampPerWave: 0.075,
      lives: 3,
      scoreScale: 1.25
    },
    arcade: {
      id: 'arcade',
      label: 'Arcade',
      desc: 'Brisk speed run (~9s per word)',
      baseFallSec: 9,
      spawnBase: 2.1,
      spawnMin: 0.95,
      spawnStep: 0.14,
      maxOnScreenBase: 5,
      maxOnScreenCap: 7,
      speedRampPerWave: 0.09,
      lives: 3,
      scoreScale: 1.6
    }
  };

  var WORDS_PER_WAVE = 8;

  function WordRainGame(opts) {
    this.opts = Object.assign({
      arenaEl: null,
      fxCanvasEl: null,
      poolKey: 'common',
      difficulty: 'relaxed',
      onHud: null,
      onWaveBanner: null,
      onKeySound: null,
      onGameOver: null
    }, opts || {});

    this.arena = this.opts.arenaEl;
    this.fxCanvas = this.opts.fxCanvasEl;
    this.fxCtx = this.fxCanvas ? this.fxCanvas.getContext('2d') : null;

    this.running = false;
    this.paused = false;
    this.rafId = null;
    this.lastTime = 0;
    this.spawnTimer = 0;
    this.waveBreatherTimer = 0;

    this.items = [];
    this.particles = [];
    this.beams = [];
    this.rings = [];
    this.stars = [];
    this.activeItem = null;
    this.typedPrefix = '';
    this.aimAngle = -Math.PI / 2;

    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.lives = 4;
    this.maxLives = 4;
    this.wave = 1;
    this.cleared = 0;
    this.charsTyped = 0;
    this.mistakes = 0;
    this.elapsedActiveSec = 0;
    this.nextId = 1;
    this.hitPulse = 0;
  }

  WordRainGame.prototype.setPool = function (poolKey) {
    if (POOLS[poolKey]) this.opts.poolKey = poolKey;
  };

  WordRainGame.prototype.setDifficulty = function (diffKey) {
    if (DIFFICULTIES[diffKey]) this.opts.difficulty = diffKey;
  };

  WordRainGame.prototype.getProfile = function () {
    return DIFFICULTIES[this.opts.difficulty] || DIFFICULTIES.relaxed;
  };

  WordRainGame.prototype._initStars = function () {
    var w = (this.arena && this.arena.clientWidth) || 820;
    var h = (this.arena && this.arena.clientHeight) || 440;
    this.stars = [];
    for (var i = 0; i < 36; i++) {
      this.stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.7 + Math.random() * 1.6,
        vy: 5 + Math.random() * 14,
        alpha: 0.14 + Math.random() * 0.34,
        phase: Math.random() * Math.PI * 2
      });
    }
  };

  WordRainGame.prototype._resizeFx = function () {
    if (!this.fxCanvas || !this.arena) return;
    var dpr = Math.min(2, root.devicePixelRatio || 1);
    var rect = this.arena.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    this.fxCanvas.width = Math.floor(rect.width * dpr);
    this.fxCanvas.height = Math.floor(rect.height * dpr);
    if (this.fxCtx) this.fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  WordRainGame.prototype.start = function () {
    this.stop();
    if (!this.arena) return;

    var olds = this.arena.querySelectorAll('.rain-word, .rain-pop');
    for (var i = 0; i < olds.length; i++) olds[i].remove();

    var prof = this.getProfile();
    this.items = [];
    this.particles = [];
    this.beams = [];
    this.rings = [];
    this.activeItem = null;
    this.typedPrefix = '';
    this.aimAngle = -Math.PI / 2;

    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.lives = prof.lives;
    this.maxLives = prof.lives;
    this.wave = 1;
    this.cleared = 0;
    this.charsTyped = 0;
    this.mistakes = 0;
    this.elapsedActiveSec = 0;
    this.waveBreatherTimer = 0;
    this.spawnTimer = 0.55;
    this.lastTime = 0;
    this.hitPulse = 0;

    this.running = true;
    this.paused = false;

    this._resizeFx();
    this._initStars();
    this._spawnWord();
    this._emitHud();
    if (this.opts.onWaveBanner) this.opts.onWaveBanner(1, prof.label);
    this.rafId = root.requestAnimationFrame(this._loop.bind(this));
  };

  WordRainGame.prototype.pause = function () {
    if (!this.running || this.paused) return;
    this.paused = true;
    if (this.rafId) {
      root.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this._emitHud();
  };

  WordRainGame.prototype.resume = function () {
    if (!this.running || !this.paused) return;
    this.paused = false;
    this.lastTime = 0;
    this._resizeFx();
    this._emitHud();
    this.rafId = root.requestAnimationFrame(this._loop.bind(this));
  };

  WordRainGame.prototype.stop = function () {
    this.running = false;
    this.paused = false;
    if (this.rafId) {
      root.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.fxCtx && this.fxCanvas) {
      this.fxCtx.clearRect(0, 0, this.fxCanvas.width, this.fxCanvas.height);
    }
  };

  WordRainGame.prototype._wordSpeed = function (word) {
    var prof = this.getProfile();
    var arenaH = (this.arena && this.arena.clientHeight) || 440;
    var runway = Math.max(260, arenaH - 68);
    // Longer words fall slightly slower for fair reading/typing time
    var lengthEase = 1 + Math.max(0, word.length - 4) * 0.085;
    var waveFactor = 1 + (this.wave - 1) * prof.speedRampPerWave;
    var jitter = 0.92 + Math.random() * 0.16;
    return (runway / (prof.baseFallSec * lengthEase)) * waveFactor * jitter;
  };

  WordRainGame.prototype._pickSpawnX = function (approxW) {
    var arenaW = (this.arena && this.arena.clientWidth) || 820;
    var minX = 24;
    var maxX = Math.max(minX + 16, arenaW - approxW - 24);
    var bestX = minX + Math.random() * (maxX - minX);
    var bestClearance = -1;

    // Sample candidate positions to avoid overlapping words near the top
    for (var attempt = 0; attempt < 12; attempt++) {
      var cand = minX + Math.random() * (maxX - minX);
      var candCenter = cand + approxW / 2;
      var minDist = 9999;
      for (var i = 0; i < this.items.length; i++) {
        var it = this.items[i];
        if (it.y > 140) continue; // Only care about upper spawn zone
        var otherCenter = it.x + (it.el.offsetWidth || 80) / 2;
        var dist = Math.abs(candCenter - otherCenter);
        if (dist < minDist) minDist = dist;
      }
      if (minDist > approxW + 24) return cand;
      if (minDist > bestClearance) {
        bestClearance = minDist;
        bestX = cand;
      }
    }
    return bestX;
  };

  WordRainGame.prototype._spawnWord = function () {
    if (!this.arena) return;
    var pool = POOLS[this.opts.poolKey] || POOLS.common;
    var word = pool[Math.floor(Math.random() * pool.length)];

    // Prefer words with unique starting letters on screen so targeting is intuitive
    var tries = 0;
    while (tries < 10 && this.items.some(function (it) { return it.word === word || it.word[0] === word[0]; })) {
      word = pool[Math.floor(Math.random() * pool.length)];
      tries++;
    }

    var approxWordW = Math.max(78, word.length * 11 + 36);
    var x = this._pickSpawnX(approxWordW);

    var node = document.createElement('div');
    node.className = 'rain-word rw-safe';
    node.style.left = x.toFixed(1) + 'px';
    node.style.top = '-38px';
    node.innerHTML =
      '<div class="rw-text"><span class="rw-rest">' + escapeHtml(word) + '</span></div>' +
      '<div class="rw-prog"><div class="rw-prog-fill"></div></div>';
    this.arena.appendChild(node);

    this.items.push({
      id: this.nextId++,
      word: word,
      x: x,
      y: -38,
      speed: this._wordSpeed(word),
      el: node
    });
  };

  WordRainGame.prototype._emitBurst = function (x, y, color, count, speedScale) {
    var scale = speedScale || 1;
    for (var i = 0; i < count; i++) {
      var angle = Math.random() * Math.PI * 2;
      var spd = (1.3 + Math.random() * 3.4) * scale;
      this.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 0.6,
        r: 2 + Math.random() * 2.8,
        life: 1,
        decay: 0.025 + Math.random() * 0.022,
        color: color
      });
    }
  };

  WordRainGame.prototype._emitRing = function (x, y, color) {
    this.rings.push({ x: x, y: y, r: 10, maxR: 48, life: 1, color: color });
  };

  WordRainGame.prototype.handleKey = function (key) {
    if (!this.running || this.paused || !key) return;

    if (key === 'Backspace') {
      if (this.typedPrefix.length > 0) {
        this.typedPrefix = this.typedPrefix.slice(0, -1);
        if (!this.typedPrefix) this.activeItem = null;
        this._renderItemHighlights();
        this._emitHud();
      }
      return;
    }
    if (key.length !== 1) return;

    var target = this.activeItem;
    if (!target) {
      // Lock onto the lowest word starting with this character
      var candidates = this.items.filter(function (it) { return it.word[0] === key; });
      if (candidates.length) {
        candidates.sort(function (a, b) { return b.y - a.y; });
        target = candidates[0];
        this.activeItem = target;
        this.typedPrefix = '';
      }
    }

    if (!target) {
      this.combo = 0;
      this.mistakes += 1;
      if (this.opts.onKeySound) this.opts.onKeySound(false, key);
      this._emitHud();
      return;
    }

    var expected = target.word[this.typedPrefix.length];
    if (key === expected) {
      this.typedPrefix += key;
      this.charsTyped += 1;
      this.combo += 1;
      this.hitPulse = 1;
      if (this.combo > this.maxCombo) this.maxCombo = this.combo;
      if (this.opts.onKeySound) this.opts.onKeySound(true, key);

      var cx = target.x + (target.el.offsetWidth || 72) / 2;
      var cy = target.y + (target.el.offsetHeight || 34) / 2;
      var arenaW = (this.arena && this.arena.clientWidth) || 820;
      var arenaH = (this.arena && this.arena.clientHeight) || 440;
      this.aimAngle = Math.atan2(cy - (arenaH - 18), cx - arenaW / 2);

      // Subtle shot flash from launcher to word
      this.beams.push({
        x1: arenaW / 2,
        y1: arenaH - 18,
        x2: cx,
        y2: cy,
        life: 1,
        color: this.typedPrefix === target.word ? getCss('--ok', '#5bc995') : getCss('--accent', '#f0b44c')
      });
      this._emitBurst(cx, cy, getCss('--accent', '#f0b44c'), 5, 0.85);

      if (this.typedPrefix === target.word) {
        var prof = this.getProfile();
        var mult = this._multiplier();
        var pts = Math.round((target.word.length * 12 + 20) * mult * prof.scoreScale);
        this.score += pts;
        this.cleared += 1;
        this._emitBurst(cx, cy, getCss('--ok', '#5bc995'), 18, 1.2);
        this._emitRing(cx, cy, getCss('--ok', '#5bc995'));
        this._spawnPop(cx, cy, '+' + pts + (mult > 1 ? ' x' + mult : ''));

        target.el.remove();
        this.items = this.items.filter(function (it) { return it.id !== target.id; });
        this.activeItem = null;
        this.typedPrefix = '';

        // Structured wave progression with a calm breather
        var newWave = 1 + Math.floor(this.cleared / WORDS_PER_WAVE);
        if (newWave > this.wave) {
          this.wave = newWave;
          this.waveBreatherTimer = 1.4;
          if (this.opts.onWaveBanner) {
            this.opts.onWaveBanner(this.wave, prof.label);
          }
        }
      }
      this._renderItemHighlights();
      this._emitHud();
    } else {
      this.combo = 0;
      this.mistakes += 1;
      if (this.opts.onKeySound) this.opts.onKeySound(false, key);
      target.el.classList.remove('rw-shake');
      void target.el.offsetWidth;
      target.el.classList.add('rw-shake');
      this._emitHud();
    }
  };

  WordRainGame.prototype._spawnPop = function (x, y, text) {
    if (!this.arena) return;
    var p = document.createElement('div');
    p.className = 'rain-pop';
    p.style.left = x.toFixed(0) + 'px';
    p.style.top = Math.max(22, y).toFixed(0) + 'px';
    p.textContent = text;
    this.arena.appendChild(p);
    setTimeout(function () { if (p.parentNode) p.remove(); }, 800);
  };

  WordRainGame.prototype._renderItemHighlights = function () {
    var active = this.activeItem;
    var prefix = this.typedPrefix;
    for (var i = 0; i < this.items.length; i++) {
      var it = this.items[i];
      var textEl = it.el.querySelector('.rw-text');
      var fillEl = it.el.querySelector('.rw-prog-fill');
      if (active && it.id === active.id) {
        it.el.classList.add('rw-locked');
        if (textEl) {
          textEl.innerHTML =
            '<span class="rw-typed">' + escapeHtml(prefix) + '</span>' +
            '<span class="rw-rest">' + escapeHtml(it.word.slice(prefix.length)) + '</span>';
        }
        if (fillEl) {
          fillEl.style.width = ((prefix.length / it.word.length) * 100).toFixed(1) + '%';
        }
      } else {
        it.el.classList.remove('rw-locked');
        if (textEl) {
          textEl.innerHTML = '<span class="rw-rest">' + escapeHtml(it.word) + '</span>';
        }
        if (fillEl) {
          fillEl.style.width = '0%';
        }
      }
    }
  };

  WordRainGame.prototype._multiplier = function () {
    if (this.combo >= 40) return 5;
    if (this.combo >= 25) return 4;
    if (this.combo >= 15) return 3;
    if (this.combo >= 7) return 2;
    return 1;
  };

  WordRainGame.prototype._drawScene = function (w, h, dt, nowSec) {
    var ctx = this.fxCtx;
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);

    var accent = getCss('--accent', '#f0b44c');
    var ok = getCss('--ok', '#5bc995');

    // 1. Subtle parallax drifting stars
    for (var s = 0; s < this.stars.length; s++) {
      var st = this.stars[s];
      st.y += st.vy * dt;
      if (st.y > h + 4) {
        st.y = -4;
        st.x = Math.random() * w;
      }
      var twinkle = 0.72 + Math.sin(nowSec * 2 + st.phase) * 0.28;
      ctx.globalAlpha = st.alpha * twinkle;
      ctx.fillStyle = '#c8d6e5';
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 2. Active persistent lock-on guide beam from launcher to locked word
    var lx = w / 2;
    var ly = h - 18;
    if (this.activeItem) {
      var tx = this.activeItem.x + (this.activeItem.el.offsetWidth || 72) / 2;
      var ty = this.activeItem.y + (this.activeItem.el.offsetHeight || 34) / 2;
      this.aimAngle = Math.atan2(ty - ly, tx - lx);

      var grad = ctx.createLinearGradient(lx, ly, tx, ty);
      grad.addColorStop(0, accent);
      grad.addColorStop(1, 'rgba(240, 180, 76, 0.08)');
      ctx.save();
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2 + this.hitPulse * 1.8;
      ctx.globalAlpha = 0.42 + this.hitPulse * 0.28;
      ctx.setLineDash([7, 7]);
      ctx.lineDashOffset = -nowSec * 40;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Laser shot flashes
    var nextBeams = [];
    for (var b = 0; b < this.beams.length; b++) {
      var bm = this.beams[b];
      bm.life -= dt * 6.5;
      if (bm.life <= 0) continue;
      ctx.save();
      ctx.globalAlpha = bm.life * 0.85;
      ctx.strokeStyle = bm.color;
      ctx.lineWidth = 2 + bm.life * 3;
      ctx.beginPath();
      ctx.moveTo(bm.x1, bm.y1);
      ctx.lineTo(bm.x2, bm.y2);
      ctx.stroke();
      ctx.restore();
      nextBeams.push(bm);
    }
    this.beams = nextBeams;

    // 4. Expanding shockwave rings on word clear
    var nextRings = [];
    for (var r = 0; r < this.rings.length; r++) {
      var rg = this.rings[r];
      rg.life -= dt * 2.8;
      if (rg.life <= 0) continue;
      var rad = rg.r + (rg.maxR - rg.r) * (1 - rg.life);
      ctx.save();
      ctx.globalAlpha = rg.life * 0.65;
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      nextRings.push(rg);
    }
    this.rings = nextRings;

    // 5. Particles
    var alive = [];
    for (var p = 0; p < this.particles.length; p++) {
      var pt = this.particles[p];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += 0.12;
      pt.vx *= 0.97;
      pt.life -= pt.decay;
      if (pt.life <= 0) continue;
      ctx.globalAlpha = Math.max(0, pt.life);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r * (0.35 + pt.life * 0.65), 0, Math.PI * 2);
      ctx.fill();
      alive.push(pt);
    }
    this.particles = alive;
    ctx.globalAlpha = 1;

    // 6. Sleek bottom launcher turret
    this.hitPulse = Math.max(0, this.hitPulse - dt * 5);
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(this.aimAngle + Math.PI / 2);
    ctx.fillStyle = this.activeItem ? accent : ok;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.moveTo(0, -14 - this.hitPulse * 3);
    ctx.lineTo(7, 4);
    ctx.lineTo(-7, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.2;
    ctx.beginPath();
    ctx.arc(lx, ly + 2, 18 + this.hitPulse * 4, Math.PI, 0);
    ctx.fill();
    ctx.restore();
  };

  WordRainGame.prototype._loop = function (ts) {
    if (!this.running || this.paused) return;
    if (!this.lastTime) this.lastTime = ts;
    var dt = Math.min(0.06, (ts - this.lastTime) / 1000);
    this.lastTime = ts;
    this.elapsedActiveSec += dt;

    var prof = this.getProfile();
    var arenaW = this.arena.clientWidth || 820;
    var arenaH = this.arena.clientHeight || 440;
    var groundY = arenaH - 46;

    // Wave breather pause
    if (this.waveBreatherTimer > 0) {
      this.waveBreatherTimer -= dt;
    } else {
      var maxAllowed = Math.min(prof.maxOnScreenCap, prof.maxOnScreenBase + Math.floor((this.wave - 1) / 3));
      var spawnInterval = Math.max(prof.spawnMin, prof.spawnBase - (this.wave - 1) * prof.spawnStep);
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0 && this.items.length < maxAllowed) {
        this._spawnWord();
        this.spawnTimer = spawnInterval;
      }
    }

    // Move words + update danger proximity tint
    var survived = [];
    for (var i = 0; i < this.items.length; i++) {
      var it = this.items[i];
      it.y += it.speed * dt;
      var ratio = it.y / Math.max(1, groundY);
      if (ratio >= 0.78) {
        it.el.classList.add('rw-danger');
        it.el.classList.remove('rw-warn', 'rw-safe');
      } else if (ratio >= 0.54) {
        it.el.classList.add('rw-warn');
        it.el.classList.remove('rw-danger', 'rw-safe');
      } else {
        it.el.classList.add('rw-safe');
        it.el.classList.remove('rw-warn', 'rw-danger');
      }

      if (it.y >= groundY) {
        this._emitBurst(it.x + (it.el.offsetWidth || 60) / 2, groundY + 12, getCss('--err', '#ee6a71'), 16, 1.15);
        this._emitRing(it.x + (it.el.offsetWidth || 60) / 2, groundY + 12, getCss('--err', '#ee6a71'));
        it.el.remove();
        if (this.activeItem && this.activeItem.id === it.id) {
          this.activeItem = null;
          this.typedPrefix = '';
        }
        this.lives -= 1;
        this.combo = 0;
        this._emitHud();
        if (this.lives <= 0) {
          this._drawScene(arenaW, arenaH, dt, ts / 1000);
          this._finish();
          return;
        }
      } else {
        it.el.style.top = it.y.toFixed(1) + 'px';
        survived.push(it);
      }
    }
    this.items = survived;

    this._drawScene(arenaW, arenaH, dt, ts / 1000);
    this.rafId = root.requestAnimationFrame(this._loop.bind(this));
  };

  WordRainGame.prototype._finish = function () {
    this.stop();
    var dur = Math.max(1, this.elapsedActiveSec);
    var totalTries = this.charsTyped + this.mistakes;
    var acc = totalTries > 0 ? Math.round((this.charsTyped / totalTries) * 100) : 100;
    var wpm = dur >= 1 ? Math.round((this.charsTyped / 5) / (dur / 60)) : 0;

    if (this.opts.onGameOver) {
      this.opts.onGameOver({
        score: this.score,
        wave: this.wave,
        cleared: this.cleared,
        maxCombo: this.maxCombo,
        charsTyped: this.charsTyped,
        mistakes: this.mistakes,
        acc: acc,
        wpm: wpm,
        durationSec: dur
      });
    }
  };

  WordRainGame.prototype._emitHud = function () {
    if (this.opts.onHud) {
      var totalTries = this.charsTyped + this.mistakes;
      var acc = totalTries > 0 ? Math.round((this.charsTyped / totalTries) * 100) : 100;
      this.opts.onHud({
        score: this.score,
        wave: this.wave,
        lives: this.lives,
        maxLives: this.maxLives,
        combo: this.combo,
        mult: this._multiplier(),
        cleared: this.cleared,
        acc: acc,
        paused: this.paused,
        activeWord: this.activeItem ? this.activeItem.word : null,
        nextChar: this.activeItem ? this.activeItem.word[this.typedPrefix.length] : null
      });
    }
  };

  function getCss(name, fallback) {
    try {
      return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
    } catch (e) {
      return fallback;
    }
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  root.Keycraft = root.Keycraft || {};
  root.Keycraft.Game = {
    WordRainGame: WordRainGame,
    POOLS: POOLS,
    DIFFICULTIES: DIFFICULTIES
  };
})(window);
