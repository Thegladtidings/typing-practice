/* =========================================================
   Keycraft.Engine — Decoupled typing session state machine
   Supports Standard, Stop-on-Error, Flow, Auto-Indent,
   Timed tests, First-Try Accuracy, Per-Key Latency & Timeline
   ========================================================= */
(function (root) {
  'use strict';

  function TypingEngine(options) {
    this.options = Object.assign({
      text: '',
      mode: 'standard',     // 'standard' | 'stop' | 'flow'
      timeLimitSec: null,   // null for full text completion, or integer seconds
      autoIndent: true,
      onExtendText: null,   // optional callback() returning extra text when near end in timed mode
      onUpdate: null,
      onKeyFeedback: null,
      onComplete: null
    }, options || {});

    this.reset(this.options.text);
  }

  TypingEngine.prototype.reset = function (newText) {
    if (typeof newText === 'string') {
      this.options.text = newText;
    }
    this.stopTimer();

    var text = this.options.text || '';
    this.chars = [];
    for (var i = 0; i < text.length; i++) {
      this.chars.push({
        expected: text[i],
        state: 'pending', // 'pending' | 'correct' | 'incorrect' | 'fixed'
        everWrong: false
      });
    }

    this.cursor = 0;
    this.started = false;
    this.finished = false;
    this.paused = false;
    this.startTime = 0;
    this.segmentStartTime = 0;
    this.accumulatedElapsedMs = 0;
    this.endTime = 0;
    this.lastKeyTime = 0;

    this.totalKeystrokes = 0;
    this.firstTryErrors = 0;
    this.streak = 0;
    this.maxStreak = 0;

    this.perKeyStats = {};
    this.samples = [];
    this.lastSampleSec = 0;
    this.errorsInCurrentSec = 0;
    this.timerId = null;
  };

  TypingEngine.prototype.setMode = function (mode) {
    if (['standard', 'stop', 'flow'].indexOf(mode) !== -1) {
      this.options.mode = mode;
    }
  };

  TypingEngine.prototype.setAutoIndent = function (enabled) {
    this.options.autoIndent = Boolean(enabled);
  };

  TypingEngine.prototype.appendText = function (extraText) {
    if (!extraText) return;
    var chunk = ' ' + extraText;
    for (var i = 0; i < chunk.length; i++) {
      this.chars.push({
        expected: chunk[i],
        state: 'pending',
        everWrong: false
      });
    }
    this.options.text += chunk;
  };

  TypingEngine.prototype.startIfNeeded = function (nowMs) {
    if (this.started && !this.paused) return;
    if (!this.started) {
      this.started = true;
      this.startTime = nowMs;
      this.accumulatedElapsedMs = 0;
      this.lastSampleSec = 0;
    }
    this.paused = false;
    this.segmentStartTime = nowMs;
    this.lastKeyTime = nowMs;

    var self = this;
    this.stopTimer();
    this.timerId = setInterval(function () {
      self._tick();
    }, 200);
  };

  TypingEngine.prototype.pause = function (nowOverride) {
    if (!this.started || this.finished || this.paused) return;
    var now = typeof nowOverride === 'number' ? nowOverride : Date.now();
    this.accumulatedElapsedMs += Math.max(0, now - this.segmentStartTime);
    this.segmentStartTime = 0;
    this.paused = true;
    this.stopTimer();
  };

  TypingEngine.prototype.exportState = function (nowOverride) {
    var now = typeof nowOverride === 'number' ? nowOverride : Date.now();
    var elapsedMs = this.accumulatedElapsedMs;
    if (this.started && !this.paused && !this.finished && this.segmentStartTime > 0) {
      elapsedMs += Math.max(0, now - this.segmentStartTime);
    } else if (this.finished && this.endTime > 0) {
      elapsedMs = this.accumulatedElapsedMs;
    }
    var stateCode = { pending: 'p', correct: 'c', incorrect: 'i', fixed: 'f' };
    var packed = '';
    for (var i = 0; i < this.chars.length; i++) {
      var slot = this.chars[i];
      var code = stateCode[slot.state] || 'p';
      packed += slot.everWrong ? code.toUpperCase() : code;
    }
    return {
      cursor: this.cursor,
      packed: packed,
      started: this.started,
      accumulatedElapsedMs: Math.round(elapsedMs),
      totalKeystrokes: this.totalKeystrokes,
      firstTryErrors: this.firstTryErrors,
      streak: this.streak,
      maxStreak: this.maxStreak,
      perKeyStats: JSON.parse(JSON.stringify(this.perKeyStats || {})),
      samples: (this.samples || []).slice(-180),
      lastSampleSec: this.lastSampleSec,
      errorsInCurrentSec: this.errorsInCurrentSec
    };
  };

  TypingEngine.prototype.restoreState = function (saved) {
    if (!saved || typeof saved !== 'object') return false;
    var decode = { p: 'pending', c: 'correct', i: 'incorrect', f: 'fixed' };
    var packed = String(saved.packed || '');
    var len = Math.min(this.chars.length, packed.length);
    for (var i = 0; i < len; i++) {
      var ch = packed[i];
      var low = ch.toLowerCase();
      this.chars[i].state = decode[low] || 'pending';
      this.chars[i].everWrong = ch !== low;
    }
    this.cursor = Math.max(0, Math.min(this.chars.length, parseInt(saved.cursor, 10) || 0));
    this.started = Boolean(saved.started && this.cursor > 0);
    this.finished = false;
    this.paused = this.started; // Wait silently for user's next keystroke to resume timer
    this.accumulatedElapsedMs = Math.max(0, Number(saved.accumulatedElapsedMs) || 0);
    this.segmentStartTime = 0;
    this.lastKeyTime = 0;
    this.totalKeystrokes = Math.max(0, parseInt(saved.totalKeystrokes, 10) || 0);
    this.firstTryErrors = Math.max(0, parseInt(saved.firstTryErrors, 10) || 0);
    this.streak = Math.max(0, parseInt(saved.streak, 10) || 0);
    this.maxStreak = Math.max(0, parseInt(saved.maxStreak, 10) || 0);
    this.perKeyStats = saved.perKeyStats && typeof saved.perKeyStats === 'object' ? saved.perKeyStats : {};
    this.samples = Array.isArray(saved.samples) ? saved.samples : [];
    this.lastSampleSec = Math.max(0, parseInt(saved.lastSampleSec, 10) || 0);
    this.errorsInCurrentSec = Math.max(0, parseInt(saved.errorsInCurrentSec, 10) || 0);
    this.stopTimer();
    this._emitUpdate();
    return true;
  };

  TypingEngine.prototype.stopTimer = function () {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  };

  TypingEngine.prototype._recordKeyStat = function (expectedChar, isCorrect, latencyMs) {
    var k = expectedChar === '\n' ? 'Enter' : (expectedChar === ' ' ? 'Space' : (expectedChar === '\t' ? 'Tab' : expectedChar.toLowerCase()));
    if (!this.perKeyStats[k]) {
      this.perKeyStats[k] = { hits: 0, misses: 0, totalLatencyMs: 0, latencyCount: 0 };
    }
    var bucket = this.perKeyStats[k];
    if (isCorrect) {
      bucket.hits += 1;
    } else {
      bucket.misses += 1;
    }
    if (latencyMs > 10 && latencyMs <= 3000) {
      bucket.totalLatencyMs += latencyMs;
      bucket.latencyCount += 1;
    }
  };

  TypingEngine.prototype._skipLeadingIndent = function () {
    if (!this.options.autoIndent) return;
    while (this.cursor < this.chars.length && this.chars[this.cursor].expected === ' ') {
      this.chars[this.cursor].state = 'correct';
      this.cursor += 1;
    }
  };

  TypingEngine.prototype.handleInput = function (rawKey, nowOverride) {
    if (this.finished || this.chars.length === 0) return null;

    var now = typeof nowOverride === 'number' ? nowOverride : Date.now();
    var mode = this.options.mode;

    // Handle Backspace
    if (rawKey === 'Backspace') {
      if (!this.started || mode === 'flow' || mode === 'stop') {
        return { action: 'ignored' };
      }
      if (this.cursor > 0) {
        this.cursor -= 1;
        this.chars[this.cursor].state = 'pending';
        this._emitUpdate();
        return { action: 'backspace', cursor: this.cursor };
      }
      return { action: 'ignored' };
    }

    // Handle Tab inside code snippets
    if (rawKey === 'Tab') {
      var curExpected = this.chars[this.cursor].expected;
      if (curExpected === '\t') {
        rawKey = '\t';
      } else if (curExpected === ' ' && (this.cursor === 0 || this.chars[this.cursor - 1].expected === '\n' || this.chars[this.cursor - 1].expected === ' ')) {
        // Consume up to 2 indent spaces cleanly
        this.startIfNeeded(now);
        var consumed = 0;
        while (consumed < 2 && this.cursor < this.chars.length && this.chars[this.cursor].expected === ' ') {
          this.chars[this.cursor].state = 'correct';
          this.totalKeystrokes += 1;
          this.streak += 1;
          if (this.streak > this.maxStreak) this.maxStreak = this.streak;
          this.cursor += 1;
          consumed += 1;
        }
        this.lastKeyTime = now;
        this._checkFinishOrExtend(now);
        this._emitUpdate();
        return { action: 'typed', isCorrect: true, key: 'Tab', cursor: this.cursor };
      } else {
        return { action: 'ignored' };
      }
    }

    // Normalize printable input / Enter
    var typedChar = rawKey === 'Enter' ? '\n' : rawKey;
    if (!typedChar || typedChar.length !== 1) {
      return { action: 'ignored' };
    }

    var wasRunning = this.started && !this.paused;
    this.startIfNeeded(now);
    var latency = (this.totalKeystrokes === 0 || !wasRunning) ? 0 : (now - this.lastKeyTime);
    this.lastKeyTime = now;

    var slot = this.chars[this.cursor];
    var isCorrect = typedChar === slot.expected;

    this.totalKeystrokes += 1;
    this._recordKeyStat(slot.expected, isCorrect, latency);

    if (isCorrect) {
      slot.state = slot.everWrong ? 'fixed' : 'correct';
      this.streak += 1;
      if (this.streak > this.maxStreak) this.maxStreak = this.streak;
      this.cursor += 1;
      if (slot.expected === '\n') {
        this._skipLeadingIndent();
      }
    } else {
      this.firstTryErrors += 1;
      this.errorsInCurrentSec += 1;
      this.streak = 0;
      slot.everWrong = true;

      if (mode === 'stop') {
        // Keep cursor on this slot until corrected
        if (this.options.onKeyFeedback) {
          this.options.onKeyFeedback({ key: typedChar, expected: slot.expected, isCorrect: false, stopped: true });
        }
        this._emitUpdate();
        return { action: 'error-stop', isCorrect: false, expected: slot.expected, key: typedChar };
      } else {
        slot.state = 'incorrect';
        this.cursor += 1;
        if (slot.expected === '\n') {
          this._skipLeadingIndent();
        }
      }
    }

    if (this.options.onKeyFeedback) {
      this.options.onKeyFeedback({ key: typedChar, expected: slot.expected, isCorrect: isCorrect, stopped: false });
    }

    this._checkFinishOrExtend(now);
    this._emitUpdate();
    return { action: 'typed', isCorrect: isCorrect, key: typedChar, expected: slot.expected, cursor: this.cursor };
  };

  TypingEngine.prototype._checkFinishOrExtend = function (now) {
    var remaining = this.chars.length - this.cursor;
    if (this.options.timeLimitSec && remaining < 60 && typeof this.options.onExtendText === 'function') {
      var extra = this.options.onExtendText();
      if (extra) this.appendText(extra);
    }

    if (!this.options.timeLimitSec && this.cursor >= this.chars.length) {
      this.finish(now);
    } else if (this.options.timeLimitSec && this.cursor >= this.chars.length) {
      this.finish(now);
    }
  };

  TypingEngine.prototype._tick = function () {
    if (!this.started || this.finished || this.paused) return;
    var now = Date.now();
    var elapsedSec = (this.accumulatedElapsedMs + Math.max(0, now - this.segmentStartTime)) / 1000;
    var wholeSec = Math.floor(elapsedSec);

    if (wholeSec > this.lastSampleSec && wholeSec >= 1) {
      var snap = this.getSnapshot(now);
      this.samples.push({
        t: wholeSec,
        wpm: snap.wpm,
        rawWpm: snap.rawWpm,
        errors: this.errorsInCurrentSec
      });
      this.errorsInCurrentSec = 0;
      this.lastSampleSec = wholeSec;
    }

    if (this.options.timeLimitSec && elapsedSec >= this.options.timeLimitSec) {
      this.finish(now);
      return;
    }

    this._emitUpdate();
  };

  TypingEngine.prototype.finish = function (nowOverride) {
    if (this.finished) return;
    var endNow = typeof nowOverride === 'number' ? nowOverride : Date.now();
    if (this.started && !this.paused && this.segmentStartTime > 0) {
      this.accumulatedElapsedMs += Math.max(0, endNow - this.segmentStartTime);
      this.segmentStartTime = 0;
    }
    this.finished = true;
    this.paused = false;
    this.endTime = endNow;
    this.stopTimer();

    var snap = this.getSnapshot(this.endTime);
    if (!this.samples.length || this.samples[this.samples.length - 1].t < Math.ceil(snap.elapsedSec)) {
      this.samples.push({
        t: Math.max(1, Math.round(snap.elapsedSec)),
        wpm: snap.wpm,
        rawWpm: snap.rawWpm,
        errors: this.errorsInCurrentSec
      });
    }

    var result = Object.assign({}, snap, {
      samples: this.samples.slice(),
      perKeyStats: this.perKeyStats,
      durationSec: snap.elapsedSec,
      chars: this.cursor
    });

    this._emitUpdate();
    if (typeof this.options.onComplete === 'function') {
      this.options.onComplete(result);
    }
    return result;
  };

  TypingEngine.prototype.getSnapshot = function (nowOverride) {
    var now = this.finished ? this.endTime : (typeof nowOverride === 'number' ? nowOverride : Date.now());
    var elapsedMs = this.accumulatedElapsedMs;
    if (this.started && !this.paused && !this.finished && this.segmentStartTime > 0) {
      elapsedMs += Math.max(0, now - this.segmentStartTime);
    }
    var elapsedSec = this.started ? Math.max(0.05, elapsedMs / 1000) : 0;
    if (this.options.timeLimitSec && elapsedSec > this.options.timeLimitSec) {
      elapsedSec = this.options.timeLimitSec;
    }
    var remainingSec = this.options.timeLimitSec ? Math.max(0, this.options.timeLimitSec - elapsedSec) : null;

    var correctCount = 0;
    var uncorrectedErrors = 0;
    for (var i = 0; i < this.cursor && i < this.chars.length; i++) {
      var st = this.chars[i].state;
      if (st === 'correct' || st === 'fixed') correctCount += 1;
      else if (st === 'incorrect') uncorrectedErrors += 1;
    }

    var minutes = elapsedSec / 60;
    var wpm = 0;
    var rawWpm = 0;
    // Guard against huge spikes during the very first 0.5 seconds
    if (minutes >= 0.008) {
      wpm = Math.max(0, Math.round((correctCount / 5) / minutes));
      rawWpm = Math.max(0, Math.round((this.totalKeystrokes / 5) / minutes));
    }

    var acc = this.totalKeystrokes > 0
      ? Math.max(0, Math.min(100, Math.round(((this.totalKeystrokes - this.firstTryErrors) / this.totalKeystrokes) * 100)))
      : 100;

    var finalAcc = this.cursor > 0
      ? Math.max(0, Math.min(100, Math.round((correctCount / this.cursor) * 100)))
      : 100;

    var progress = this.options.timeLimitSec
      ? Math.min(100, (elapsedSec / this.options.timeLimitSec) * 100)
      : (this.chars.length > 0 ? Math.min(100, (this.cursor / this.chars.length) * 100) : 0);

    return {
      cursor: this.cursor,
      totalChars: this.chars.length,
      started: this.started,
      finished: this.finished,
      elapsedSec: elapsedSec,
      remainingSec: remainingSec,
      wpm: wpm,
      rawWpm: rawWpm,
      acc: acc,
      finalAcc: finalAcc,
      errors: this.firstTryErrors,
      uncorrectedErrors: uncorrectedErrors,
      totalKeystrokes: this.totalKeystrokes,
      streak: this.streak,
      maxStreak: this.maxStreak,
      progress: progress,
      nextChar: this.cursor < this.chars.length ? this.chars[this.cursor].expected : null
    };
  };

  TypingEngine.prototype._emitUpdate = function () {
    if (typeof this.options.onUpdate === 'function') {
      this.options.onUpdate(this.getSnapshot());
    }
  };

  TypingEngine.prototype.destroy = function () {
    this.stopTimer();
  };

  root.Keycraft = root.Keycraft || {};
  root.Keycraft.Engine = TypingEngine;
})(window);
