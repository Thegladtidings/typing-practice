/* =========================================================
   Keycraft.Effects — Lightweight Canvas 2D particle sparks,
   confetti bursts & floating combo popups (0% idle CPU)
   ========================================================= */
(function (root) {
  'use strict';

  var stageCanvas = null;
  var stageCtx = null;
  var confettiCanvas = null;
  var confettiCtx = null;
  var popupLayer = null;

  var stageParticles = [];
  var confettiParticles = [];
  var stageRaf = null;
  var confettiRaf = null;
  var mode = 'full'; // 'full' | 'subtle' | 'off'

  var CONFETTI_COLORS = ['#f0b44c', '#5bc995', '#6ea2cc', '#d9778b', '#b07ed9', '#ffffff'];

  function prefersReducedMotion() {
    try {
      return root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
      return false;
    }
  }

  function effectiveMode() {
    if (mode === 'off' || prefersReducedMotion()) return 'off';
    return mode;
  }

  function init(opts) {
    var o = opts || {};
    stageCanvas = o.stageCanvas || null;
    confettiCanvas = o.confettiCanvas || null;
    popupLayer = o.popupLayer || null;
    if (stageCanvas) stageCtx = stageCanvas.getContext('2d');
    if (confettiCanvas) confettiCtx = confettiCanvas.getContext('2d');
    resize();
    root.addEventListener('resize', resize);
  }

  function setMode(nextMode) {
    mode = nextMode || 'full';
  }

  function resize() {
    var dpr = Math.min(2, root.devicePixelRatio || 1);
    if (stageCanvas && stageCanvas.parentElement) {
      var rect = stageCanvas.parentElement.getBoundingClientRect();
      stageCanvas.width = Math.max(1, Math.floor(rect.width * dpr));
      stageCanvas.height = Math.max(1, Math.floor(rect.height * dpr));
      if (stageCtx) stageCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    if (confettiCanvas) {
      confettiCanvas.width = Math.max(1, Math.floor(root.innerWidth * dpr));
      confettiCanvas.height = Math.max(1, Math.floor(root.innerHeight * dpr));
      if (confettiCtx) confettiCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function readCssColor(varName, fallback) {
    try {
      var val = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
      return val || fallback;
    } catch (e) {
      return fallback;
    }
  }

  function spawnKeySpark(x, y, isCorrect, combo) {
    var m = effectiveMode();
    if (m === 'off' || !stageCtx || !stageCanvas) return;

    // Ensure canvas stays matched if layout changed
    var rect = stageCanvas.parentElement.getBoundingClientRect();
    if (Math.abs(stageCanvas.clientWidth - rect.width) > 4 || Math.abs(stageCanvas.clientHeight - rect.height) > 4) {
      resize();
    }

    var color = isCorrect
      ? (combo >= 30 ? readCssColor('--ok', '#5bc995') : readCssColor('--accent', '#f0b44c'))
      : readCssColor('--err', '#ee6a71');

    var baseCount = m === 'subtle' ? (isCorrect ? 3 : 5) : (isCorrect ? Math.min(11, 5 + Math.floor((combo || 0) / 10)) : 8);

    for (var i = 0; i < baseCount; i++) {
      var angle = Math.random() * Math.PI * 2;
      var speed = (isCorrect ? 1.4 : 2.1) + Math.random() * (isCorrect ? 2.6 : 3.2);
      stageParticles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (isCorrect ? 1.2 : 0.4),
        size: (isCorrect ? 2.2 : 2.8) + Math.random() * 2.2,
        alpha: 1,
        life: 1,
        decay: 0.032 + Math.random() * 0.025,
        color: color,
        shape: isCorrect && combo >= 25 && i % 3 === 0 ? 'ring' : 'dot'
      });
    }

    if (!stageRaf) {
      stageRaf = root.requestAnimationFrame(tickStage);
    }
  }

  function tickStage() {
    if (!stageCtx || !stageCanvas) {
      stageRaf = null;
      return;
    }
    var w = stageCanvas.clientWidth || stageCanvas.width;
    var h = stageCanvas.clientHeight || stageCanvas.height;
    stageCtx.clearRect(0, 0, w, h);

    var next = [];
    for (var i = 0; i < stageParticles.length; i++) {
      var p = stageParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.11;
      p.vx *= 0.96;
      p.life -= p.decay;
      if (p.life <= 0) continue;

      stageCtx.globalAlpha = Math.max(0, p.life);
      if (p.shape === 'ring') {
        stageCtx.strokeStyle = p.color;
        stageCtx.lineWidth = 1.6;
        stageCtx.beginPath();
        stageCtx.arc(p.x, p.y, p.size * (2.2 - p.life), 0, Math.PI * 2);
        stageCtx.stroke();
      } else {
        stageCtx.fillStyle = p.color;
        stageCtx.beginPath();
        stageCtx.arc(p.x, p.y, p.size * (0.4 + p.life * 0.6), 0, Math.PI * 2);
        stageCtx.fill();
      }
      next.push(p);
    }
    stageCtx.globalAlpha = 1;
    stageParticles = next;

    if (stageParticles.length > 0) {
      stageRaf = root.requestAnimationFrame(tickStage);
    } else {
      stageCtx.clearRect(0, 0, w, h);
      stageRaf = null;
    }
  }

  function spawnFloatingText(x, y, text, colorVar) {
    var m = effectiveMode();
    if (m === 'off' || !popupLayer) return;

    var el = document.createElement('div');
    el.className = 'fx-float-text';
    el.textContent = text;
    el.style.left = Math.max(40, Math.min(popupLayer.clientWidth - 40, x)) + 'px';
    el.style.top = Math.max(12, y - 16) + 'px';
    if (colorVar) {
      el.style.color = 'var(' + colorVar + ')';
    }
    popupLayer.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 950);
  }

  function spawnConfetti(big) {
    var m = effectiveMode();
    if (m === 'off' || !confettiCtx || !confettiCanvas) return;
    resize();

    var w = root.innerWidth;
    var h = root.innerHeight;
    var count = m === 'subtle' ? 28 : (big ? 110 : 60);

    for (var i = 0; i < count; i++) {
      var fromLeft = i % 2 === 0;
      var startX = fromLeft ? w * (0.18 + Math.random() * 0.16) : w * (0.66 + Math.random() * 0.16);
      var startY = h * (0.28 + Math.random() * 0.15);
      var angle = fromLeft ? (-Math.PI * 0.28 - Math.random() * 0.55) : (-Math.PI * 0.72 + Math.random() * 0.55);
      var speed = 5 + Math.random() * 7;

      confettiParticles.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.24,
        life: 1,
        decay: 0.008 + Math.random() * 0.006,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)]
      });
    }

    if (!confettiRaf) {
      confettiRaf = root.requestAnimationFrame(tickConfetti);
    }
  }

  function tickConfetti() {
    if (!confettiCtx || !confettiCanvas) {
      confettiRaf = null;
      return;
    }
    var w = root.innerWidth;
    var h = root.innerHeight;
    confettiCtx.clearRect(0, 0, w, h);

    var next = [];
    for (var i = 0; i < confettiParticles.length; i++) {
      var c = confettiParticles[i];
      c.x += c.vx;
      c.y += c.vy;
      c.vy += 0.22;
      c.vx *= 0.99;
      c.rot += c.vrot;
      c.life -= c.decay;
      if (c.life <= 0 || c.y > h + 40) continue;

      confettiCtx.save();
      confettiCtx.translate(c.x, c.y);
      confettiCtx.rotate(c.rot);
      confettiCtx.globalAlpha = Math.min(1, c.life * 1.4);
      confettiCtx.fillStyle = c.color;
      confettiCtx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      confettiCtx.restore();
      next.push(c);
    }
    confettiCtx.globalAlpha = 1;
    confettiParticles = next;

    if (confettiParticles.length > 0) {
      confettiRaf = root.requestAnimationFrame(tickConfetti);
    } else {
      confettiCtx.clearRect(0, 0, w, h);
      confettiRaf = null;
    }
  }

  root.Keycraft = root.Keycraft || {};
  root.Keycraft.Effects = {
    init: init,
    setMode: setMode,
    resize: resize,
    spawnKeySpark: spawnKeySpark,
    spawnFloatingText: spawnFloatingText,
    spawnConfetti: spawnConfetti
  };
})(window);
