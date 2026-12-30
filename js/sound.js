/* =========================================================
   Keycraft.Sound — Offline Web Audio API keystroke synthesizer
   Zero external audio files required
   ========================================================= */
(function (root) {
  'use strict';

  var ctx = null;
  var noiseBuffer = null;

  function ensureContext() {
    if (ctx) {
      if (ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }
      return ctx;
    }
    var AudioCtx = root.AudioContext || root.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      ctx = new AudioCtx();
      createNoiseBuffer();
      return ctx;
    } catch (e) {
      return null;
    }
  }

  function createNoiseBuffer() {
    if (!ctx) return;
    var sampleRate = ctx.sampleRate;
    var length = Math.floor(sampleRate * 0.08);
    var buffer = ctx.createBuffer(1, length, sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleRate * 0.014));
    }
    noiseBuffer = buffer;
  }

  function pitchShiftForKey(key) {
    if (!key) return 1;
    if (key === ' ' || key === 'Space') return 0.78;
    if (key === 'Enter' || key === 'Backspace') return 0.85;
    var code = key.charCodeAt(0) || 65;
    return 0.94 + ((code % 11) / 11) * 0.14;
  }

  function playKey(mode, volume, isCorrect, keyLabel) {
    if (!mode || mode === 'off' || !volume || volume <= 0) return;
    var ac = ensureContext();
    if (!ac) return;

    var now = ac.currentTime;
    var gainScale = Math.min(1, Math.max(0.02, volume));
    var shift = pitchShiftForKey(keyLabel);

    if (!isCorrect) {
      // Gentle dull muted thud for mistakes
      var errOsc = ac.createOscillator();
      var errGain = ac.createGain();
      errOsc.type = 'triangle';
      errOsc.frequency.setValueAtTime(125, now);
      errOsc.frequency.exponentialRampToValueAtTime(68, now + 0.075);
      errGain.gain.setValueAtTime(0.22 * gainScale, now);
      errGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      errOsc.connect(errGain);
      errGain.connect(ac.destination);
      errOsc.start(now);
      errOsc.stop(now + 0.085);
      return;
    }

    if (mode === 'thock') {
      // Warm tactile mechanical thock: resonant low-mid body + short filtered noise
      var osc = ac.createOscillator();
      var oscGain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(195 * shift, now);
      osc.frequency.exponentialRampToValueAtTime(72 * shift, now + 0.048);
      oscGain.gain.setValueAtTime(0.24 * gainScale, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.connect(oscGain);
      oscGain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.06);

      if (noiseBuffer) {
        var ns = ac.createBufferSource();
        ns.buffer = noiseBuffer;
        var filter = ac.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1150 * shift, now);
        filter.Q.setValueAtTime(1.4, now);
        var nGain = ac.createGain();
        nGain.gain.setValueAtTime(0.16 * gainScale, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
        ns.connect(filter);
        filter.connect(nGain);
        nGain.connect(ac.destination);
        ns.start(now);
        ns.stop(now + 0.04);
      }
      return;
    }

    if (mode === 'click') {
      // Crisp light tactile switch click
      if (noiseBuffer) {
        var src = ac.createBufferSource();
        src.buffer = noiseBuffer;
        var bp = ac.createBiquadFilter();
        bp.type = 'highpass';
        bp.frequency.setValueAtTime(2200 * shift, now);
        var g = ac.createGain();
        g.gain.setValueAtTime(0.22 * gainScale, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.022);
        src.connect(bp);
        bp.connect(g);
        g.connect(ac.destination);
        src.start(now);
        src.stop(now + 0.026);
      }
      var tick = ac.createOscillator();
      var tGain = ac.createGain();
      tick.type = 'square';
      tick.frequency.setValueAtTime(980 * shift, now);
      tick.frequency.exponentialRampToValueAtTime(420 * shift, now + 0.012);
      tGain.gain.setValueAtTime(0.055 * gainScale, now);
      tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.014);
      tick.connect(tGain);
      tGain.connect(ac.destination);
      tick.start(now);
      tick.stop(now + 0.018);
      return;
    }

    if (mode === 'typewriter') {
      // Classic metallic clack + heavier return on Enter/Space
      var isBig = keyLabel === 'Enter' || keyLabel === ' ' || keyLabel === 'Space';
      var body = ac.createOscillator();
      var bGain = ac.createGain();
      body.type = 'sawtooth';
      body.frequency.setValueAtTime((isBig ? 160 : 340) * shift, now);
      body.frequency.exponentialRampToValueAtTime(88, now + (isBig ? 0.065 : 0.032));
      var lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(isBig ? 900 : 1800, now);
      bGain.gain.setValueAtTime(0.14 * gainScale, now);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + (isBig ? 0.07 : 0.036));
      body.connect(lp);
      lp.connect(bGain);
      bGain.connect(ac.destination);
      body.start(now);
      body.stop(now + 0.075);

      if (noiseBuffer) {
        var tw = ac.createBufferSource();
        tw.buffer = noiseBuffer;
        var twFilter = ac.createBiquadFilter();
        twFilter.type = 'bandpass';
        twFilter.frequency.setValueAtTime(isBig ? 850 : 2800 * shift, now);
        twFilter.Q.setValueAtTime(2.0, now);
        var twGain = ac.createGain();
        twGain.gain.setValueAtTime(0.28 * gainScale, now);
        twGain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
        tw.connect(twFilter);
        twFilter.connect(twGain);
        twGain.connect(ac.destination);
        tw.start(now);
        tw.stop(now + 0.042);
      }
    }
  }

  function playComplete(mode, volume, passed) {
    if (!mode || mode === 'off' || !volume || volume <= 0) return;
    var ac = ensureContext();
    if (!ac) return;

    var now = ac.currentTime;
    var gainScale = Math.min(1, Math.max(0.05, volume)) * 0.14;
    var notes = passed ? [523.25, 659.25, 783.99] : [392.0, 440.0];

    notes.forEach(function (freq, idx) {
      var osc = ac.createOscillator();
      var g = ac.createGain();
      osc.type = 'sine';
      var t = now + idx * 0.085;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(gainScale, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  root.Keycraft = root.Keycraft || {};
  root.Keycraft.Sound = {
    playKey: playKey,
    playComplete: playComplete
  };
})(window);
