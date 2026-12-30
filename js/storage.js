/* =========================================================
   Keycraft.Storage — Local persistence & analytics store
   ========================================================= */
(function (root) {
  'use strict';

  var STORAGE_KEY = 'keycraft_state_v1';
  var CUSTOM_TEXT_KEY = 'keycraft_custom_draft_v1';
  var MAX_SESSIONS = 200;

  var DEFAULT_SETTINGS = {
    theme: 'obsidian',
    errorMode: 'standard',
    caretStyle: 'bar',
    showKeyboard: true,
    showFingerColors: true,
    showHands: true,
    soundMode: 'thock',
    soundVolume: 0.45,
    autoIndent: true,
    fontSize: 'md',
    dailyGoalMinutes: 15,
    smoothCaret: true,
    blindMode: false,
    lessonIntroMode: 'auto',    // 'auto' | 'manual'
    gameEffects: 'full',        // 'full' | 'subtle' | 'off'
    showPaceRacer: true
  };

  var DEFAULT_UI = {
    lastLessonId: null,
    lastView: 'practice',
    freeTab: 'timed',
    stageFilter: 'all',
    freeMode: 'time',
    freeDuration: 30,
    freeWords: 50,
    freeStyle: 'common',
    rainPool: 'common',
    rainDifficulty: 'relaxed',
    heatmapMode: 'accuracy',
    codeTrack: 'all',
    codeMode: 'fill',
    codeDiff: 'all'
  };

  function createEmptyState() {
    return {
      version: 1,
      settings: Object.assign({}, DEFAULT_SETTINGS),
      ui: Object.assign({}, DEFAULT_UI),
      activeSession: null,
      lessons: {},
      keyStats: {},
      sessions: [],
      daily: {},
      seenIntros: {},
      badges: {},
      xp: 0,
      gameHighScore: 0,
      gameBestWave: 0,
      codeLab: {
        highScore: 0,
        bestStreak: 0,
        solvedTotal: 0,
        mastered: {}
      },
      totals: {
        chars: 0,
        seconds: 0,
        sessions: 0,
        bestWpm: 0
      }
    };
  }

  function todayKey(dateObj) {
    var d = dateObj || new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function normalizeKey(ch) {
    if (ch === '\n') return 'Enter';
    if (ch === '\t') return 'Tab';
    if (ch === ' ') return 'Space';
    return ch.toLowerCase();
  }

  var state = createEmptyState();
  var storageAvailable = true;

  function load() {
    try {
      var raw = root.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        state = mergeState(parsed);
      } else {
        state = createEmptyState();
      }
    } catch (e) {
      storageAvailable = false;
      state = createEmptyState();
    }
    return state;
  }

  function mergeState(parsed) {
    var base = createEmptyState();
    if (!parsed || typeof parsed !== 'object') return base;

    if (parsed.settings && typeof parsed.settings === 'object') {
      base.settings = Object.assign({}, DEFAULT_SETTINGS, parsed.settings);
      // Validate enum fields
      if (['obsidian', 'paper', 'terminal'].indexOf(base.settings.theme) === -1) {
        base.settings.theme = 'obsidian';
      }
      if (['standard', 'stop', 'flow'].indexOf(base.settings.errorMode) === -1) {
        base.settings.errorMode = 'standard';
      }
      if (['bar', 'block', 'underline'].indexOf(base.settings.caretStyle) === -1) {
        base.settings.caretStyle = 'bar';
      }
      if (['sm', 'md', 'lg'].indexOf(base.settings.fontSize) === -1) {
        base.settings.fontSize = 'md';
      }
      if (['off', 'thock', 'click', 'typewriter'].indexOf(base.settings.soundMode) === -1) {
        base.settings.soundMode = 'thock';
      }
      if (['auto', 'manual'].indexOf(base.settings.lessonIntroMode) === -1) {
        base.settings.lessonIntroMode = 'auto';
      }
      if (['full', 'subtle', 'off'].indexOf(base.settings.gameEffects) === -1) {
        base.settings.gameEffects = 'full';
      }
    }

    if (parsed.ui && typeof parsed.ui === 'object') {
      base.ui = Object.assign({}, DEFAULT_UI, parsed.ui);
    }
    if (parsed.activeSession && typeof parsed.activeSession === 'object' && parsed.activeSession.cfg && parsed.activeSession.engineState) {
      base.activeSession = parsed.activeSession;
    }
    if (parsed.lessons && typeof parsed.lessons === 'object') base.lessons = parsed.lessons;
    if (parsed.keyStats && typeof parsed.keyStats === 'object') base.keyStats = parsed.keyStats;
    if (Array.isArray(parsed.sessions)) base.sessions = parsed.sessions.slice(-MAX_SESSIONS);
    if (parsed.daily && typeof parsed.daily === 'object') base.daily = parsed.daily;
    if (parsed.seenIntros && typeof parsed.seenIntros === 'object') base.seenIntros = parsed.seenIntros;
    if (parsed.badges && typeof parsed.badges === 'object') base.badges = parsed.badges;
    if (typeof parsed.xp === 'number' && parsed.xp >= 0) base.xp = parsed.xp;
    if (typeof parsed.gameHighScore === 'number' && parsed.gameHighScore >= 0) base.gameHighScore = parsed.gameHighScore;
    if (typeof parsed.gameBestWave === 'number' && parsed.gameBestWave >= 0) base.gameBestWave = parsed.gameBestWave;
    if (parsed.codeLab && typeof parsed.codeLab === 'object') {
      base.codeLab = {
        highScore: Number(parsed.codeLab.highScore) || 0,
        bestStreak: Number(parsed.codeLab.bestStreak) || 0,
        solvedTotal: Number(parsed.codeLab.solvedTotal) || 0,
        mastered: (parsed.codeLab.mastered && typeof parsed.codeLab.mastered === 'object') ? parsed.codeLab.mastered : {}
      };
    }
    if (parsed.totals && typeof parsed.totals === 'object') {
      base.totals = Object.assign({}, base.totals, parsed.totals);
    }
    return base;
  }

  function save() {
    if (!storageAvailable) return false;
    try {
      root.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      return false;
    }
  }

  function getUI() {
    if (!state.ui) state.ui = Object.assign({}, DEFAULT_UI);
    return state.ui;
  }

  function updateUI(partial) {
    state.ui = Object.assign({}, DEFAULT_UI, state.ui, partial);
    save();
    return state.ui;
  }

  function saveActiveSession(payload) {
    if (!payload || !payload.cfg || !payload.engineState) {
      state.activeSession = null;
    } else {
      state.activeSession = {
        cfg: payload.cfg,
        engineState: payload.engineState,
        savedAt: Date.now()
      };
    }
    return save();
  }

  function getActiveSession() {
    if (!state.activeSession || !state.activeSession.cfg || !state.activeSession.engineState) {
      return null;
    }
    var cur = state.activeSession.engineState.cursor || 0;
    var textLen = (state.activeSession.cfg.text || '').length;
    if (cur <= 0 || cur >= textLen) return null;
    return state.activeSession;
  }

  function clearActiveSession() {
    state.activeSession = null;
    save();
  }

  function getState() {
    return state;
  }

  function updateSettings(partial) {
    state.settings = Object.assign({}, state.settings, partial);
    save();
    return state.settings;
  }

  function computeStars(wpm, acc, targetWpm, targetAcc) {
    if (!targetWpm || !targetAcc) return 0;
    if (acc >= targetAcc + 2 && wpm >= targetWpm + 8) return 3;
    if (acc >= targetAcc && wpm >= targetWpm) return 2;
    if (acc >= Math.max(88, targetAcc - 4) && wpm >= Math.max(10, Math.round(targetWpm * 0.75))) return 1;
    return 0;
  }

  function xpForLevel(level) {
    // Cumulative XP needed to reach `level` (level 1 = 0 XP)
    var total = 0;
    for (var l = 1; l < level; l++) {
      total += 120 + (l - 1) * 60;
    }
    return total;
  }

  function getLevelInfo(xpOverride) {
    var xp = typeof xpOverride === 'number' ? xpOverride : (state.xp || 0);
    var level = 1;
    while (xp >= xpForLevel(level + 1) && level < 99) {
      level += 1;
    }
    var curFloor = xpForLevel(level);
    var nextCeil = xpForLevel(level + 1);
    var inLevel = xp - curFloor;
    var needed = Math.max(1, nextCeil - curFloor);
    return {
      level: level,
      xp: xp,
      inLevel: inLevel,
      needed: needed,
      percent: Math.min(100, Math.round((inLevel / needed) * 100))
    };
  }

  function markIntroSeen(lessonId) {
    if (!lessonId) return;
    state.seenIntros[lessonId] = true;
    save();
  }

  function isIntroSeen(lessonId) {
    return Boolean(state.seenIntros && state.seenIntros[lessonId]);
  }

  function addXp(amount) {
    var before = getLevelInfo(state.xp);
    state.xp = (state.xp || 0) + Math.max(0, Math.round(amount || 0));
    var after = getLevelInfo(state.xp);
    save();
    return { gained: Math.max(0, Math.round(amount || 0)), before: before, after: after, leveledUp: after.level > before.level };
  }

  function recordGameScore(score, wave, charsTyped, durationSec) {
    var isHighScore = score > (state.gameHighScore || 0);
    if (isHighScore) state.gameHighScore = score;
    if (wave > (state.gameBestWave || 0)) state.gameBestWave = wave;

    // Count practice time toward daily goal & totals
    var day = todayKey();
    if (!state.daily[day]) {
      state.daily[day] = { seconds: 0, chars: 0, sessions: 0 };
    }
    state.daily[day].seconds += Math.max(1, Math.round(durationSec || 0));
    state.daily[day].chars += Math.max(0, charsTyped || 0);
    state.daily[day].sessions += 1;
    state.totals.chars += Math.max(0, charsTyped || 0);
    state.totals.seconds += Math.max(1, Math.round(durationSec || 0));

    var xpResult = addXp(Math.min(160, Math.max(10, Math.round(score / 12))));
    var unlocked = [];
    if (score >= 500 && !state.badges.arcade_rookie) {
      state.badges.arcade_rookie = Date.now();
      unlocked.push('arcade_rookie');
    }
    if (wave >= 5 && !state.badges.wave_rider) {
      state.badges.wave_rider = Date.now();
      unlocked.push('wave_rider');
    }
    save();
    return { isHighScore: isHighScore, xp: xpResult, unlocked: unlocked };
  }

  function recordCodeSolve(challengeId, scoreTotal, streak, charsTyped, xpAmount) {
    if (!state.codeLab) {
      state.codeLab = { highScore: 0, bestStreak: 0, solvedTotal: 0, mastered: {} };
    }
    var newlyMastered = !state.codeLab.mastered[challengeId];
    if (newlyMastered) state.codeLab.mastered[challengeId] = Date.now();
    state.codeLab.solvedTotal += 1;

    var isHighScore = scoreTotal > (state.codeLab.highScore || 0);
    if (isHighScore) state.codeLab.highScore = scoreTotal;
    if (streak > (state.codeLab.bestStreak || 0)) state.codeLab.bestStreak = streak;

    // Count toward daily goal & lifetime totals
    var day = todayKey();
    if (!state.daily[day]) {
      state.daily[day] = { seconds: 0, chars: 0, sessions: 0 };
    }
    state.daily[day].seconds += 15;
    state.daily[day].chars += Math.max(1, charsTyped || 0);
    state.totals.chars += Math.max(1, charsTyped || 0);
    state.totals.seconds += 15;

    var xpResult = addXp(xpAmount || 20);
    var masteredCount = Object.keys(state.codeLab.mastered).length;
    var unlocked = [];
    if (masteredCount >= 5 && !state.badges.code_lab_5) {
      state.badges.code_lab_5 = Date.now();
      unlocked.push('code_lab_5');
    }
    if (masteredCount >= 15 && !state.badges.code_lab_15) {
      state.badges.code_lab_15 = Date.now();
      unlocked.push('code_lab_15');
    }
    if (streak >= 10 && !state.badges.code_lab_streak_10) {
      state.badges.code_lab_streak_10 = Date.now();
      unlocked.push('code_lab_streak_10');
    }
    save();
    return {
      isHighScore: isHighScore,
      newlyMastered: newlyMastered,
      masteredCount: masteredCount,
      xp: xpResult,
      unlocked: unlocked
    };
  }

  function evaluateBadges(extra, allLessons) {
    var ctx = extra || {};
    var unlocked = [];
    function grant(id) {
      if (!state.badges[id]) {
        state.badges[id] = Date.now();
        unlocked.push(id);
      }
    }

    if (state.totals.sessions >= 1) grant('first_run');
    if (ctx.acc === 100 && (ctx.chars || 0) >= 30) grant('perfect_run');
    if ((ctx.maxStreak || 0) >= 30) grant('combo_30');
    if ((ctx.maxStreak || 0) >= 60) grant('combo_60');
    if ((ctx.wpm || 0) >= 40 && (ctx.chars || 0) >= 40) grant('speed_40');
    if ((ctx.wpm || 0) >= 65 && (ctx.chars || 0) >= 40) grant('speed_65');
    if (ctx.stars === 3) grant('three_star');
    if (getStreak() >= 3) grant('streak_3');
    if (state.totals.chars >= 5000) grant('chars_5k');

    if (Array.isArray(allLessons) && allLessons.length) {
      var stage1All = allLessons.filter(function (l) { return l.stage === 1; });
      if (stage1All.length && stage1All.every(function (l) { return getLessonProgress(l.id).passed; })) {
        grant('stage_1_clear');
      }
      var stage2All = allLessons.filter(function (l) { return l.stage === 2; });
      if (stage2All.length && stage2All.every(function (l) { return getLessonProgress(l.id).passed; })) {
        grant('stage_2_clear');
      }
      var stage6All = allLessons.filter(function (l) { return l.stage === 6; });
      if (stage6All.some(function (l) { return getLessonProgress(l.id).passed; })) {
        grant('code_wrangler');
      }
    }

    if (unlocked.length) save();
    return unlocked;
  }

  function recordSession(payload) {
    var now = Date.now();
    var stars = 0;
    var passed = false;

    if (payload.lessonId && payload.targetWpm && payload.targetAcc) {
      stars = computeStars(payload.wpm, payload.acc, payload.targetWpm, payload.targetAcc);
      passed = payload.wpm >= payload.targetWpm && payload.acc >= payload.targetAcc;

      var prev = state.lessons[payload.lessonId] || {
        bestWpm: 0,
        bestAcc: 0,
        stars: 0,
        attempts: 0,
        passed: false,
        lastPlayedAt: 0
      };

      prev.attempts += 1;
      prev.lastPlayedAt = now;
      if (payload.wpm > prev.bestWpm) prev.bestWpm = payload.wpm;
      if (payload.acc > prev.bestAcc) prev.bestAcc = payload.acc;
      if (stars > prev.stars) prev.stars = stars;
      if (passed) prev.passed = true;
      state.lessons[payload.lessonId] = prev;
    }

    // Merge per-key statistics
    if (payload.perKeyStats && typeof payload.perKeyStats === 'object') {
      Object.keys(payload.perKeyStats).forEach(function (rawKey) {
        var k = normalizeKey(rawKey);
        var incoming = payload.perKeyStats[rawKey];
        if (!state.keyStats[k]) {
          state.keyStats[k] = { hits: 0, misses: 0, totalLatencyMs: 0, latencyCount: 0 };
        }
        var target = state.keyStats[k];
        target.hits += incoming.hits || 0;
        target.misses += incoming.misses || 0;
        target.totalLatencyMs += incoming.totalLatencyMs || 0;
        target.latencyCount += incoming.latencyCount || 0;
      });
    }

    // Record session summary
    var entry = {
      id: 's_' + now + '_' + Math.floor(Math.random() * 1000),
      mode: payload.mode || 'lesson',
      lessonId: payload.lessonId || null,
      title: payload.title || 'Practice Session',
      wpm: payload.wpm,
      rawWpm: payload.rawWpm,
      acc: payload.acc,
      finalAcc: payload.finalAcc,
      errors: payload.errors,
      chars: payload.chars,
      durationSec: Math.round(payload.durationSec),
      stars: stars,
      passed: passed,
      ts: now
    };
    state.sessions.push(entry);
    if (state.sessions.length > MAX_SESSIONS) {
      state.sessions = state.sessions.slice(-MAX_SESSIONS);
    }

    // Daily bucket
    var day = todayKey(new Date(now));
    if (!state.daily[day]) {
      state.daily[day] = { seconds: 0, chars: 0, sessions: 0 };
    }
    state.daily[day].seconds += Math.max(1, Math.round(payload.durationSec));
    state.daily[day].chars += payload.chars || 0;
    state.daily[day].sessions += 1;

    // Lifetime totals
    state.totals.chars += payload.chars || 0;
    state.totals.seconds += Math.max(1, Math.round(payload.durationSec));
    state.totals.sessions += 1;
    if (payload.wpm > state.totals.bestWpm && payload.chars >= 20) {
      state.totals.bestWpm = payload.wpm;
    }

    // XP calculation
    var baseXp = Math.max(15, Math.min(90, Math.round((payload.chars || 0) * 0.25)));
    var accBonus = payload.acc >= 98 ? 30 : (payload.acc >= 95 ? 18 : (payload.acc >= 90 ? 8 : 0));
    var starBonus = stars * 16;
    var streakBonus = Math.min(40, Math.floor((payload.maxStreak || 0) / 10) * 6);
    var xpResult = addXp(baseXp + accBonus + starBonus + streakBonus);

    var unlocked = evaluateBadges({
      acc: payload.acc,
      wpm: payload.wpm,
      chars: payload.chars,
      maxStreak: payload.maxStreak || 0,
      stars: stars
    }, payload.allLessons);

    save();
    return { entry: entry, stars: stars, passed: passed, xp: xpResult, unlocked: unlocked };
  }

  function getLessonProgress(lessonId) {
    return state.lessons[lessonId] || {
      bestWpm: 0,
      bestAcc: 0,
      stars: 0,
      attempts: 0,
      passed: false,
      lastPlayedAt: 0
    };
  }

  function getRecommendedLessonId(allLessons) {
    if (!allLessons || !allLessons.length) return null;
    for (var i = 0; i < allLessons.length; i++) {
      if (!getLessonProgress(allLessons[i].id).passed) {
        return allLessons[i].id;
      }
    }
    for (var j = 0; j < allLessons.length; j++) {
      if (getLessonProgress(allLessons[j].id).stars < 3) {
        return allLessons[j].id;
      }
    }
    return allLessons[0].id;
  }

  function getTodayStats() {
    var d = state.daily[todayKey()] || { seconds: 0, chars: 0, sessions: 0 };
    return {
      seconds: d.seconds,
      chars: d.chars,
      sessions: d.sessions,
      goalSeconds: Math.max(60, (state.settings.dailyGoalMinutes || 15) * 60)
    };
  }

  function getStreak() {
    var streak = 0;
    var cursor = new Date();
    cursor.setHours(12, 0, 0, 0);

    var todayData = state.daily[todayKey(cursor)];
    if (!todayData || todayData.sessions < 1) {
      // Allow yesterday's streak to stay alive until end of today
      cursor.setDate(cursor.getDate() - 1);
    }

    while (true) {
      var k = todayKey(cursor);
      var bucket = state.daily[k];
      if (bucket && bucket.sessions >= 1) {
        streak += 1;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
      if (streak > 9999) break;
    }
    return streak;
  }

  function getWeakKeys(minSamples, count) {
    var minS = typeof minSamples === 'number' ? minSamples : 5;
    var limit = typeof count === 'number' ? count : 6;
    var items = [];
    var latencies = [];

    Object.keys(state.keyStats).forEach(function (k) {
      if (k === 'Enter' || k === 'Tab' || k === 'Space') return;
      var s = state.keyStats[k];
      var total = s.hits + s.misses;
      if (total < minS) return;
      var avgMs = s.latencyCount > 0 ? s.totalLatencyMs / s.latencyCount : 0;
      if (avgMs > 0) latencies.push(avgMs);
      items.push({
        key: k,
        hits: s.hits,
        misses: s.misses,
        total: total,
        acc: (s.hits / total) * 100,
        errorRate: s.misses / total,
        avgMs: avgMs
      });
    });

    if (!items.length) return [];

    latencies.sort(function (a, b) { return a - b; });
    var medianMs = latencies.length ? latencies[Math.floor(latencies.length / 2)] : 220;

    items.forEach(function (item) {
      var latencyPenalty = medianMs > 0 ? Math.max(0, (item.avgMs - medianMs) / medianMs) * 0.22 : 0;
      item.score = item.errorRate * 1.4 + latencyPenalty;
    });

    items.sort(function (a, b) { return b.score - a.score; });
    return items.slice(0, limit);
  }

  function saveCustomDraft(title, text, keepNewlines) {
    try {
      root.localStorage.setItem(CUSTOM_TEXT_KEY, JSON.stringify({
        title: title,
        text: text,
        keepNewlines: Boolean(keepNewlines)
      }));
    } catch (e) {
      // Ignore storage error
    }
  }

  function loadCustomDraft() {
    try {
      var raw = root.localStorage.getItem(CUSTOM_TEXT_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      // Ignore
    }
    return null;
  }

  function exportJSON() {
    return JSON.stringify(state, null, 2);
  }

  function importJSON(jsonStr) {
    var parsed = JSON.parse(jsonStr);
    if (!parsed || typeof parsed !== 'object' || !parsed.totals) {
      throw new Error('Invalid Keycraft backup file.');
    }
    state = mergeState(parsed);
    save();
    return state;
  }

  function resetAll() {
    var keepTheme = state.settings.theme;
    state = createEmptyState();
    state.settings.theme = keepTheme;
    save();
    return state;
  }

  root.Keycraft = root.Keycraft || {};
  root.Keycraft.Storage = {
    DEFAULT_SETTINGS: DEFAULT_SETTINGS,
    DEFAULT_UI: DEFAULT_UI,
    load: load,
    save: save,
    getState: getState,
    getUI: getUI,
    updateUI: updateUI,
    saveActiveSession: saveActiveSession,
    getActiveSession: getActiveSession,
    clearActiveSession: clearActiveSession,
    updateSettings: updateSettings,
    recordSession: recordSession,
    computeStars: computeStars,
    getLevelInfo: getLevelInfo,
    markIntroSeen: markIntroSeen,
    isIntroSeen: isIntroSeen,
    addXp: addXp,
    recordGameScore: recordGameScore,
    recordCodeSolve: recordCodeSolve,
    evaluateBadges: evaluateBadges,
    getLessonProgress: getLessonProgress,
    getRecommendedLessonId: getRecommendedLessonId,
    getTodayStats: getTodayStats,
    getStreak: getStreak,
    getWeakKeys: getWeakKeys,
    saveCustomDraft: saveCustomDraft,
    loadCustomDraft: loadCustomDraft,
    exportJSON: exportJSON,
    importJSON: importJSON,
    resetAll: resetAll,
    normalizeKey: normalizeKey,
    todayKey: todayKey
  };
})(window);
