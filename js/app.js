/* =========================================================
   Keycraft.App — Main UI controller, views, SVG charts,
   modals, keyboard shortcuts & session orchestration
   ========================================================= */
(function (root) {
  'use strict';

  var Storage = root.Keycraft.Storage;
  var Sound = root.Keycraft.Sound;
  var Effects = root.Keycraft.Effects;
  var Curriculum = root.Keycraft.Curriculum;
  var Keyboard = root.Keycraft.Keyboard;
  var Engine = root.Keycraft.Engine;
  var Game = root.Keycraft.Game;
  var CodeLab = root.Keycraft.CodeLab;

  var THEMES = ['obsidian', 'paper', 'terminal'];

  var appState = {
    view: 'practice',
    freeTab: 'timed',
    activeSession: null,
    engine: null,
    rainGame: null,
    rainPool: 'common',
    rainDiff: 'relaxed',
    waveBannerTimer: null,
    clMode: 'fill',
    clTrack: 'all',
    clDiff: 'all',
    clDeck: [],
    clIndex: 0,
    clScore: 0,
    clStreak: 0,
    clHintLevel: 0,
    clSolved: false,
    clCurrent: null,
    introLesson: null,
    introChecked: {},
    lastComboMult: 1,
    lastMilestone: 0,
    charSpans: [],
    scrollY: 0,
    stageFilter: 'all',
    freeMode: 'time',      // 'time' | 'words'
    freeDuration: 30,
    freeWords: 50,
    freeStyle: 'common',
    heatmapMode: 'accuracy',
    resetArmed: false,
    resetTimer: null,
    toastTimer: null,
    saveTimer: null,
    saveFlashTimer: null,
    lastResult: null,
    caretIdleTimer: null
  };

  var el = {};

  function $(id) {
    return document.getElementById(id);
  }

  function cacheElements() {
    el.html = document.documentElement;
    el.brand = $('btnBrand');
    el.navTabs = document.querySelectorAll('.nav-tab');
    el.views = document.querySelectorAll('.view');

    el.chipLevel = $('chipLevel');
    el.levelLabel = $('levelLabel');
    el.levelXpFill = $('levelXpFill');
    el.chipDailyGoal = $('chipDailyGoal');
    el.goalRingArc = $('goalRingArc');
    el.dailyGoalLabel = $('dailyGoalLabel');
    el.chipStreak = $('chipStreak');
    el.streakLabel = $('streakLabel');
    el.btnSoundToggle = $('btnSoundToggle');
    el.iconSoundOn = $('iconSoundOn');
    el.iconSoundOff = $('iconSoundOff');
    el.btnThemeCycle = $('btnThemeCycle');
    el.btnGuideOpen = $('btnGuideOpen');
    el.btnSettingsOpen = $('btnSettingsOpen');

    // Practice
    el.practiceStageBadge = $('practiceStageBadge');
    el.practiceTargetBadge = $('practiceTargetBadge');
    el.practiceBestBadge = $('practiceBestBadge');
    el.practiceTitle = $('practiceTitle');
    el.practiceDesc = $('practiceDesc');
    el.newKeysGroup = $('newKeysGroup');
    el.btnShowIntro = $('btnShowIntro');
    el.btnPrevLesson = $('btnPrevLesson');
    el.btnNextLesson = $('btnNextLesson');
    el.modePills = document.querySelectorAll('.mode-pill');
    el.statWpm = $('statWpm');
    el.statAcc = $('statAcc');
    el.statTimeLabel = $('statTimeLabel');
    el.statTime = $('statTime');
    el.statErrors = $('statErrors');
    el.statStreak = $('statStreak');
    el.comboPill = $('comboPill');
    el.btnRestart = $('btnRestart');
    el.btnToggleKeyboard = $('btnToggleKeyboard');
    el.sessionProgressFill = $('sessionProgressFill');
    el.paceTargetMarker = $('paceTargetMarker');
    el.resumeBanner = $('resumeBanner');
    el.resumeText = $('resumeText');
    el.btnResumeStartOver = $('btnResumeStartOver');
    el.btnResumeDismiss = $('btnResumeDismiss');
    el.typingStage = $('typingStage');
    el.fxCanvas = $('fxCanvas');
    el.fxPopups = $('fxPopups');
    el.confettiCanvas = $('confettiCanvas');
    el.focusPrompt = $('focusPrompt');
    el.typingViewport = $('typingViewport');
    el.typingStream = $('typingStream');
    el.typingCaret = $('typingCaret');
    el.startHint = $('startHint');
    el.saveIndicator = $('saveIndicator');
    el.saveIndicatorText = $('saveIndicatorText');
    el.hiddenInput = $('hiddenInput');
    el.keyboardDeck = $('keyboardDeck');
    el.cueDot = $('cueDot');
    el.cueText = $('cueText');
    el.liveDeckGrid = $('liveDeckGrid');
    el.liveHandLeft = $('liveHandLeft');
    el.liveHandRight = $('liveHandRight');
    el.liveKeyboard = $('liveKeyboard');

    // Results
    el.resultsCard = $('resultsCard');
    el.resultsStars = $('resultsStars');
    el.resultsTitle = $('resultsTitle');
    el.resultsSubtitle = $('resultsSubtitle');
    el.resWpm = $('resWpm');
    el.resAcc = $('resAcc');
    el.resRaw = $('resRaw');
    el.resultsChartWrap = $('resultsChartWrap');
    el.resFirstAcc = $('resFirstAcc');
    el.resFinalAcc = $('resFinalAcc');
    el.resErrors = $('resErrors');
    el.resChars = $('resChars');
    el.resTime = $('resTime');
    el.resMaxStreak = $('resMaxStreak');
    el.resWeakKeysBox = $('resWeakKeysBox');
    el.resWeakKeysList = $('resWeakKeysList');
    el.resXpGained = $('resXpGained');
    el.resXpLevel = $('resXpLevel');
    el.resXpFill = $('resXpFill');
    el.resBadgesRow = $('resBadgesRow');
    el.btnResNext = $('btnResNext');
    el.btnResRetry = $('btnResRetry');
    el.btnResAdaptive = $('btnResAdaptive');
    el.btnResCurriculum = $('btnResCurriculum');

    // Curriculum
    el.btnContinueRecommended = $('btnContinueRecommended');
    el.curPassedCount = $('curPassedCount');
    el.curStarsCount = $('curStarsCount');
    el.curPercentCount = $('curPercentCount');
    el.curProgressFill = $('curProgressFill');
    el.stageFilters = $('stageFilters');
    el.curriculumList = $('curriculumList');

    // Free practice
    el.subtabs = document.querySelectorAll('.subtab');
    el.freePanels = document.querySelectorAll('.free-panel');
    el.freeModeSelect = $('freeModeSelect');
    el.freeDurationGroup = $('freeDurationGroup');
    el.freeDurationSelect = $('freeDurationSelect');
    el.freeWordCountGroup = $('freeWordCountGroup');
    el.freeWordCountSelect = $('freeWordCountSelect');
    el.freeStyleSelect = $('freeStyleSelect');
    el.btnStartFreeTest = $('btnStartFreeTest');
    el.gamePoolSelect = $('gamePoolSelect');
    el.gameDiffSelect = $('gameDiffSelect');
    el.gameScore = $('gameScore');
    el.gameWave = $('gameWave');
    el.gameCombo = $('gameCombo');
    el.gameAcc = $('gameAcc');
    el.gameBest = $('gameBest');
    el.gameLives = $('gameLives');
    el.btnPauseGame = $('btnPauseGame');
    el.gameArena = $('gameArena');
    el.gameFxCanvas = $('gameFxCanvas');
    el.gameWaveBanner = $('gameWaveBanner');
    el.gameOverlay = $('gameOverlay');
    el.gameOverlayBadge = $('gameOverlayBadge');
    el.gameOverlayTitle = $('gameOverlayTitle');
    el.gameOverlayDesc = $('gameOverlayDesc');
    el.gameOverlayStats = $('gameOverlayStats');
    el.btnStartGame = $('btnStartGame');
    el.btnResumeGame = $('btnResumeGame');
    el.gameCueDot = $('gameCueDot');
    el.gameCueText = $('gameCueText');
    el.adaptiveWeakKeysList = $('adaptiveWeakKeysList');
    el.adaptiveNote = $('adaptiveNote');
    el.btnStartAdaptiveDrill = $('btnStartAdaptiveDrill');
    el.customTitleInput = $('customTitleInput');
    el.customTextInput = $('customTextInput');
    el.customKeepNewlines = $('customKeepNewlines');
    el.customCharCount = $('customCharCount');
    el.btnStartCustomText = $('btnStartCustomText');
    el.btnLoadSampleCustom = $('btnLoadSampleCustom');

    // Code Lab (MERN + Next.js)
    el.clModeSelect = $('clModeSelect');
    el.clDiffSelect = $('clDiffSelect');
    el.clTrackFilters = $('clTrackFilters');
    el.clScore = $('clScore');
    el.clStreak = $('clStreak');
    el.clMult = $('clMult');
    el.clMastered = $('clMastered');
    el.clBest = $('clBest');
    el.clCard = $('clCard');
    el.clFilename = $('clFilename');
    el.clTrackBadge = $('clTrackBadge');
    el.clDiffBadge = $('clDiffBadge');
    el.clMasteredBadge = $('clMasteredBadge');
    el.clCounterBadge = $('clCounterBadge');
    el.clKindLabel = $('clKindLabel');
    el.clPrompt = $('clPrompt');
    el.clCodeWrap = $('clCodeWrap');
    el.clCodeBefore = $('clCodeBefore');
    el.clBlankWrap = $('clBlankWrap');
    el.clBlankInput = $('clBlankInput');
    el.clCodeAfter = $('clCodeAfter');
    el.clDefWrap = $('clDefWrap');
    el.clDefInput = $('clDefInput');
    el.clMaskPreview = $('clMaskPreview');
    el.clHintBox = $('clHintBox');
    el.clTakeaway = $('clTakeaway');
    el.clResultHeading = $('clResultHeading');
    el.clAnswerEcho = $('clAnswerEcho');
    el.clTakeawayText = $('clTakeawayText');
    el.clBtnSubmit = $('clBtnSubmit');
    el.clBtnNext = $('clBtnNext');
    el.clBtnHint = $('clBtnHint');
    el.clBtnReveal = $('clBtnReveal');
    el.clBtnTypeFull = $('clBtnTypeFull');
    el.clBtnSkip = $('clBtnSkip');

    // Progress
    el.btnProgressAdaptive = $('btnProgressAdaptive');
    el.kpiBestWpm = $('kpiBestWpm');
    el.kpiAvgWpm = $('kpiAvgWpm');
    el.kpiAvgAcc = $('kpiAvgAcc');
    el.kpiTodayTime = $('kpiTodayTime');
    el.kpiStreak = $('kpiStreak');
    el.kpiTotalChars = $('kpiTotalChars');
    el.historyChartWrap = $('historyChartWrap');
    el.heatmapModeToggle = $('heatmapModeToggle');
    el.heatmapKeyboard = $('heatmapKeyboard');
    el.heatmapLegend = $('heatmapLegend');
    el.heatmapWeakSummary = $('heatmapWeakSummary');
    el.progLevelSummary = $('progLevelSummary');
    el.progBadgeCount = $('progBadgeCount');
    el.progXpFill = $('progXpFill');
    el.badgesGrid = $('badgesGrid');
    el.totalSessionsLabel = $('totalSessionsLabel');
    el.recentSessionsBody = $('recentSessionsBody');
    el.btnExportData = $('btnExportData');
    el.importDataInput = $('importDataInput');
    el.btnResetData = $('btnResetData');

    // Modals & settings
    el.modalGuide = $('modalGuide');
    el.modalSettings = $('modalSettings');
    el.modalLessonIntro = $('modalLessonIntro');
    el.btnIntroClose = $('btnIntroClose');
    el.introStageBadge = $('introStageBadge');
    el.introTargetBadge = $('introTargetBadge');
    el.introTitle = $('introTitle');
    el.introMilestone = $('introMilestone');
    el.introTip = $('introTip');
    el.introWarmupStatus = $('introWarmupStatus');
    el.introKeyGrid = $('introKeyGrid');
    el.introCueDot = $('introCueDot');
    el.introCueText = $('introCueText');
    el.introKeyboard = $('introKeyboard');
    el.introHands = $('introHands');
    el.introAutoToggle = $('introAutoToggle');
    el.btnStartFromIntro = $('btnStartFromIntro');
    el.setTheme = $('setTheme');
    el.setErrorMode = $('setErrorMode');
    el.setCaretStyle = $('setCaretStyle');
    el.setFontSize = $('setFontSize');
    el.setSoundMode = $('setSoundMode');
    el.setSoundVolume = $('setSoundVolume');
    el.setVolumeLabel = $('setVolumeLabel');
    el.setDailyGoal = $('setDailyGoal');
    el.setIntroMode = $('setIntroMode');
    el.setGameEffects = $('setGameEffects');
    el.setShowPaceRacer = $('setShowPaceRacer');
    el.setShowKeyboard = $('setShowKeyboard');
    el.setShowFingerColors = $('setShowFingerColors');
    el.setShowHands = $('setShowHands');
    el.setSmoothCaret = $('setSmoothCaret');
    el.setAutoIndent = $('setAutoIndent');
    el.setBlindMode = $('setBlindMode');
    el.toast = $('toast');
  }

  /* ---------- Utilities ---------- */
  function formatTime(sec) {
    var s = Math.max(0, Math.floor(sec || 0));
    var m = Math.floor(s / 60);
    var rem = s % 60;
    return m + ':' + String(rem).padStart(2, '0');
  }

  function formatRelative(ts) {
    if (!ts) return '-';
    var diffSec = Math.floor((Date.now() - ts) / 1000);
    if (diffSec < 60) return 'just now';
    if (diffSec < 3600) return Math.floor(diffSec / 60) + 'm ago';
    if (diffSec < 86400) return Math.floor(diffSec / 3600) + 'h ago';
    var days = Math.floor(diffSec / 86400);
    return days === 1 ? '1d ago' : days + 'd ago';
  }

  function starSVG(earned) {
    return '<svg class="star-svg ' + (earned ? 'earned' : '') + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
      '<path d="M12 2.4l2.86 5.8 6.4.93-4.63 4.51 1.09 6.37L12 17l-5.72 3.01 1.09-6.37L2.74 9.13l6.4-.93L12 2.4z"/></svg>';
  }

  function showToast(msg, isBadge) {
    el.toast.textContent = msg;
    el.toast.classList.toggle('badge-toast', Boolean(isBadge));
    el.toast.hidden = false;
    if (appState.toastTimer) clearTimeout(appState.toastTimer);
    appState.toastTimer = setTimeout(function () {
      el.toast.hidden = true;
      el.toast.classList.remove('badge-toast');
    }, isBadge ? 3400 : 2400);
  }

  function findBadge(id) {
    var list = Curriculum.BADGES || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function comboMultiplierFor(streak) {
    if (streak >= 50) return 5;
    if (streak >= 35) return 4;
    if (streak >= 20) return 3;
    if (streak >= 10) return 2;
    return 1;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ---------- Settings Application ---------- */
  function applySettings() {
    var s = Storage.getState().settings;
    el.html.setAttribute('data-theme', s.theme);

    // Sound icon
    var muted = s.soundMode === 'off' || s.soundVolume <= 0;
    el.iconSoundOn.hidden = muted;
    el.iconSoundOff.hidden = !muted;

    // Mode pills
    el.modePills.forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-error-mode') === s.errorMode);
    });

    // Viewport classes
    el.typingViewport.classList.remove('font-sm', 'font-md', 'font-lg', 'blind-mode');
    el.typingViewport.classList.add('font-' + s.fontSize);
    if (s.blindMode) el.typingViewport.classList.add('blind-mode');

    // Caret classes
    el.typingCaret.classList.remove('caret-bar', 'caret-block', 'caret-underline', 'caret-smooth');
    el.typingCaret.classList.add('caret-' + s.caretStyle);
    if (s.smoothCaret) el.typingCaret.classList.add('caret-smooth');

    // Keyboard deck visibility
    el.keyboardDeck.hidden = !s.showKeyboard;
    el.btnToggleKeyboard.textContent = s.showKeyboard ? 'Hide Keyboard' : 'Show Keyboard';
    el.liveKeyboard.classList.toggle('show-fingers', Boolean(s.showFingerColors));
    el.liveHandLeft.classList.toggle('hidden-hands', !s.showHands);
    el.liveHandRight.classList.toggle('hidden-hands', !s.showHands);
    el.liveDeckGrid.classList.toggle('no-hands', !s.showHands);

    // Engine live options
    if (appState.engine) {
      appState.engine.setMode(s.errorMode);
      appState.engine.setAutoIndent(s.autoIndent);
    }

    // Sync settings modal inputs
    el.setTheme.querySelectorAll('.seg-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-theme-val') === s.theme);
    });
    el.setCaretStyle.querySelectorAll('.seg-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-caret') === s.caretStyle);
    });
    el.setFontSize.querySelectorAll('.seg-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-font') === s.fontSize);
    });
    el.setErrorMode.value = s.errorMode;
    el.setSoundMode.value = s.soundMode;
    var volPct = Math.round((s.soundVolume || 0) * 100);
    el.setSoundVolume.value = String(volPct);
    el.setVolumeLabel.textContent = volPct + '%';
    el.setDailyGoal.value = String(s.dailyGoalMinutes || 15);
    el.setIntroMode.value = s.lessonIntroMode || 'auto';
    el.setGameEffects.querySelectorAll('.seg-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-fx') === (s.gameEffects || 'full'));
    });
    el.setShowPaceRacer.checked = s.showPaceRacer !== false;
    el.introAutoToggle.checked = (s.lessonIntroMode || 'auto') === 'auto';
    Effects.setMode(s.gameEffects || 'full');
    el.setShowKeyboard.checked = Boolean(s.showKeyboard);
    el.setShowFingerColors.checked = Boolean(s.showFingerColors);
    el.setShowHands.checked = Boolean(s.showHands);
    el.setSmoothCaret.checked = Boolean(s.smoothCaret);
    el.setAutoIndent.checked = Boolean(s.autoIndent);
    el.setBlindMode.checked = Boolean(s.blindMode);

    updateHeaderStats();
    requestAnimationFrame(positionCaret);

    if (appState.view === 'progress') {
      renderHeatmap();
    }
  }

  function updateHeaderStats() {
    var today = Storage.getTodayStats();
    var mins = Math.floor(today.seconds / 60);
    var goalMins = Math.round(today.goalSeconds / 60);
    var ratio = Math.min(1, today.seconds / today.goalSeconds);
    var circumference = 47.12;
    el.goalRingArc.setAttribute('stroke-dashoffset', String(circumference * (1 - ratio)));
    el.dailyGoalLabel.textContent = mins + '/' + goalMins + 'm';

    var streak = Storage.getStreak();
    el.streakLabel.textContent = streak + 'd';
    el.chipStreak.classList.toggle('active-streak', streak > 0);

    var lv = Storage.getLevelInfo();
    el.levelLabel.textContent = 'Lv ' + lv.level;
    el.levelXpFill.style.width = lv.percent + '%';
    el.chipLevel.title = 'Level ' + lv.level + ' · ' + lv.inLevel + ' / ' + lv.needed + ' XP';
  }

  /* ---------- Real-Time Session Persistence ---------- */
  function saveActiveProgressNow(flashUi) {
    if (appState.saveTimer) {
      clearTimeout(appState.saveTimer);
      appState.saveTimer = null;
    }
    if (!appState.engine || !appState.activeSession || appState.engine.finished) return;
    if (appState.engine.cursor <= 0 || appState.engine.cursor >= appState.engine.chars.length) return;

    // Persist exact latest text (in case timed mode appended extra words)
    var cfgCopy = Object.assign({}, appState.activeSession, {
      text: appState.engine.options.text
    });
    var ok = Storage.saveActiveSession({
      cfg: cfgCopy,
      engineState: appState.engine.exportState()
    });

    if (ok && flashUi && el.saveIndicator && el.saveIndicatorText) {
      el.saveIndicator.classList.add('just-saved');
      el.saveIndicatorText.textContent = 'Saved';
      if (appState.saveFlashTimer) clearTimeout(appState.saveFlashTimer);
      appState.saveFlashTimer = setTimeout(function () {
        el.saveIndicator.classList.remove('just-saved');
        el.saveIndicatorText.textContent = 'Auto-save on';
      }, 1200);
    }
  }

  function scheduleActiveSave() {
    if (appState.saveTimer) clearTimeout(appState.saveTimer);
    appState.saveTimer = setTimeout(function () {
      saveActiveProgressNow(true);
    }, 280);
  }

  function syncUISelections() {
    var ui = Storage.getUI();
    appState.stageFilter = ui.stageFilter || 'all';
    appState.freeTab = ui.freeTab || 'timed';
    appState.freeMode = ui.freeMode || 'time';
    appState.freeDuration = ui.freeDuration || 30;
    appState.freeWords = ui.freeWords || 50;
    appState.freeStyle = ui.freeStyle || 'common';
    appState.rainPool = ui.rainPool || 'common';
    appState.rainDiff = ui.rainDifficulty || 'relaxed';
    appState.heatmapMode = ui.heatmapMode || 'accuracy';
    appState.clTrack = ui.codeTrack || 'all';
    appState.clMode = ui.codeMode || 'fill';
    appState.clDiff = ui.codeDiff || 'all';

    el.clModeSelect.querySelectorAll('.seg-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-cl-mode') === appState.clMode);
    });
    el.clDiffSelect.querySelectorAll('.seg-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-cl-diff') === appState.clDiff);
    });
    el.clTrackFilters.querySelectorAll('.filter-chip').forEach(function (c) {
      c.classList.toggle('active', c.getAttribute('data-cl-track') === appState.clTrack);
    });

    el.subtabs.forEach(function (t) {
      t.classList.toggle('active', t.getAttribute('data-free-tab') === appState.freeTab);
    });
    el.freePanels.forEach(function (p) {
      p.classList.toggle('active', p.id === 'free-panel-' + appState.freeTab);
    });
    el.freeModeSelect.querySelectorAll('.seg-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-free-mode') === appState.freeMode);
    });
    el.freeDurationGroup.hidden = appState.freeMode !== 'time';
    el.freeWordCountGroup.hidden = appState.freeMode !== 'words';
    el.freeDurationSelect.querySelectorAll('.seg-btn').forEach(function (b) {
      b.classList.toggle('active', parseInt(b.getAttribute('data-duration'), 10) === appState.freeDuration);
    });
    el.freeWordCountSelect.querySelectorAll('.seg-btn').forEach(function (b) {
      b.classList.toggle('active', parseInt(b.getAttribute('data-words'), 10) === appState.freeWords);
    });
    el.freeStyleSelect.querySelectorAll('.style-card').forEach(function (c) {
      c.classList.toggle('active', c.getAttribute('data-style') === appState.freeStyle);
    });
    el.gamePoolSelect.querySelectorAll('.seg-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-pool') === appState.rainPool);
    });
    el.gameDiffSelect.querySelectorAll('.seg-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-diff') === appState.rainDiff);
    });
    updateGameIdleBadge();
    el.heatmapModeToggle.querySelectorAll('.seg-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-heatmap') === appState.heatmapMode);
    });
  }

  /* ---------- Navigation ---------- */
  function switchView(viewName) {
    // Pause and save any active typing session when leaving Practice view
    if (appState.view === 'practice' && viewName !== 'practice' && appState.engine && appState.engine.started && !appState.engine.finished) {
      appState.engine.pause();
      saveActiveProgressNow(false);
    }

    // Stop falling game cleanly when navigating away
    if (viewName !== 'free' && appState.rainGame && appState.rainGame.running) {
      appState.rainGame.stop();
      el.btnPauseGame.hidden = true;
      el.btnResumeGame.hidden = true;
      el.gameOverlayStats.hidden = true;
      el.gameOverlay.hidden = false;
    }

    appState.view = viewName;
    Storage.updateUI({ lastView: viewName });
    el.navTabs.forEach(function (tab) {
      tab.classList.toggle('active', tab.getAttribute('data-view') === viewName);
    });
    el.views.forEach(function (sec) {
      sec.classList.toggle('active', sec.id === 'view-' + viewName);
    });

    if (viewName === 'curriculum') {
      renderCurriculum();
    } else if (viewName === 'codelab') {
      initCodeLabDeck(false);
    } else if (viewName === 'free') {
      renderAdaptivePanel();
      el.gameBest.textContent = String(Storage.getState().gameHighScore || 0);
    } else if (viewName === 'progress') {
      renderProgressView();
    } else if (viewName === 'practice') {
      requestAnimationFrame(function () {
        positionCaret();
        if (appState.engine) {
          updateKeyGuide(appState.engine.getSnapshot().nextChar);
        }
      });
      focusTypingArea();
    }
  }

  function openModal(modalEl) {
    modalEl.hidden = false;
  }

  function closeModal(modalEl) {
    modalEl.hidden = true;
    if (appState.view === 'practice' && el.resultsCard.hidden) {
      focusTypingArea();
    }
  }

  function isAnyModalOpen() {
    return !el.modalGuide.hidden || !el.modalSettings.hidden || !el.modalLessonIntro.hidden;
  }

  /* ---------- Lesson Step Introduction Modal ---------- */
  function getIntroFocusChars(lesson) {
    if (lesson && lesson.intro && Array.isArray(lesson.intro.focusChars) && lesson.intro.focusChars.length) {
      return lesson.intro.focusChars;
    }
    return ((lesson && lesson.keys) || []).filter(function (k) { return k.length === 1; }).slice(0, 8);
  }

  function previewIntroKey(ch, playSound) {
    var cue = Keyboard.highlightChar(el.introKeyboard, el.introHands, ch);
    el.introCueText.textContent = cue.label;
    el.introCueDot.style.background = 'var(' + (cue.colorVar || '--accent') + ')';
    el.introKeyGrid.querySelectorAll('.intro-key-card').forEach(function (card) {
      card.classList.toggle('active', card.getAttribute('data-intro-char') === ch);
    });
    if (playSound) {
      var st = Storage.getState().settings;
      Sound.playKey(st.soundMode, st.soundVolume, true, ch);
      Keyboard.flashKey(el.introKeyboard, ch, true);
    }
  }

  function updateIntroWarmupStatus() {
    var focus = getIntroFocusChars(appState.introLesson);
    if (!focus.length) {
      el.introWarmupStatus.textContent = 'Press Enter to start';
      return;
    }
    var done = 0;
    focus.forEach(function (ch) {
      if (appState.introChecked[ch]) done += 1;
    });
    if (done >= focus.length) {
      el.introWarmupStatus.textContent = 'All ' + focus.length + ' keys felt! Press Enter to start';
    } else {
      el.introWarmupStatus.textContent = done + ' / ' + focus.length + ' keys tried — tap each to feel the reach';
    }
  }

  function openLessonIntro(lesson) {
    if (!lesson) return;
    var stage = Curriculum.getStageById(lesson.stage);
    appState.introLesson = lesson;
    appState.introChecked = {};

    el.introStageBadge.textContent = 'Stage ' + stage.id + ' · ' + stage.name;
    el.introTargetBadge.textContent = 'Target: ' + lesson.targetWpm + ' WPM · ' + lesson.targetAcc + '%';
    el.introTitle.textContent = lesson.title;

    if (stage.milestoneTip) {
      el.introMilestone.hidden = false;
      el.introMilestone.innerHTML = '<strong>Stage ' + stage.id + ' Rule:</strong> ' + escapeHtml(stage.milestoneTip);
    } else {
      el.introMilestone.hidden = true;
    }

    el.introTip.textContent = (lesson.intro && lesson.intro.tip) ? lesson.intro.tip : lesson.desc;
    el.introAutoToggle.checked = (Storage.getState().settings.lessonIntroMode || 'auto') === 'auto';

    // Populate finger assignment cards
    var focusChars = getIntroFocusChars(lesson);
    el.introKeyGrid.innerHTML = '';
    focusChars.forEach(function (ch) {
      var info = Keyboard.getKeyCoachInfo(ch);
      if (!info) return;

      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'intro-key-card';
      card.setAttribute('data-intro-char', ch);
      card.innerHTML =
        '<span class="ikc-cap">' + escapeHtml(ch === ' ' ? 'SPC' : (ch === '\n' ? '↵' : ch)) + '</span>' +
        '<span class="ikc-info">' +
          '<span class="ikc-finger"><span class="ikc-dot" style="background:var(--f-' + info.finger + ')"></span>' + escapeHtml(info.fingerName) + '</span>' +
          (info.needsShift ? '<span class="ikc-shift">+ ' + escapeHtml(info.shiftLabel) + ' (opposite hand)</span>' : '') +
          '<span class="ikc-note">' + escapeHtml(info.note) + '</span>' +
        '</span>' +
        '<span class="ikc-check" hidden>✓</span>';

      card.addEventListener('mouseenter', function () { previewIntroKey(ch, false); });
      card.addEventListener('click', function () {
        appState.introChecked[ch] = true;
        card.classList.add('checked');
        var chk = card.querySelector('.ikc-check');
        if (chk) chk.hidden = false;
        previewIntroKey(ch, true);
        updateIntroWarmupStatus();
      });

      el.introKeyGrid.appendChild(card);
    });

    updateIntroWarmupStatus();
    openModal(el.modalLessonIntro);
    if (focusChars.length) {
      requestAnimationFrame(function () {
        previewIntroKey(focusChars[0], false);
      });
    }
  }

  function closeLessonIntro() {
    if (appState.introLesson) {
      Storage.markIntroSeen(appState.introLesson.id);
    }
    closeModal(el.modalLessonIntro);
    requestAnimationFrame(function () {
      Effects.resize();
      positionCaret();
      focusTypingArea();
    });
  }

  function focusTypingArea() {
    if (appState.view !== 'practice' || isAnyModalOpen()) return;
    if (el.hiddenInput) {
      el.hiddenInput.focus({ preventScroll: true });
    }
    el.typingStage.classList.add('focused');
  }

  /* ---------- Practice Session Management ---------- */
  function loadLesson(lessonId, options) {
    var opts = options || {};
    var lesson = Curriculum.getLessonById(lessonId) || Curriculum.LESSONS[0];
    var stage = Curriculum.getStageById(lesson.stage);
    Storage.updateUI({ lastLessonId: lesson.id });
    if (!opts.keepSaved) {
      Storage.clearActiveSession();
    }
    startSession({
      kind: 'lesson',
      lessonId: lesson.id,
      title: lesson.title,
      desc: lesson.desc,
      stageLabel: 'Stage ' + stage.id + ' · ' + stage.name,
      keys: lesson.keys || [],
      targetWpm: lesson.targetWpm,
      targetAcc: lesson.targetAcc,
      text: lesson.text,
      timeLimitSec: null,
      multiline: Boolean(lesson.multiline)
    }, { restoreEngineState: opts.restoreEngineState || null });

    var introMode = Storage.getState().settings.lessonIntroMode || 'auto';
    if (opts.forceIntro || (!opts.restoreEngineState && introMode === 'auto' && !opts.skipIntro && !Storage.isIntroSeen(lesson.id))) {
      openLessonIntro(lesson);
    }
  }

  function startSession(cfg, opts) {
    var startOpts = opts || {};
    if (appState.engine) {
      appState.engine.destroy();
    }
    if (!startOpts.restoreEngineState) {
      el.resumeBanner.hidden = true;
    }

    appState.activeSession = cfg;
    appState.lastResult = null;
    appState.scrollY = 0;
    appState.lastComboMult = 1;
    appState.lastMilestone = 0;
    el.typingStage.classList.remove('combo-t1', 'combo-t2', 'combo-t3', 'stage-shake');
    el.comboPill.hidden = true;
    el.paceTargetMarker.style.left = '0%';

    // Header meta
    el.practiceStageBadge.textContent = cfg.stageLabel || 'Practice';
    if (cfg.targetWpm && cfg.targetAcc) {
      el.practiceTargetBadge.hidden = false;
      el.practiceTargetBadge.textContent = 'Target: ' + cfg.targetWpm + ' WPM · ' + cfg.targetAcc + '%';
    } else if (cfg.timeLimitSec) {
      el.practiceTargetBadge.hidden = false;
      el.practiceTargetBadge.textContent = 'Timed · ' + cfg.timeLimitSec + 's';
    } else {
      el.practiceTargetBadge.hidden = true;
    }

    if (cfg.kind === 'lesson') {
      var prog = Storage.getLessonProgress(cfg.lessonId);
      if (prog.attempts > 0) {
        el.practiceBestBadge.hidden = false;
        el.practiceBestBadge.textContent = 'Best: ' + prog.bestWpm + ' WPM · ' + prog.bestAcc + '%';
      } else {
        el.practiceBestBadge.hidden = true;
      }
      el.btnPrevLesson.disabled = !Curriculum.getAdjacentLesson(cfg.lessonId, -1);
      el.btnNextLesson.disabled = !Curriculum.getAdjacentLesson(cfg.lessonId, 1);
      el.btnPrevLesson.hidden = false;
      el.btnNextLesson.hidden = false;
      el.btnShowIntro.hidden = false;
    } else {
      el.practiceBestBadge.hidden = true;
      el.btnPrevLesson.hidden = true;
      el.btnNextLesson.hidden = true;
      el.btnShowIntro.hidden = true;
    }

    el.practiceTitle.textContent = cfg.title;
    el.practiceDesc.textContent = cfg.desc || '';

    // Focus key chips
    el.newKeysGroup.innerHTML = '';
    (cfg.keys || []).slice(0, 10).forEach(function (k) {
      var chip = document.createElement('span');
      chip.className = 'focus-key-chip';
      chip.textContent = k;
      el.newKeysGroup.appendChild(chip);
    });

    // Show canvas, hide results
    el.typingStage.hidden = false;
    el.resultsCard.hidden = true;
    el.keyboardDeck.hidden = !Storage.getState().settings.showKeyboard;
    el.startHint.textContent = cfg.multiline
      ? 'Start typing — Enter moves to next line (auto-indent ' + (Storage.getState().settings.autoIndent ? 'on' : 'off') + ')'
      : 'Start typing to begin timer';
    el.statTimeLabel.textContent = cfg.timeLimitSec ? 'LEFT' : 'TIME';

    // Initialize engine
    var settings = Storage.getState().settings;
    appState.engine = new Engine({
      text: cfg.text,
      mode: settings.errorMode,
      timeLimitSec: cfg.timeLimitSec || null,
      autoIndent: settings.autoIndent,
      onExtendText: cfg.timeLimitSec ? function () {
        return Curriculum.generateFreeText(cfg.freeStyle || 'common', 50);
      } : null,
      onUpdate: function (snap) {
        if (appState.engine && appState.charSpans.length < appState.engine.chars.length) {
          appendMissingCharSpans();
        }
        renderTelemetry(snap);
        syncCharClasses();
        updateKeyGuide(snap.nextChar);
        requestAnimationFrame(positionCaret);
        if (snap.started && !snap.finished && snap.cursor > 0 && !appState.engine.paused) {
          if (!el.resumeBanner.hidden) el.resumeBanner.hidden = true;
          scheduleActiveSave();
        }
      },
      onKeyFeedback: function (fb) {
        var st = Storage.getState().settings;
        Sound.playKey(st.soundMode, st.soundVolume, fb.isCorrect, fb.key);
        Keyboard.flashKey(el.liveKeyboard, fb.key, fb.isCorrect);

        // Compute caret coordinates inside typingStage for particles & popups
        var fxX = el.typingStage.clientWidth / 2;
        var fxY = 64;
        if (el.typingCaret && el.typingStage) {
          var sRect = el.typingStage.getBoundingClientRect();
          var cRect = el.typingCaret.getBoundingClientRect();
          if (sRect.width > 0 && cRect.left > 0) {
            fxX = cRect.left - sRect.left + Math.max(2, cRect.width / 2);
            fxY = cRect.top - sRect.top + Math.max(6, cRect.height / 2);
          }
        }

        var streak = appState.engine ? appState.engine.streak : 0;
        Effects.spawnKeySpark(fxX, fxY, fb.isCorrect, streak);

        // Combo glow tiers & milestone callouts
        el.typingStage.classList.toggle('combo-t1', streak >= 10 && streak < 25);
        el.typingStage.classList.toggle('combo-t2', streak >= 25 && streak < 45);
        el.typingStage.classList.toggle('combo-t3', streak >= 45);

        var mult = comboMultiplierFor(streak);
        if (mult > 1) {
          el.comboPill.hidden = false;
          el.comboPill.textContent = 'x' + mult;
          el.comboPill.classList.toggle('tier-2', mult === 3 || mult === 4);
          el.comboPill.classList.toggle('tier-3', mult >= 5);
          if (mult > appState.lastComboMult) {
            el.comboPill.style.animation = 'none';
            void el.comboPill.offsetWidth;
            el.comboPill.style.animation = '';
          }
        } else {
          el.comboPill.hidden = true;
        }
        appState.lastComboMult = mult;

        var milestones = { 10: '10 Streak!', 25: '25 Flow!', 40: '40 Hot!', 60: '60 On Fire!', 80: '80 Unstoppable!', 100: '100 Legend!' };
        if (fb.isCorrect && milestones[streak] && streak !== appState.lastMilestone) {
          appState.lastMilestone = streak;
          Effects.spawnFloatingText(fxX, fxY, milestones[streak], streak >= 60 ? '--ok' : '--accent');
        }
        if (!fb.isCorrect) {
          appState.lastMilestone = 0;
          el.typingStage.classList.remove('error-flash', 'stage-shake');
          void el.typingStage.offsetWidth;
          el.typingStage.classList.add('error-flash');
          if ((st.gameEffects || 'full') !== 'off') {
            el.typingStage.classList.add('stage-shake');
          }
          setTimeout(function () {
            el.typingStage.classList.remove('error-flash', 'stage-shake');
          }, 220);
        }
        el.typingCaret.classList.add('typing-active');
        if (appState.caretIdleTimer) clearTimeout(appState.caretIdleTimer);
        appState.caretIdleTimer = setTimeout(function () {
          el.typingCaret.classList.remove('typing-active');
        }, 550);
      },
      onComplete: function (result) {
        handleSessionComplete(result);
      }
    });

    buildTypingStreamDOM(appState.engine.chars);
    if (startOpts.restoreEngineState) {
      appState.engine.restoreState(startOpts.restoreEngineState);
      var restoredSnap = appState.engine.getSnapshot();
      var pct = Math.round(restoredSnap.progress);
      el.resumeText.textContent = 'Resumed "' + cfg.title + '" at ' + pct + '% (' + restoredSnap.cursor + '/' + restoredSnap.totalChars + ' chars) — start typing to continue.';
      el.resumeBanner.hidden = false;
      el.saveIndicatorText.textContent = 'Restored';
    } else {
      var snap = appState.engine.getSnapshot();
      renderTelemetry(snap);
      syncCharClasses();
      updateKeyGuide(snap.nextChar);
    }
    switchView('practice');
    requestAnimationFrame(positionCaret);
  }

  function restartSession() {
    Storage.clearActiveSession();
    el.resumeBanner.hidden = true;
    if (!appState.activeSession) {
      loadLesson(Curriculum.LESSONS[0].id);
      return;
    }
    if (appState.activeSession.kind === 'free' && appState.activeSession.freeStyle) {
      var words = appState.activeSession.timeLimitSec
        ? Math.max(90, appState.activeSession.timeLimitSec * 2)
        : (appState.activeSession.wordCount || 50);
      appState.activeSession.text = Curriculum.generateFreeText(appState.activeSession.freeStyle, words);
    } else if (appState.activeSession.kind === 'adaptive') {
      var fresh = Curriculum.generateAdaptiveDrill(Storage.getWeakKeys(5, 6));
      appState.activeSession.text = fresh.text;
      appState.activeSession.desc = fresh.desc;
      appState.activeSession.keys = fresh.keys;
    }
    startSession(appState.activeSession);
  }

  function buildTypingStreamDOM(chars) {
    el.typingStream.innerHTML = '';
    el.typingStream.style.transform = 'translateY(0px)';
    appState.charSpans = new Array(chars.length);
    appState.scrollY = 0;

    var frag = document.createDocumentFragment();
    var i = 0;
    while (i < chars.length) {
      var ch = chars[i].expected;
      if (ch === '\n') {
        var nl = document.createElement('span');
        nl.className = 'ch newline';
        nl.textContent = '↵';
        appState.charSpans[i] = nl;
        frag.appendChild(nl);
        frag.appendChild(document.createElement('br'));
        i++;
      } else if (ch === ' ') {
        var sp = document.createElement('span');
        sp.className = 'ch space';
        sp.textContent = ' ';
        appState.charSpans[i] = sp;
        frag.appendChild(sp);
        i++;
      } else if (ch === '\t') {
        var tb = document.createElement('span');
        tb.className = 'ch space';
        tb.textContent = '  ';
        appState.charSpans[i] = tb;
        frag.appendChild(tb);
        i++;
      } else {
        // Keep words unbroken across lines
        var word = document.createElement('span');
        word.className = 'word-unit';
        while (i < chars.length && chars[i].expected !== ' ' && chars[i].expected !== '\n' && chars[i].expected !== '\t') {
          var span = document.createElement('span');
          span.className = 'ch';
          span.textContent = chars[i].expected;
          appState.charSpans[i] = span;
          word.appendChild(span);
          i++;
        }
        frag.appendChild(word);
      }
    }

    el.typingStream.appendChild(frag);
  }

  function appendMissingCharSpans() {
    if (!appState.engine) return;
    var chars = appState.engine.chars;
    var start = appState.charSpans.length;
    if (start >= chars.length) return;

    var frag = document.createDocumentFragment();
    var i = start;
    while (i < chars.length) {
      var ch = chars[i].expected;
      if (ch === ' ') {
        var sp = document.createElement('span');
        sp.className = 'ch space';
        sp.textContent = ' ';
        appState.charSpans[i] = sp;
        frag.appendChild(sp);
        i++;
      } else if (ch === '\n') {
        var nl = document.createElement('span');
        nl.className = 'ch newline';
        nl.textContent = '↵';
        appState.charSpans[i] = nl;
        frag.appendChild(nl);
        frag.appendChild(document.createElement('br'));
        i++;
      } else {
        var word = document.createElement('span');
        word.className = 'word-unit';
        while (i < chars.length && chars[i].expected !== ' ' && chars[i].expected !== '\n') {
          var span = document.createElement('span');
          span.className = 'ch';
          span.textContent = chars[i].expected;
          appState.charSpans[i] = span;
          word.appendChild(span);
          i++;
        }
        frag.appendChild(word);
      }
    }
    el.typingStream.appendChild(frag);
  }

  function syncCharClasses() {
    if (!appState.engine) return;
    var chars = appState.engine.chars;
    var cursor = appState.engine.cursor;
    var len = Math.min(chars.length, appState.charSpans.length);

    for (var i = 0; i < len; i++) {
      var span = appState.charSpans[i];
      if (!span) continue;
      var st = chars[i].state;
      var isCur = i === cursor && !appState.engine.finished;

      span.classList.toggle('correct', st === 'correct');
      span.classList.toggle('incorrect', st === 'incorrect');
      span.classList.toggle('fixed', st === 'fixed');
      span.classList.toggle('current', isCur);
    }
  }

  function positionCaret() {
    if (!appState.engine || appState.view !== 'practice' || el.typingStage.hidden) return;
    var cursor = appState.engine.cursor;
    var span = appState.charSpans[Math.min(cursor, appState.charSpans.length - 1)];
    if (!span) return;

    var charH = span.offsetHeight || 36;
    var charW = span.offsetWidth || 14;
    var streamTop = span.offsetTop;
    var streamLeft = span.offsetLeft;
    var lineStep = parseFloat(getComputedStyle(el.typingViewport).lineHeight) || (charH * 1.3);

    // If cursor is past the very last char, position after last char
    if (cursor >= appState.charSpans.length) {
      streamLeft += charW;
    }

    // Smooth vertical scroll keeping active line on line 2 when possible
    var desiredScroll = Math.max(0, streamTop - lineStep * 0.95);
    // Only adjust by clean line increments when moving across lines
    if (Math.abs(desiredScroll - appState.scrollY) > 6) {
      appState.scrollY = desiredScroll;
      el.typingStream.style.transform = 'translateY(' + (-appState.scrollY) + 'px)';
    }

    var caretTop = streamTop - appState.scrollY;
    var style = Storage.getState().settings.caretStyle;
    if (style === 'block') {
      el.typingCaret.style.width = Math.max(11, charW) + 'px';
      el.typingCaret.style.height = charH + 'px';
      el.typingCaret.style.transform = 'translate(' + streamLeft + 'px, ' + caretTop + 'px)';
    } else if (style === 'underline') {
      el.typingCaret.style.width = Math.max(11, charW) + 'px';
      el.typingCaret.style.height = '3px';
      el.typingCaret.style.transform = 'translate(' + streamLeft + 'px, ' + (caretTop + charH - 2) + 'px)';
    } else {
      el.typingCaret.style.width = '2.5px';
      el.typingCaret.style.height = Math.max(20, charH * 0.92) + 'px';
      el.typingCaret.style.transform = 'translate(' + Math.max(0, streamLeft - 1) + 'px, ' + (caretTop + charH * 0.04) + 'px)';
    }
  }

  function renderTelemetry(snap) {
    el.statWpm.textContent = String(snap.wpm);
    el.statAcc.textContent = snap.acc + '%';
    el.statTime.textContent = formatTime(snap.remainingSec !== null ? snap.remainingSec : snap.elapsedSec);
    el.statErrors.textContent = String(snap.errors);
    el.statErrors.classList.toggle('has-err', snap.errors > 0);
    el.statStreak.textContent = String(snap.streak);
    el.sessionProgressFill.style.width = snap.progress.toFixed(1) + '%';

    // Target Pace Racer ghost marker
    var showRacer = Storage.getState().settings.showPaceRacer !== false;
    var targetWpm = appState.activeSession && appState.activeSession.targetWpm;
    if (showRacer && targetWpm && snap.totalChars > 0 && !appState.activeSession.timeLimitSec) {
      el.paceTargetMarker.hidden = false;
      var expectedChars = (targetWpm * 5) * (snap.elapsedSec / 60);
      var markerPct = Math.min(100, (expectedChars / snap.totalChars) * 100);
      el.paceTargetMarker.style.left = markerPct.toFixed(2) + '%';
    } else {
      el.paceTargetMarker.hidden = true;
    }

    if (snap.started) {
      el.startHint.textContent = snap.cursor + ' / ' + snap.totalChars + ' chars';
    }
  }

  function updateKeyGuide(nextChar) {
    var cue = Keyboard.highlightChar(el.liveKeyboard, [el.liveHandLeft, el.liveHandRight], nextChar);
    el.cueText.textContent = cue.label;
    el.cueDot.style.background = 'var(' + (cue.colorVar || '--accent') + ')';
  }

  /* ---------- Session Completion & Results ---------- */
  function handleSessionComplete(result) {
    var cfg = appState.activeSession;
    appState.lastResult = result;
    if (appState.saveTimer) {
      clearTimeout(appState.saveTimer);
      appState.saveTimer = null;
    }
    Storage.clearActiveSession();
    el.resumeBanner.hidden = true;
    if (cfg.kind === 'lesson' && cfg.lessonId) {
      var nextAfterDone = Curriculum.getAdjacentLesson(cfg.lessonId, 1);
      // Remember next lesson so reloading after finishing lands ready on the next step
      Storage.updateUI({ lastLessonId: nextAfterDone ? nextAfterDone.id : cfg.lessonId });
    }

    var saved = Storage.recordSession({
      mode: cfg.kind,
      lessonId: cfg.lessonId || null,
      title: cfg.title,
      wpm: result.wpm,
      rawWpm: result.rawWpm,
      acc: result.acc,
      finalAcc: result.finalAcc,
      errors: result.errors,
      chars: result.chars,
      durationSec: result.durationSec,
      maxStreak: result.maxStreak,
      targetWpm: cfg.targetWpm,
      targetAcc: cfg.targetAcc,
      allLessons: Curriculum.LESSONS,
      perKeyStats: result.perKeyStats
    });

    var st = Storage.getState().settings;
    Sound.playComplete(st.soundMode, st.soundVolume, cfg.kind === 'lesson' ? saved.passed : true);
    updateHeaderStats();

    // Celebrate wins with confetti!
    if ((cfg.kind === 'lesson' && saved.passed) || (saved.xp && saved.xp.leveledUp) || (saved.unlocked && saved.unlocked.length)) {
      Effects.spawnConfetti(saved.stars === 3 || (saved.xp && saved.xp.leveledUp));
    }

    // XP strip & newly unlocked badges
    if (saved.xp) {
      el.resXpGained.textContent = '+' + saved.xp.gained + ' XP' + (saved.xp.leveledUp ? ' · LEVEL UP!' : '');
      el.resXpLevel.textContent = 'Level ' + saved.xp.after.level + ' · ' + saved.xp.after.inLevel + ' / ' + saved.xp.after.needed + ' XP';
      el.resXpFill.style.width = saved.xp.after.percent + '%';
    }

    if (saved.unlocked && saved.unlocked.length) {
      el.resBadgesRow.hidden = false;
      el.resBadgesRow.innerHTML = saved.unlocked.map(function (bid) {
        var b = findBadge(bid);
        return b ? '<span class="unlocked-badge-pill">' + escapeHtml(b.symbol) + ' ' + escapeHtml(b.name) + ' Unlocked!</span>' : '';
      }).join('');
      var firstBadge = findBadge(saved.unlocked[0]);
      if (firstBadge) {
        showToast('Achievement Unlocked: ' + firstBadge.name + '!', true);
      }
    } else {
      el.resBadgesRow.hidden = true;
      el.resBadgesRow.innerHTML = '';
    }

    // Populate Results Card
    el.typingStage.hidden = true;
    el.resultsCard.hidden = false;

    if (cfg.kind === 'lesson') {
      el.resultsStars.innerHTML = [1, 2, 3].map(function (n) { return starSVG(n <= saved.stars); }).join('');
      el.resultsStars.hidden = false;
      if (saved.stars === 3) {
        el.resultsTitle.textContent = 'Mastered — 3 Stars!';
        el.resultsSubtitle.textContent = 'Smooth speed and crisp accuracy well past the target.';
      } else if (saved.passed) {
        el.resultsTitle.textContent = 'Lesson Passed!';
        el.resultsSubtitle.textContent = 'Hit ' + (cfg.targetWpm + 8) + ' WPM and ' + (cfg.targetAcc + 2) + '% for 3 stars, or move ahead.';
      } else {
        el.resultsTitle.textContent = 'Good Run — Keep Going';
        el.resultsSubtitle.textContent = 'Target is ' + cfg.targetWpm + ' WPM & ' + cfg.targetAcc + '% accuracy. Slow slightly and aim for clean keys.';
      }
      var nextLesson = Curriculum.getAdjacentLesson(cfg.lessonId, 1);
      el.btnResNext.hidden = !nextLesson;
      el.btnResNext.innerHTML = 'Next Lesson <kbd>Enter</kbd>';
    } else {
      el.resultsStars.hidden = true;
      el.resultsTitle.textContent = cfg.title + ' Complete';
      el.resultsSubtitle.textContent = result.wpm >= 55 ? 'Strong pace and steady control.' : 'Recorded to your local progress history.';
      el.btnResNext.hidden = true;
    }

    el.resWpm.textContent = String(result.wpm);
    el.resAcc.textContent = result.acc + '%';
    el.resRaw.textContent = String(result.rawWpm);
    el.resFirstAcc.textContent = result.acc + '%';
    el.resFinalAcc.textContent = result.finalAcc + '%';
    el.resErrors.textContent = String(result.errors);
    el.resChars.textContent = String(result.chars);
    el.resTime.textContent = formatTime(result.durationSec);
    el.resMaxStreak.textContent = String(result.maxStreak);

    // Run-specific weak keys
    var runWeak = [];
    Object.keys(result.perKeyStats || {}).forEach(function (k) {
      var s = result.perKeyStats[k];
      if (s.misses > 0) {
        var total = s.hits + s.misses;
        runWeak.push({ key: k, misses: s.misses, acc: Math.round((s.hits / total) * 100) });
      }
    });
    runWeak.sort(function (a, b) { return b.misses - a.misses || a.acc - b.acc; });

    el.resWeakKeysList.innerHTML = '';
    if (!runWeak.length) {
      el.resWeakKeysList.innerHTML = '<span class="clean-chip">Flawless run — zero missed keys!</span>';
    } else {
      runWeak.slice(0, 6).forEach(function (w) {
        var chip = document.createElement('span');
        chip.className = 'weak-chip';
        chip.innerHTML = '<strong>' + escapeHtml(w.key === 'Space' ? 'SPC' : w.key.toUpperCase()) + '</strong><span>' + w.misses + 'x · ' + w.acc + '%</span>';
        el.resWeakKeysList.appendChild(chip);
      });
    }

    renderSessionChart(el.resultsChartWrap, result.samples);
  }

  /* ---------- Pure SVG Charts ---------- */
  function renderSessionChart(container, samples) {
    if (!samples || samples.length < 1) {
      container.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--text-muted);font-size:12.5px;">Complete a slightly longer run to plot speed over time.</div>';
      return;
    }

    var pts = samples.slice();
    if (pts.length === 1) {
      pts.unshift({ t: 0, wpm: 0, rawWpm: 0, errors: 0 });
    }

    var W = 520, H = 160;
    var padL = 34, padR = 14, padT = 14, padB = 26;
    var innerW = W - padL - padR;
    var innerH = H - padT - padB;

    var maxT = Math.max(1, pts[pts.length - 1].t);
    var maxWpm = 20;
    pts.forEach(function (p) {
      if (p.wpm > maxWpm) maxWpm = p.wpm;
      if (p.rawWpm > maxWpm) maxWpm = p.rawWpm;
    });
    maxWpm = Math.ceil(maxWpm / 10) * 10 + 10;

    function xOf(t) { return padL + (t / maxT) * innerW; }
    function yOf(v) { return padT + innerH - (v / maxWpm) * innerH; }

    var grid = '';
    for (var g = 0; g <= 4; g++) {
      var val = Math.round((maxWpm / 4) * g);
      var gy = yOf(val);
      grid += '<line x1="' + padL + '" y1="' + gy + '" x2="' + (W - padR) + '" y2="' + gy + '" stroke="var(--border)" stroke-width="1"/>';
      grid += '<text x="' + (padL - 6) + '" y="' + (gy + 3.5) + '" text-anchor="end" fill="var(--text-muted)" font-size="10" font-family="var(--font-mono)">' + val + '</text>';
    }

    var xLabels = '';
    var steps = Math.min(5, pts.length);
    for (var xi = 0; xi <= steps; xi++) {
      var tv = Math.round((maxT / steps) * xi);
      xLabels += '<text x="' + xOf(tv) + '" y="' + (H - 6) + '" text-anchor="middle" fill="var(--text-muted)" font-size="10" font-family="var(--font-mono)">' + tv + 's</text>';
    }

    var rawPath = pts.map(function (p, i) { return (i ? 'L' : 'M') + xOf(p.t).toFixed(1) + ',' + yOf(p.rawWpm).toFixed(1); }).join(' ');
    var wpmPath = pts.map(function (p, i) { return (i ? 'L' : 'M') + xOf(p.t).toFixed(1) + ',' + yOf(p.wpm).toFixed(1); }).join(' ');
    var areaPath = wpmPath + ' L' + xOf(pts[pts.length - 1].t).toFixed(1) + ',' + (padT + innerH) + ' L' + xOf(pts[0].t).toFixed(1) + ',' + (padT + innerH) + ' Z';

    var errDots = pts.filter(function (p) { return p.errors > 0; }).map(function (p) {
      return '<circle cx="' + xOf(p.t).toFixed(1) + '" cy="' + yOf(p.wpm).toFixed(1) + '" r="3.6" fill="var(--err)" stroke="var(--bg-input)" stroke-width="1.2"><title>' + p.t + 's: ' + p.errors + ' error(s)</title></circle>';
    }).join('');

    container.innerHTML =
      '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="100%" preserveAspectRatio="none">' +
        grid +
        xLabels +
        '<path d="' + areaPath + '" fill="var(--accent-soft)"/>' +
        '<path d="' + rawPath + '" fill="none" stroke="var(--text-muted)" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.7"/>' +
        '<path d="' + wpmPath + '" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>' +
        errDots +
      '</svg>';
  }

  function renderHistoryChart(container, sessions) {
    var recent = (sessions || []).slice(-30);
    if (recent.length < 2) {
      container.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--text-muted);font-size:13px;">Complete at least 2 sessions to view your speed &amp; accuracy trend.</div>';
      return;
    }

    var W = 760, H = 200;
    var padL = 38, padR = 38, padT = 16, padB = 26;
    var innerW = W - padL - padR;
    var innerH = H - padT - padB;

    var maxWpm = 20;
    recent.forEach(function (s) { if (s.wpm > maxWpm) maxWpm = s.wpm; });
    maxWpm = Math.ceil(maxWpm / 10) * 10 + 10;

    function xOf(i) { return padL + (i / (recent.length - 1)) * innerW; }
    function yWpm(v) { return padT + innerH - (v / maxWpm) * innerH; }
    function yAcc(a) { return padT + innerH - (Math.max(60, Math.min(100, a)) - 60) / 40 * innerH; }

    var grid = '';
    for (var g = 0; g <= 4; g++) {
      var wv = Math.round((maxWpm / 4) * g);
      var gy = yWpm(wv);
      var av = 60 + g * 10;
      grid += '<line x1="' + padL + '" y1="' + gy + '" x2="' + (W - padR) + '" y2="' + gy + '" stroke="var(--border)" stroke-width="1"/>';
      grid += '<text x="' + (padL - 7) + '" y="' + (gy + 3.5) + '" text-anchor="end" fill="var(--text-muted)" font-size="10" font-family="var(--font-mono)">' + wv + '</text>';
      grid += '<text x="' + (W - padR + 7) + '" y="' + (gy + 3.5) + '" text-anchor="start" fill="var(--ok)" font-size="10" font-family="var(--font-mono)" opacity="0.75">' + av + '%</text>';
    }

    var wpmPath = recent.map(function (s, i) { return (i ? 'L' : 'M') + xOf(i).toFixed(1) + ',' + yWpm(s.wpm).toFixed(1); }).join(' ');
    var accPath = recent.map(function (s, i) { return (i ? 'L' : 'M') + xOf(i).toFixed(1) + ',' + yAcc(s.acc).toFixed(1); }).join(' ');
    var wpmDots = recent.map(function (s, i) {
      return '<circle cx="' + xOf(i).toFixed(1) + '" cy="' + yWpm(s.wpm).toFixed(1) + '" r="3" fill="var(--accent)"><title>' + escapeHtml(s.title) + ': ' + s.wpm + ' WPM, ' + s.acc + '% acc</title></circle>';
    }).join('');

    container.innerHTML =
      '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="100%">' +
        grid +
        '<path d="' + accPath + '" fill="none" stroke="var(--ok)" stroke-width="1.8" stroke-dasharray="4 3" opacity="0.85"/>' +
        '<path d="' + wpmPath + '" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>' +
        wpmDots +
      '</svg>';
  }

  /* ---------- Curriculum View ---------- */
  function renderCurriculum() {
    var lessons = Curriculum.LESSONS;
    var recommendedId = Storage.getRecommendedLessonId(lessons);
    var passedCount = 0;
    var totalStars = 0;
    var maxStars = lessons.length * 3;

    lessons.forEach(function (l) {
      var p = Storage.getLessonProgress(l.id);
      if (p.passed) passedCount += 1;
      totalStars += p.stars || 0;
    });

    el.curPassedCount.textContent = passedCount + '/' + lessons.length;
    el.curStarsCount.textContent = totalStars + '/' + maxStars;
    el.curPercentCount.textContent = Math.round((passedCount / lessons.length) * 100) + '%';
    el.curProgressFill.style.width = ((passedCount / lessons.length) * 100).toFixed(1) + '%';

    // Stage filters
    el.stageFilters.innerHTML = '';
    var allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = 'filter-chip ' + (appState.stageFilter === 'all' ? 'active' : '');
    allBtn.textContent = 'All Stages';
    allBtn.addEventListener('click', function () {
      appState.stageFilter = 'all';
      Storage.updateUI({ stageFilter: 'all' });
      renderCurriculum();
    });
    el.stageFilters.appendChild(allBtn);

    Curriculum.STAGES.forEach(function (st) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-chip ' + (appState.stageFilter === st.id ? 'active' : '');
      btn.textContent = st.id + ' · ' + st.name;
      btn.addEventListener('click', function () {
        appState.stageFilter = st.id;
        Storage.updateUI({ stageFilter: st.id });
        renderCurriculum();
      });
      el.stageFilters.appendChild(btn);
    });

    // Render grouped stage sections
    el.curriculumList.innerHTML = '';
    var stagesToShow = appState.stageFilter === 'all'
      ? Curriculum.STAGES
      : Curriculum.STAGES.filter(function (s) { return s.id === appState.stageFilter; });

    stagesToShow.forEach(function (st) {
      var section = document.createElement('div');
      section.className = 'stage-section';
      var stageLessons = lessons.filter(function (l) { return l.stage === st.id; });
      var stagePassed = stageLessons.filter(function (l) { return Storage.getLessonProgress(l.id).passed; }).length;

      var header = document.createElement('div');
      header.className = 'stage-section-header';
      header.innerHTML = '<h2>Stage ' + st.id + ': ' + escapeHtml(st.name) + '</h2>' +
        '<span>' + escapeHtml(st.subtitle) + ' · ' + stagePassed + '/' + stageLessons.length + ' passed</span>';
      section.appendChild(header);

      var grid = document.createElement('div');
      grid.className = 'lesson-grid';

      var savedDraft = Storage.getActiveSession();

      stageLessons.forEach(function (l) {
        var idx = lessons.indexOf(l) + 1;
        var prog = Storage.getLessonProgress(l.id);
        var isRec = l.id === recommendedId;
        var inProg = savedDraft && savedDraft.cfg && savedDraft.cfg.kind === 'lesson' && savedDraft.cfg.lessonId === l.id;
        var inProgPct = inProg ? Math.round((savedDraft.engineState.cursor / Math.max(1, savedDraft.cfg.text.length)) * 100) : 0;

        var card = document.createElement('button');
        card.type = 'button';
        card.className = 'lesson-card' + (isRec ? ' recommended' : '') + (prog.passed ? ' passed' : '');
        card.addEventListener('click', function () {
          if (inProg) {
            loadLesson(l.id, { keepSaved: true, restoreEngineState: savedDraft.engineState });
          } else {
            loadLesson(l.id);
          }
        });

        var starsHtml = [1, 2, 3].map(function (n) { return starSVG(n <= prog.stars); }).join('');
        var keysHtml = (l.keys || []).slice(0, 6).map(function (k) {
          return '<span class="lc-key">' + escapeHtml(k) + '</span>';
        }).join('');
        var tagHtml = inProg
          ? ' <span class="lc-tag in-progress">Resume ' + inProgPct + '%</span>'
          : (isRec ? ' <span class="lc-tag">Next</span>' : '');

        card.innerHTML =
          '<div class="lc-top">' +
            '<span class="lc-num">#' + String(idx).padStart(2, '0') + tagHtml + '</span>' +
            '<span class="lc-stars">' + starsHtml + '</span>' +
          '</div>' +
          '<div>' +
            '<h3 class="lc-title">' + escapeHtml(l.title) + '</h3>' +
            '<p class="lc-desc">' + escapeHtml(l.desc) + '</p>' +
          '</div>' +
          '<div class="lc-keys">' + keysHtml + '</div>' +
          '<div class="lc-bottom">' +
            '<span>Goal ' + l.targetWpm + ' WPM · ' + l.targetAcc + '%</span>' +
            (prog.attempts > 0
              ? '<span class="lc-best">Best ' + prog.bestWpm + ' · ' + prog.bestAcc + '%</span>'
              : '<span>Not tried</span>') +
          '</div>';

        grid.appendChild(card);
      });

      section.appendChild(grid);
      el.curriculumList.appendChild(section);
    });
  }

  /* ---------- Free Practice & Adaptive ---------- */
  function renderAdaptivePanel() {
    var weak = Storage.getWeakKeys(5, 8);
    el.adaptiveWeakKeysList.innerHTML = '';

    if (!weak.length) {
      el.adaptiveNote.textContent = 'Not enough per-key history yet. Launching now gives you a balanced problem-key drill (P, Q, Z, X, B, V) to jumpstart accuracy.';
      el.adaptiveWeakKeysList.innerHTML = '<span class="muted-text">Complete a couple of lessons or tests to detect your personal weak keys automatically.</span>';
      return;
    }

    el.adaptiveNote.textContent = 'Built dynamically from your ' + weak.slice(0, 6).length + ' weakest keys, weighted by error rate and keystroke latency.';
    weak.slice(0, 6).forEach(function (item) {
      var card = document.createElement('div');
      card.className = 'weak-detail-card';
      card.innerHTML =
        '<div class="wk-key">' + escapeHtml(item.key.toUpperCase()) + '</div>' +
        '<div class="wk-stat">' + item.acc.toFixed(0) + '% acc · ' + (item.avgMs > 0 ? Math.round(item.avgMs) + 'ms' : '-') + '</div>' +
        '<div class="wk-stat">' + item.misses + ' miss / ' + item.total + '</div>';
      el.adaptiveWeakKeysList.appendChild(card);
    });
  }

  function launchFreeTest() {
    var isTimed = appState.freeMode === 'time';
    var styleLabels = {
      common: 'Common Words',
      prose: 'Quotes & Prose',
      numbers: 'Numbers & Symbols',
      advanced: 'Advanced Vocabulary',
      code: 'Code Expressions'
    };
    var initialWords = isTimed ? Math.max(90, appState.freeDuration * 2) : appState.freeWords;
    var text = Curriculum.generateFreeText(appState.freeStyle, initialWords);

    startSession({
      kind: 'free',
      title: styleLabels[appState.freeStyle] + (isTimed ? ' · ' + appState.freeDuration + 's' : ' · ' + appState.freeWords + ' words'),
      desc: isTimed ? 'Type smoothly until time runs out. Extra words stream automatically.' : 'Complete the passage with high accuracy.',
      stageLabel: 'Free Practice',
      keys: [styleLabels[appState.freeStyle]],
      timeLimitSec: isTimed ? appState.freeDuration : null,
      wordCount: appState.freeWords,
      freeStyle: appState.freeStyle,
      text: text
    });
  }

  function launchAdaptiveDrill() {
    var weak = Storage.getWeakKeys(5, 6);
    var drill = Curriculum.generateAdaptiveDrill(weak);
    startSession({
      kind: 'adaptive',
      title: drill.title,
      desc: drill.desc,
      stageLabel: 'Adaptive Drill',
      keys: drill.keys.map(function (k) { return k.toUpperCase(); }),
      text: drill.text,
      timeLimitSec: null
    });
  }

  function launchCustomText() {
    var raw = el.customTextInput.value || '';
    var keepNewlines = el.customKeepNewlines.checked;
    var normalized = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    if (!keepNewlines) {
      normalized = normalized.replace(/\s+/g, ' ').trim();
    } else {
      normalized = normalized.replace(/\t/g, '  ').trim();
    }

    if (normalized.length < 5) {
      showToast('Paste at least 5 characters to start a custom drill.');
      el.customTextInput.focus();
      return;
    }

    var title = (el.customTitleInput.value || '').trim() || 'Custom Passage';
    Storage.saveCustomDraft(title, raw, keepNewlines);

    startSession({
      kind: 'custom',
      title: title,
      desc: 'Offline custom passage (' + normalized.length + ' characters).',
      stageLabel: 'Custom Text',
      keys: ['Custom'],
      text: normalized,
      multiline: normalized.indexOf('\n') !== -1,
      timeLimitSec: null
    });
  }

  /* ---------- Progress View ---------- */
  function renderProgressView() {
    var st = Storage.getState();
    var sessions = st.sessions || [];
    var recent10 = sessions.slice(-10);

    var avgWpm = recent10.length
      ? Math.round(recent10.reduce(function (a, s) { return a + s.wpm; }, 0) / recent10.length)
      : 0;
    var avgAcc = recent10.length
      ? Math.round(recent10.reduce(function (a, s) { return a + s.acc; }, 0) / recent10.length)
      : null;

    var today = Storage.getTodayStats();
    var streak = Storage.getStreak();

    el.kpiBestWpm.textContent = (st.totals.bestWpm || 0) + ' WPM';
    el.kpiAvgWpm.textContent = avgWpm + ' WPM';
    el.kpiAvgAcc.textContent = avgAcc !== null ? avgAcc + '%' : '—';
    el.kpiTodayTime.textContent = Math.floor(today.seconds / 60) + ' / ' + Math.round(today.goalSeconds / 60) + 'm';
    el.kpiStreak.textContent = streak + (streak === 1 ? ' day' : ' days');
    el.kpiTotalChars.textContent = (st.totals.chars || 0).toLocaleString();

    renderHistoryChart(el.historyChartWrap, sessions);
    renderHeatmap();

    // Level & Achievements grid
    var lv = Storage.getLevelInfo();
    el.progLevelSummary.textContent = 'Level ' + lv.level + ' · ' + lv.inLevel + ' / ' + lv.needed + ' XP (' + lv.xp + ' total)';
    el.progXpFill.style.width = lv.percent + '%';
    var earnedMap = st.badges || {};
    var badgesList = Curriculum.BADGES || [];
    var unlockedCount = 0;
    el.badgesGrid.innerHTML = badgesList.map(function (b) {
      var earned = Boolean(earnedMap[b.id]);
      if (earned) unlockedCount += 1;
      return '<div class="badge-card ' + (earned ? 'earned' : '') + '">' +
        '<div class="badge-icon">' + escapeHtml(b.symbol) + '</div>' +
        '<div><strong>' + escapeHtml(b.name) + '</strong><span>' + escapeHtml(b.desc) + '</span></div>' +
      '</div>';
    }).join('');
    el.progBadgeCount.textContent = unlockedCount + ' / ' + badgesList.length + ' unlocked';

    // Recent sessions table
    el.totalSessionsLabel.textContent = (st.totals.sessions || 0) + ' total run' + (st.totals.sessions === 1 ? '' : 's');
    var latest = sessions.slice(-15).reverse();
    if (!latest.length) {
      el.recentSessionsBody.innerHTML = '<tr class="empty-row"><td colspan="7">No completed sessions yet — finish your first lesson to see history here.</td></tr>';
    } else {
      el.recentSessionsBody.innerHTML = latest.map(function (s) {
        return '<tr>' +
          '<td>' + escapeHtml(s.title) + '</td>' +
          '<td style="color:var(--accent)">' + s.wpm + '</td>' +
          '<td>' + s.rawWpm + '</td>' +
          '<td>' + s.acc + '%</td>' +
          '<td>' + s.errors + '</td>' +
          '<td>' + formatTime(s.durationSec) + '</td>' +
          '<td style="color:var(--text-muted)">' + formatRelative(s.ts) + '</td>' +
        '</tr>';
      }).join('');
    }
  }

  function renderHeatmap() {
    var st = Storage.getState();
    var isDark = st.settings.theme !== 'paper';
    Keyboard.updateHeatmap(el.heatmapKeyboard, st.keyStats, appState.heatmapMode, isDark);

    if (appState.heatmapMode === 'speed') {
      el.heatmapLegend.innerHTML =
        '<span><i class="hm-swatch" style="background:hsl(148,62%,34%)"></i>Fastest</span>' +
        '<span><i class="hm-swatch" style="background:hsl(76,62%,34%)"></i>Moderate</span>' +
        '<span><i class="hm-swatch" style="background:hsl(3,62%,34%)"></i>Slowest</span>' +
        '<span><i class="hm-swatch" style="background:var(--key-bg)"></i>No data</span>';
    } else {
      el.heatmapLegend.innerHTML =
        '<span><i class="hm-swatch" style="background:hsl(148,62%,34%)"></i>99-100%</span>' +
        '<span><i class="hm-swatch" style="background:hsl(76,62%,34%)"></i>92-95%</span>' +
        '<span><i class="hm-swatch" style="background:hsl(3,62%,34%)"></i>&le;85%</span>' +
        '<span><i class="hm-swatch" style="background:var(--key-bg)"></i>No data</span>';
    }

    var weak = Storage.getWeakKeys(5, 6);
    if (!weak.length) {
      el.heatmapWeakSummary.innerHTML = '<span>Type a few drills to reveal your weakest keys automatically.</span>';
    } else {
      el.heatmapWeakSummary.innerHTML = '<strong>Top keys to practice:</strong> ' +
        weak.map(function (w) {
          return '<span class="weak-chip"><strong>' + escapeHtml(w.key.toUpperCase()) + '</strong><span>' + w.acc.toFixed(0) + '%</span></span>';
        }).join('');
    }
  }

  /* ---------- Event Binding ---------- */
  function bindEvents() {
    el.brand.addEventListener('click', function () { switchView('practice'); });
    el.navTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        switchView(tab.getAttribute('data-view'));
      });
    });

    el.chipLevel.addEventListener('click', function () { switchView('progress'); });
    el.chipDailyGoal.addEventListener('click', function () { switchView('progress'); });

    el.btnSoundToggle.addEventListener('click', function () {
      var cur = Storage.getState().settings.soundMode;
      Storage.updateSettings({ soundMode: cur === 'off' ? 'thock' : 'off' });
      applySettings();
      showToast(cur === 'off' ? 'Keystroke sound enabled' : 'Sound muted');
    });

    el.btnThemeCycle.addEventListener('click', function () {
      var cur = Storage.getState().settings.theme;
      var next = THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length];
      Storage.updateSettings({ theme: next });
      applySettings();
      var labels = { obsidian: 'Obsidian', paper: 'Ink & Paper', terminal: 'Terminal' };
      showToast('Theme: ' + labels[next]);
    });

    el.btnGuideOpen.addEventListener('click', function () { openModal(el.modalGuide); });
    el.btnSettingsOpen.addEventListener('click', function () { openModal(el.modalSettings); });

    document.querySelectorAll('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var modal = $(btn.getAttribute('data-close-modal'));
        if (modal) closeModal(modal);
      });
    });

    [el.modalGuide, el.modalSettings].forEach(function (backdrop) {
      backdrop.addEventListener('click', function (e) {
        if (e.target === backdrop) closeModal(backdrop);
      });
    });

    el.modalLessonIntro.addEventListener('click', function (e) {
      if (e.target === el.modalLessonIntro) closeLessonIntro();
    });
    el.btnIntroClose.addEventListener('click', closeLessonIntro);
    el.btnStartFromIntro.addEventListener('click', closeLessonIntro);
    el.introAutoToggle.addEventListener('change', function () {
      Storage.updateSettings({ lessonIntroMode: el.introAutoToggle.checked ? 'auto' : 'manual' });
      applySettings();
    });

    // Practice controls
    el.btnShowIntro.addEventListener('click', function () {
      if (appState.activeSession && appState.activeSession.kind === 'lesson') {
        openLessonIntro(Curriculum.getLessonById(appState.activeSession.lessonId));
      }
    });
    el.modePills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        Storage.updateSettings({ errorMode: pill.getAttribute('data-error-mode') });
        applySettings();
        focusTypingArea();
      });
    });

    el.btnPrevLesson.addEventListener('click', function () {
      if (appState.activeSession && appState.activeSession.kind === 'lesson') {
        var prev = Curriculum.getAdjacentLesson(appState.activeSession.lessonId, -1);
        if (prev) loadLesson(prev.id);
      }
    });

    el.btnNextLesson.addEventListener('click', function () {
      if (appState.activeSession && appState.activeSession.kind === 'lesson') {
        var next = Curriculum.getAdjacentLesson(appState.activeSession.lessonId, 1);
        if (next) loadLesson(next.id);
      }
    });

    el.btnRestart.addEventListener('click', restartSession);
    el.btnResumeStartOver.addEventListener('click', restartSession);
    el.btnResumeDismiss.addEventListener('click', function () {
      el.resumeBanner.hidden = true;
      focusTypingArea();
    });

    el.btnToggleKeyboard.addEventListener('click', function () {
      var nextVal = !Storage.getState().settings.showKeyboard;
      Storage.updateSettings({ showKeyboard: nextVal });
      applySettings();
      focusTypingArea();
    });

    el.typingStage.addEventListener('click', focusTypingArea);

    // Results buttons
    el.btnResNext.addEventListener('click', function () {
      if (appState.activeSession && appState.activeSession.kind === 'lesson') {
        var next = Curriculum.getAdjacentLesson(appState.activeSession.lessonId, 1);
        if (next) loadLesson(next.id);
      }
    });
    el.btnResRetry.addEventListener('click', restartSession);
    el.btnResAdaptive.addEventListener('click', launchAdaptiveDrill);
    el.btnResCurriculum.addEventListener('click', function () { switchView('curriculum'); });

    // Curriculum CTA
    el.btnContinueRecommended.addEventListener('click', function () {
      loadLesson(Storage.getRecommendedLessonId(Curriculum.LESSONS));
    });

    // Free Practice tabs & selectors
    el.subtabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var target = tab.getAttribute('data-free-tab');
        if (target !== 'game' && appState.rainGame && appState.rainGame.running) {
          appState.rainGame.stop();
          el.btnPauseGame.hidden = true;
          el.btnResumeGame.hidden = true;
          el.gameOverlayStats.hidden = true;
          el.gameOverlay.hidden = false;
        }
        appState.freeTab = target;
        Storage.updateUI({ freeTab: target });
        el.subtabs.forEach(function (t) { t.classList.toggle('active', t === tab); });
        el.freePanels.forEach(function (p) { p.classList.toggle('active', p.id === 'free-panel-' + target); });
        if (target === 'adaptive') renderAdaptivePanel();
        if (target === 'game') el.gameBest.textContent = String(Storage.getState().gameHighScore || 0);
      });
    });

    // Word Rain helpers & controls
    el.gamePoolSelect.querySelectorAll('.seg-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        appState.rainPool = btn.getAttribute('data-pool');
        Storage.updateUI({ rainPool: appState.rainPool });
        el.gamePoolSelect.querySelectorAll('.seg-btn').forEach(function (b) { b.classList.toggle('active', b === btn); });
        if (appState.rainGame) {
          appState.rainGame.setPool(appState.rainPool);
          if (appState.rainGame.running) {
            launchRainGame();
          }
        }
      });
    });

    el.gameDiffSelect.querySelectorAll('.seg-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        appState.rainDiff = btn.getAttribute('data-diff');
        Storage.updateUI({ rainDifficulty: appState.rainDiff });
        el.gameDiffSelect.querySelectorAll('.seg-btn').forEach(function (b) { b.classList.toggle('active', b === btn); });
        if (appState.rainGame) {
          appState.rainGame.setDifficulty(appState.rainDiff);
        }
        updateGameIdleBadge();
        if (appState.rainGame && appState.rainGame.running) {
          launchRainGame();
        }
      });
    });

    el.btnStartGame.addEventListener('click', launchRainGame);
    el.btnResumeGame.addEventListener('click', resumeRainGame);
    el.btnPauseGame.addEventListener('click', function () {
      if (!appState.rainGame || !appState.rainGame.running) return;
      if (appState.rainGame.paused) resumeRainGame();
      else pauseRainGame();
    });

    el.freeModeSelect.querySelectorAll('.seg-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        appState.freeMode = btn.getAttribute('data-free-mode');
        Storage.updateUI({ freeMode: appState.freeMode });
        el.freeModeSelect.querySelectorAll('.seg-btn').forEach(function (b) { b.classList.toggle('active', b === btn); });
        el.freeDurationGroup.hidden = appState.freeMode !== 'time';
        el.freeWordCountGroup.hidden = appState.freeMode !== 'words';
      });
    });

    el.freeDurationSelect.querySelectorAll('.seg-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        appState.freeDuration = parseInt(btn.getAttribute('data-duration'), 10);
        Storage.updateUI({ freeDuration: appState.freeDuration });
        el.freeDurationSelect.querySelectorAll('.seg-btn').forEach(function (b) { b.classList.toggle('active', b === btn); });
      });
    });

    el.freeWordCountSelect.querySelectorAll('.seg-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        appState.freeWords = parseInt(btn.getAttribute('data-words'), 10);
        Storage.updateUI({ freeWords: appState.freeWords });
        el.freeWordCountSelect.querySelectorAll('.seg-btn').forEach(function (b) { b.classList.toggle('active', b === btn); });
      });
    });

    el.freeStyleSelect.querySelectorAll('.style-card').forEach(function (card) {
      card.addEventListener('click', function () {
        appState.freeStyle = card.getAttribute('data-style');
        Storage.updateUI({ freeStyle: appState.freeStyle });
        el.freeStyleSelect.querySelectorAll('.style-card').forEach(function (c) { c.classList.toggle('active', c === card); });
      });
    });

    el.btnStartFreeTest.addEventListener('click', launchFreeTest);
    el.btnStartAdaptiveDrill.addEventListener('click', launchAdaptiveDrill);
    el.btnProgressAdaptive.addEventListener('click', launchAdaptiveDrill);

    el.customTitleInput.addEventListener('input', function () {
      Storage.saveCustomDraft(el.customTitleInput.value, el.customTextInput.value, el.customKeepNewlines.checked);
    });
    el.customKeepNewlines.addEventListener('change', function () {
      Storage.saveCustomDraft(el.customTitleInput.value, el.customTextInput.value, el.customKeepNewlines.checked);
    });
    el.customTextInput.addEventListener('input', function () {
      el.customCharCount.textContent = el.customTextInput.value.length + ' characters';
      Storage.saveCustomDraft(el.customTitleInput.value, el.customTextInput.value, el.customKeepNewlines.checked);
    });

    el.btnStartCustomText.addEventListener('click', launchCustomText);
    el.btnLoadSampleCustom.addEventListener('click', function () {
      el.customTitleInput.value = 'Focus & Rhythm';
      el.customTextInput.value = 'Good typing feels unhurried. Read slightly ahead of your fingers, keep your wrists light, and aim for clean keystrokes instead of frantic bursts. Every steady minute builds durable muscle memory.';
      el.customCharCount.textContent = el.customTextInput.value.length + ' characters';
      Storage.saveCustomDraft(el.customTitleInput.value, el.customTextInput.value, el.customKeepNewlines.checked);
    });

    // Code Lab controls
    el.clModeSelect.querySelectorAll('.seg-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        appState.clMode = btn.getAttribute('data-cl-mode');
        Storage.updateUI({ codeMode: appState.clMode });
        el.clModeSelect.querySelectorAll('.seg-btn').forEach(function (b) { b.classList.toggle('active', b === btn); });
        initCodeLabDeck(true);
      });
    });

    el.clDiffSelect.querySelectorAll('.seg-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        appState.clDiff = btn.getAttribute('data-cl-diff');
        Storage.updateUI({ codeDiff: appState.clDiff });
        el.clDiffSelect.querySelectorAll('.seg-btn').forEach(function (b) { b.classList.toggle('active', b === btn); });
        initCodeLabDeck(true);
      });
    });

    el.clTrackFilters.querySelectorAll('.filter-chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        appState.clTrack = chip.getAttribute('data-cl-track');
        Storage.updateUI({ codeTrack: appState.clTrack });
        el.clTrackFilters.querySelectorAll('.filter-chip').forEach(function (c) { c.classList.toggle('active', c === chip); });
        initCodeLabDeck(true);
      });
    });

    function autoSizeBlank() {
      var len = (el.clBlankInput.value || '').length;
      el.clBlankInput.style.width = Math.max(148, Math.min(460, (len + 3) * 9.8)) + 'px';
    }
    el.clBlankInput.addEventListener('input', function () {
      autoSizeBlank();
      el.clBlankInput.classList.remove('is-wrong');
      el.clCard.classList.remove('cl-wrong');
    });
    el.clDefInput.addEventListener('input', function () {
      el.clDefInput.classList.remove('is-wrong');
      el.clCard.classList.remove('cl-wrong');
    });

    el.clBtnSubmit.addEventListener('click', submitCodeLabAnswer);
    el.clBtnNext.addEventListener('click', nextCodeLabChallenge);
    el.clBtnHint.addEventListener('click', showCodeLabHint);
    el.clBtnReveal.addEventListener('click', revealCodeLabAnswer);
    el.clBtnSkip.addEventListener('click', nextCodeLabChallenge);
    el.clBtnTypeFull.addEventListener('click', practiceFullCodeSnippet);

    // Progress heatmap toggle & backup controls
    el.heatmapModeToggle.querySelectorAll('.seg-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        appState.heatmapMode = btn.getAttribute('data-heatmap');
        Storage.updateUI({ heatmapMode: appState.heatmapMode });
        el.heatmapModeToggle.querySelectorAll('.seg-btn').forEach(function (b) { b.classList.toggle('active', b === btn); });
        renderHeatmap();
      });
    });

    el.btnExportData.addEventListener('click', function () {
      var blob = new Blob([Storage.exportJSON()], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'keycraft-progress-' + Storage.todayKey() + '.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Progress exported as JSON');
    });

    el.importDataInput.addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          Storage.importJSON(String(reader.result));
          applySettings();
          renderProgressView();
          showToast('Progress imported successfully');
        } catch (err) {
          showToast('Could not import file — invalid backup JSON');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    el.btnResetData.addEventListener('click', function () {
      if (!appState.resetArmed) {
        appState.resetArmed = true;
        el.btnResetData.textContent = 'Click again to confirm';
        if (appState.resetTimer) clearTimeout(appState.resetTimer);
        appState.resetTimer = setTimeout(function () {
          appState.resetArmed = false;
          el.btnResetData.textContent = 'Reset Progress';
        }, 4000);
        return;
      }
      appState.resetArmed = false;
      el.btnResetData.textContent = 'Reset Progress';
      Storage.resetAll();
      applySettings();
      renderProgressView();
      showToast('All local progress cleared');
    });

    // Settings modal controls
    el.setTheme.querySelectorAll('.seg-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Storage.updateSettings({ theme: btn.getAttribute('data-theme-val') });
        applySettings();
      });
    });

    el.setCaretStyle.querySelectorAll('.seg-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Storage.updateSettings({ caretStyle: btn.getAttribute('data-caret') });
        applySettings();
      });
    });

    el.setFontSize.querySelectorAll('.seg-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Storage.updateSettings({ fontSize: btn.getAttribute('data-font') });
        applySettings();
      });
    });

    el.setErrorMode.addEventListener('change', function () {
      Storage.updateSettings({ errorMode: el.setErrorMode.value });
      applySettings();
    });

    el.setSoundMode.addEventListener('change', function () {
      Storage.updateSettings({ soundMode: el.setSoundMode.value });
      applySettings();
      if (el.setSoundMode.value !== 'off') {
        Sound.playKey(el.setSoundMode.value, Storage.getState().settings.soundVolume, true, 'f');
      }
    });

    el.setSoundVolume.addEventListener('input', function () {
      var val = parseInt(el.setSoundVolume.value, 10) / 100;
      Storage.updateSettings({ soundVolume: val });
      el.setVolumeLabel.textContent = Math.round(val * 100) + '%';
      applySettings();
    });

    el.setDailyGoal.addEventListener('change', function () {
      var mins = Math.max(5, Math.min(180, parseInt(el.setDailyGoal.value, 10) || 15));
      Storage.updateSettings({ dailyGoalMinutes: mins });
      applySettings();
    });

    el.setIntroMode.addEventListener('change', function () {
      Storage.updateSettings({ lessonIntroMode: el.setIntroMode.value });
      applySettings();
    });

    el.setGameEffects.querySelectorAll('.seg-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Storage.updateSettings({ gameEffects: btn.getAttribute('data-fx') });
        applySettings();
        showToast('Game animations: ' + btn.textContent);
      });
    });

    el.setShowPaceRacer.addEventListener('change', function () {
      Storage.updateSettings({ showPaceRacer: el.setShowPaceRacer.checked });
      applySettings();
    });

    el.setShowKeyboard.addEventListener('change', function () {
      Storage.updateSettings({ showKeyboard: el.setShowKeyboard.checked });
      applySettings();
    });
    el.setShowFingerColors.addEventListener('change', function () {
      Storage.updateSettings({ showFingerColors: el.setShowFingerColors.checked });
      applySettings();
    });
    el.setShowHands.addEventListener('change', function () {
      Storage.updateSettings({ showHands: el.setShowHands.checked });
      applySettings();
    });
    el.setSmoothCaret.addEventListener('change', function () {
      Storage.updateSettings({ smoothCaret: el.setSmoothCaret.checked });
      applySettings();
    });
    el.setAutoIndent.addEventListener('change', function () {
      Storage.updateSettings({ autoIndent: el.setAutoIndent.checked });
      applySettings();
    });
    el.setBlindMode.addEventListener('change', function () {
      Storage.updateSettings({ blindMode: el.setBlindMode.checked });
      applySettings();
    });

    // Global typing & shortcut capture
    root.addEventListener('keydown', handleGlobalKeydown);
    root.addEventListener('resize', function () {
      if (appState.view === 'practice') {
        appState.scrollY = 0;
        positionCaret();
        if (appState.engine) {
          updateKeyGuide(appState.engine.getSnapshot().nextChar);
        }
      }
      if (!el.modalLessonIntro.hidden && appState.introLesson) {
        var activeCard = el.introKeyGrid.querySelector('.intro-key-card.active');
        var previewCh = activeCard ? activeCard.getAttribute('data-intro-char') : getIntroFocusChars(appState.introLesson)[0];
        if (previewCh) previewIntroKey(previewCh, false);
      }
    });

    // Pause clock & flush exact session snapshot on tab switch / close / reload
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && appState.engine && appState.engine.started && !appState.engine.finished) {
        appState.engine.pause();
        saveActiveProgressNow(false);
      }
    });
    function flushOnExit() {
      if (appState.engine && appState.engine.started && !appState.engine.finished) {
        appState.engine.pause();
        saveActiveProgressNow(false);
      }
    }
    root.addEventListener('pagehide', flushOnExit);
    root.addEventListener('beforeunload', flushOnExit);

    // Clear hidden input so it never holds stale characters
    el.hiddenInput.addEventListener('input', function () {
      var val = el.hiddenInput.value;
      el.hiddenInput.value = '';
      if (val && appState.engine && appState.view === 'practice' && !isAnyModalOpen() && el.resultsCard.hidden) {
        // Fallback for IME / mobile virtual keyboards
        for (var i = 0; i < val.length; i++) {
          appState.engine.handleInput(val[i]);
        }
      }
    });
  }

  function handleGlobalKeydown(e) {
    if (e.isComposing) return;

    // Interactive Lesson Intro key handling (try keys right inside the intro!)
    if (!el.modalLessonIntro.hidden) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeLessonIntro();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      var focusChars = getIntroFocusChars(appState.introLesson);
      var keyMatch = e.key === 'Enter' ? '\n' : e.key;
      var matched = focusChars.indexOf(keyMatch) !== -1;

      if (e.key === 'Enter') {
        e.preventDefault();
        if (matched && !appState.introChecked['\n']) {
          appState.introChecked['\n'] = true;
          var nlCard = el.introKeyGrid.querySelector('[data-intro-char="\n"]');
          if (nlCard) {
            nlCard.classList.add('checked');
            var nc = nlCard.querySelector('.ikc-check');
            if (nc) nc.hidden = false;
          }
          previewIntroKey('\n', true);
          updateIntroWarmupStatus();
          return;
        }
        closeLessonIntro();
        return;
      }

      if (matched) {
        e.preventDefault();
        appState.introChecked[keyMatch] = true;
        var cardEl = Array.prototype.find.call(el.introKeyGrid.querySelectorAll('.intro-key-card'), function (c) {
          return c.getAttribute('data-intro-char') === keyMatch;
        });
        if (cardEl) {
          cardEl.classList.add('checked');
          var chk = cardEl.querySelector('.ikc-check');
          if (chk) chk.hidden = false;
        }
        previewIntroKey(keyMatch, true);
        updateIntroWarmupStatus();
      } else if (e.key === ' ') {
        e.preventDefault();
        closeLessonIntro();
      } else if (e.key.length === 1) {
        // Preview any other key clicked too!
        previewIntroKey(e.key, true);
      }
      return;
    }

    // Close Guide / Settings modals with Esc first
    if (e.key === 'Escape' && isAnyModalOpen()) {
      e.preventDefault();
      closeModal(el.modalGuide);
      closeModal(el.modalSettings);
      return;
    }

    // Route keys cleanly inside Code Lab (Enter check/next, Tab hint, Esc reveal)
    if (appState.view === 'codelab' && !isAnyModalOpen()) {
      if (e.key === 'Tab') {
        e.preventDefault();
        if (!appState.clSolved) showCodeLabHint();
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        if (!appState.clSolved) revealCodeLabAnswer();
        else nextCodeLabChallenge();
        return;
      }
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (appState.clSolved) nextCodeLabChallenge();
        else submitCodeLabAnswer();
        return;
      }
      return;
    }

    // Route keys directly into Word Rain mini-game when running
    if (appState.view === 'free' && appState.freeTab === 'game' && appState.rainGame && appState.rainGame.running) {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (appState.rainGame.paused) resumeRainGame();
        else pauseRainGame();
        return;
      }
      if (appState.rainGame.paused) return;
      if (!e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'Backspace' || e.key.length === 1)) {
        e.preventDefault();
        appState.rainGame.handleKey(e.key);
      }
      return;
    }

    if (appState.view !== 'practice' || isAnyModalOpen()) return;

    // Ignore typing while user focuses unrelated buttons? Still allow Esc / shortcuts
    var active = document.activeElement;
    var inOtherField = active && (active.tagName === 'INPUT' || active.tagName === 'SELECT' || (active.tagName === 'TEXTAREA' && active !== el.hiddenInput));
    if (inOtherField) return;

    // Ctrl + ArrowLeft / ArrowRight for prev/next lesson
    if ((e.ctrlKey || e.metaKey) && !e.altKey) {
      if (e.key === 'ArrowLeft' && appState.activeSession && appState.activeSession.kind === 'lesson') {
        var prev = Curriculum.getAdjacentLesson(appState.activeSession.lessonId, -1);
        if (prev) { e.preventDefault(); loadLesson(prev.id); }
      } else if (e.key === 'ArrowRight' && appState.activeSession && appState.activeSession.kind === 'lesson') {
        var next = Curriculum.getAdjacentLesson(appState.activeSession.lessonId, 1);
        if (next) { e.preventDefault(); loadLesson(next.id); }
      }
      return;
    }

    if (e.altKey) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      restartSession();
      return;
    }

    // When results card is showing, Enter advances to next lesson (or retries)
    if (!el.resultsCard.hidden) {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (appState.activeSession && appState.activeSession.kind === 'lesson') {
          var nx = Curriculum.getAdjacentLesson(appState.activeSession.lessonId, 1);
          if (nx) { loadLesson(nx.id); return; }
        }
        restartSession();
      }
      return;
    }

    // Typing key handling
    if (!appState.engine) return;

    if (e.key === 'Backspace' || e.key === 'Enter' || e.key === 'Tab' || e.key === ' ') {
      e.preventDefault();
      appState.engine.handleInput(e.key);
      return;
    }

    if (e.key.length === 1) {
      // Let hidden input receive? No, handle directly and prevent duplicate input event
      e.preventDefault();
      appState.engine.handleInput(e.key);
    }
  }

  /* ---------- Code Lab (MERN + Next.js) Controller ---------- */
  function clMultiplier(streak) {
    if (streak >= 12) return 5;
    if (streak >= 8) return 4;
    if (streak >= 5) return 3;
    if (streak >= 3) return 2;
    return 1;
  }

  function updateCodeLabHud() {
    var st = Storage.getState().codeLab || { highScore: 0, mastered: {} };
    var masteredCount = Object.keys(st.mastered || {}).length;
    el.clScore.textContent = String(appState.clScore);
    el.clStreak.textContent = String(appState.clStreak);
    el.clMult.textContent = 'x' + clMultiplier(appState.clStreak);
    el.clMastered.textContent = masteredCount + '/' + CodeLab.CHALLENGES.length;
    el.clBest.textContent = String(st.highScore || 0);
  }

  function initCodeLabDeck(forceRebuild) {
    var mastered = (Storage.getState().codeLab && Storage.getState().codeLab.mastered) || {};
    if (forceRebuild || !appState.clDeck.length) {
      appState.clDeck = CodeLab.filterDeck({
        type: appState.clMode,
        track: appState.clTrack,
        diff: appState.clDiff
      }, mastered);
      appState.clIndex = 0;
    }
    updateCodeLabHud();
    renderCurrentCodeChallenge();
  }

  function renderCurrentCodeChallenge() {
    el.clCard.classList.remove('cl-solved', 'cl-wrong');
    el.clHintBox.hidden = true;
    el.clTakeaway.hidden = true;
    el.clTakeaway.classList.remove('revealed');
    el.clMaskPreview.hidden = true;
    el.clBtnSubmit.hidden = false;
    el.clBtnNext.hidden = true;
    el.clBtnHint.disabled = false;
    el.clBtnReveal.disabled = false;
    appState.clHintLevel = 0;
    appState.clSolved = false;

    if (!appState.clDeck.length) {
      appState.clCurrent = null;
      el.clFilename.textContent = 'empty-filter';
      el.clKindLabel.textContent = 'NO MATCHES';
      el.clPrompt.textContent = 'No challenges match this track + difficulty filter. Try switching difficulty to "All".';
      el.clCodeWrap.hidden = true;
      el.clDefWrap.hidden = true;
      el.clBtnSubmit.hidden = true;
      el.clBtnHint.disabled = true;
      el.clBtnReveal.disabled = true;
      el.clBtnTypeFull.hidden = true;
      el.clCounterBadge.textContent = '0 / 0';
      return;
    }

    var ch = appState.clDeck[appState.clIndex % appState.clDeck.length];
    appState.clCurrent = ch;
    var mastered = (Storage.getState().codeLab && Storage.getState().codeLab.mastered) || {};

    el.clTrackBadge.textContent = CodeLab.getTrackLabel(ch.track);
    el.clDiffBadge.textContent = ch.diff.charAt(0).toUpperCase() + ch.diff.slice(1);
    el.clMasteredBadge.hidden = !mastered[ch.id];
    el.clCounterBadge.textContent = ((appState.clIndex % appState.clDeck.length) + 1) + ' / ' + appState.clDeck.length;
    el.clPrompt.textContent = ch.prompt;

    if (ch.type === 'fill') {
      el.clKindLabel.textContent = 'FILL IN THE MISSING CODE';
      el.clFilename.textContent = ch.file || 'index.ts';
      el.clCodeWrap.hidden = false;
      el.clDefWrap.hidden = true;
      el.clBtnTypeFull.hidden = false;

      el.clCodeBefore.innerHTML = CodeLab.highlightCode(ch.before || '');
      el.clCodeAfter.innerHTML = CodeLab.highlightCode(ch.after || '');
      el.clBlankInput.value = '';
      el.clBlankInput.readOnly = false;
      el.clBlankInput.classList.remove('is-right', 'is-wrong');
      el.clBlankInput.style.width = Math.max(148, Math.min(280, (ch.answer.length + 3) * 9.8)) + 'px';
      setTimeout(function () {
        if (appState.view === 'codelab') el.clBlankInput.focus({ preventScroll: true });
      }, 20);
    } else {
      el.clKindLabel.textContent = 'RECALL THE CONCEPT / API / FILE';
      el.clFilename.textContent = ch.track + '-recall.md';
      el.clCodeWrap.hidden = true;
      el.clDefWrap.hidden = false;
      el.clBtnTypeFull.hidden = true;

      el.clDefInput.value = '';
      el.clDefInput.readOnly = false;
      el.clDefInput.classList.remove('is-right', 'is-wrong');
      setTimeout(function () {
        if (appState.view === 'codelab') el.clDefInput.focus({ preventScroll: true });
      }, 20);
    }
  }

  function showCodeLabHint() {
    var ch = appState.clCurrent;
    if (!ch || appState.clSolved) return;
    appState.clHintLevel += 1;
    el.clHintBox.hidden = false;
    var revealChars = Math.min(Math.max(2, appState.clHintLevel * 2), Math.max(2, Math.floor(ch.answer.length * 0.65)));
    var mask = CodeLab.buildMaskHint(ch.answer, revealChars);
    el.clHintBox.innerHTML = '<strong>Hint:</strong> ' + escapeHtml(ch.hint || '') + ' &nbsp;<code style="color:var(--accent);font-family:var(--font-mono)">' + escapeHtml(mask) + '</code>';
    if (ch.type === 'def') {
      el.clMaskPreview.hidden = false;
      el.clMaskPreview.textContent = mask;
    }
    var inp = ch.type === 'fill' ? el.clBlankInput : el.clDefInput;
    inp.focus({ preventScroll: true });
  }

  function submitCodeLabAnswer() {
    var ch = appState.clCurrent;
    if (!ch || appState.clSolved) return;
    var inp = ch.type === 'fill' ? el.clBlankInput : el.clDefInput;
    var val = inp.value || '';
    var st = Storage.getState().settings;

    if (!val.trim()) {
      inp.focus({ preventScroll: true });
      return;
    }

    var ok = CodeLab.checkAnswer(ch, val);
    Sound.playKey(st.soundMode, st.soundVolume, ok, ok ? 'f' : 'x');

    if (ok) {
      appState.clSolved = true;
      appState.clStreak += 1;
      var mult = clMultiplier(appState.clStreak);
      var hintPenalty = appState.clHintLevel > 0 ? 0.65 : 1;
      var pts = Math.round((ch.type === 'fill' ? 100 : 80) * mult * hintPenalty);
      appState.clScore += pts;

      var xpGain = Math.round((ch.type === 'fill' ? 28 : 22) * hintPenalty + Math.min(18, appState.clStreak * 2));
      var saved = Storage.recordCodeSolve(ch.id, appState.clScore, appState.clStreak, ch.answer.length, xpGain);

      inp.value = ch.answer;
      inp.readOnly = true;
      inp.classList.remove('is-wrong');
      inp.classList.add('is-right');
      el.clCard.classList.remove('cl-wrong');
      el.clCard.classList.add('cl-solved');
      el.clMasteredBadge.hidden = false;

      el.clTakeaway.classList.remove('revealed');
      el.clTakeaway.hidden = false;
      el.clResultHeading.textContent = 'Correct! +' + pts + ' pts · +' + saved.xp.gained + ' XP' + (saved.xp.leveledUp ? ' · LEVEL UP!' : '');
      el.clAnswerEcho.textContent = ch.answer;
      el.clTakeawayText.textContent = ch.takeaway || '';

      el.clBtnSubmit.hidden = true;
      el.clBtnNext.hidden = false;
      el.clBtnHint.disabled = true;
      el.clBtnReveal.disabled = true;

      if (saved.unlocked && saved.unlocked.length) {
        Effects.spawnConfetti(true);
        var b = findBadge(saved.unlocked[0]);
        if (b) showToast('Achievement Unlocked: ' + b.name + '!', true);
      } else if (saved.xp.leveledUp || appState.clStreak === 5 || appState.clStreak === 10) {
        Effects.spawnConfetti(false);
      }

      updateHeaderStats();
      updateCodeLabHud();
    } else {
      appState.clStreak = 0;
      inp.classList.add('is-wrong');
      el.clCard.classList.remove('cl-wrong');
      void el.clCard.offsetWidth;
      el.clCard.classList.add('cl-wrong');
      updateCodeLabHud();
      inp.focus({ preventScroll: true });
      inp.select();
    }
  }

  function revealCodeLabAnswer() {
    var ch = appState.clCurrent;
    if (!ch || appState.clSolved) return;
    appState.clSolved = true;
    appState.clStreak = 0;
    var inp = ch.type === 'fill' ? el.clBlankInput : el.clDefInput;
    inp.value = ch.answer;
    inp.readOnly = true;
    inp.classList.remove('is-wrong');
    inp.classList.add('is-right');

    el.clTakeaway.classList.add('revealed');
    el.clTakeaway.hidden = false;
    el.clResultHeading.textContent = 'Answer Revealed (no streak bonus)';
    el.clAnswerEcho.textContent = ch.answer;
    el.clTakeawayText.textContent = ch.takeaway || '';

    el.clBtnSubmit.hidden = true;
    el.clBtnNext.hidden = false;
    el.clBtnHint.disabled = true;
    el.clBtnReveal.disabled = true;
    updateCodeLabHud();
  }

  function nextCodeLabChallenge() {
    if (!appState.clDeck.length) return;
    appState.clIndex += 1;
    if (appState.clIndex >= appState.clDeck.length) {
      var mastered = (Storage.getState().codeLab && Storage.getState().codeLab.mastered) || {};
      appState.clDeck = CodeLab.filterDeck({
        type: appState.clMode,
        track: appState.clTrack,
        diff: appState.clDiff
      }, mastered);
      appState.clIndex = 0;
      showToast('Deck reshuffled — keep going!');
    }
    renderCurrentCodeChallenge();
  }

  function practiceFullCodeSnippet() {
    var ch = appState.clCurrent;
    if (!ch || ch.type !== 'fill') return;
    var fullCode = CodeLab.getFullSnippet(ch);
    startSession({
      kind: 'custom',
      title: CodeLab.getTrackLabel(ch.track) + ' · ' + (ch.file || 'Snippet'),
      desc: ch.prompt,
      stageLabel: 'Code Lab Snippet',
      keys: [CodeLab.getTrackLabel(ch.track), 'Enter'],
      text: fullCode,
      multiline: fullCode.indexOf('\n') !== -1,
      timeLimitSec: null
    });
  }

  function updateGameIdleBadge() {
    if (!el.gameOverlayBadge) return;
    var prof = (Game.DIFFICULTIES && Game.DIFFICULTIES[appState.rainDiff]) || { label: 'Relaxed', desc: '' };
    el.gameOverlayBadge.textContent = 'WORD RAIN · ' + prof.label.toUpperCase();
    if (!appState.rainGame || !appState.rainGame.running) {
      el.gameOverlayDesc.textContent = prof.desc + '. Type any word\'s first letter to lock on automatically and chain combos up to x5.';
    }
  }

  function launchRainGame() {
    if (!appState.rainGame) return;
    appState.rainGame.setPool(appState.rainPool);
    appState.rainGame.setDifficulty(appState.rainDiff);
    el.gameOverlay.hidden = true;
    el.gameOverlayStats.hidden = true;
    el.btnResumeGame.hidden = true;
    el.btnPauseGame.hidden = false;
    el.btnPauseGame.textContent = 'Pause';
    el.gameCueText.textContent = 'Type any word\'s first letter to lock on';
    el.gameCueDot.style.background = 'var(--accent)';
    el.gameArena.focus({ preventScroll: true });
    appState.rainGame.start();
  }

  function pauseRainGame() {
    if (!appState.rainGame || !appState.rainGame.running) return;
    appState.rainGame.pause();
    el.btnPauseGame.textContent = 'Resume';
    el.gameOverlayBadge.textContent = 'PAUSED · WAVE ' + appState.rainGame.wave;
    el.gameOverlayTitle.textContent = 'Take a Breather';
    el.gameOverlayDesc.textContent = 'Press Esc or click Resume whenever you are ready to keep playing.';
    el.gameOverlayStats.hidden = false;
    el.gameOverlayStats.innerHTML =
      '<div class="gov-stat"><span>Score</span><strong>' + appState.rainGame.score + '</strong></div>' +
      '<div class="gov-stat"><span>Cleared</span><strong>' + appState.rainGame.cleared + '</strong></div>' +
      '<div class="gov-stat"><span>Lives</span><strong>' + appState.rainGame.lives + '/' + appState.rainGame.maxLives + '</strong></div>';
    el.btnStartGame.textContent = 'Restart';
    el.btnResumeGame.hidden = false;
    el.gameOverlay.hidden = false;
  }

  function resumeRainGame() {
    if (!appState.rainGame || !appState.rainGame.running) return;
    el.gameOverlay.hidden = true;
    el.btnResumeGame.hidden = true;
    el.btnPauseGame.textContent = 'Pause';
    el.gameArena.focus({ preventScroll: true });
    appState.rainGame.resume();
  }

  function init() {
    cacheElements();
    Storage.load();

    // Render static keyboards & hands once
    var settings = Storage.getState().settings;
    Keyboard.renderKeyboard(el.liveKeyboard, { showFingerColors: settings.showFingerColors });
    Keyboard.renderHands(el.liveHandLeft, el.liveHandRight);
    Keyboard.renderKeyboard(el.heatmapKeyboard, { showFingerColors: false, noOverlay: true });
    Keyboard.renderKeyboard(el.introKeyboard, { showFingerColors: true });
    Keyboard.renderHands(el.introHands);

    // Initialize particle & confetti engine
    Effects.init({
      stageCanvas: el.fxCanvas,
      confettiCanvas: el.confettiCanvas,
      popupLayer: el.fxPopups
    });
    Effects.setMode(settings.gameEffects || 'full');

    // Initialize Word Rain mini-game
    appState.rainGame = new Game.WordRainGame({
      arenaEl: el.gameArena,
      fxCanvasEl: el.gameFxCanvas,
      poolKey: appState.rainPool,
      difficulty: appState.rainDiff,
      onKeySound: function (ok, k) {
        var st = Storage.getState().settings;
        Sound.playKey(st.soundMode, st.soundVolume, ok, k);
      },
      onWaveBanner: function (wave, diffLabel) {
        if (!el.gameWaveBanner) return;
        el.gameWaveBanner.textContent = 'WAVE ' + wave + (wave === 1 ? ' · ' + diffLabel.toUpperCase() : '');
        el.gameWaveBanner.hidden = false;
        el.gameWaveBanner.style.animation = 'none';
        void el.gameWaveBanner.offsetWidth;
        el.gameWaveBanner.style.animation = '';
        if (appState.waveBannerTimer) clearTimeout(appState.waveBannerTimer);
        appState.waveBannerTimer = setTimeout(function () {
          el.gameWaveBanner.hidden = true;
        }, 1450);
      },
      onHud: function (hud) {
        el.gameScore.textContent = String(hud.score);
        el.gameWave.textContent = String(hud.wave);
        el.gameCombo.textContent = 'x' + hud.mult;
        el.gameAcc.textContent = hud.acc + '%';
        var totalLives = hud.maxLives || hud.lives || 3;
        el.gameLives.textContent = '♥'.repeat(Math.max(0, hud.lives)) + '♡'.repeat(Math.max(0, totalLives - hud.lives));

        // Live next-key finger guide right below the arena
        if (hud.activeWord && hud.nextChar) {
          var info = Keyboard.getKeyCoachInfo(hud.nextChar);
          if (info) {
            el.gameCueText.textContent = '"' + hud.activeWord + '" → ' + (info.needsShift ? info.shiftLabel + ' + ' : '') + info.fingerName + ' (' + info.display + ')';
            el.gameCueDot.style.background = 'var(--f-' + info.finger + ')';
          }
        } else {
          el.gameCueText.textContent = 'Type any word\'s first letter to lock on';
          el.gameCueDot.style.background = 'var(--accent)';
        }
      },
      onGameOver: function (res) {
        var saved = Storage.recordGameScore(res.score, res.wave, res.charsTyped, res.durationSec);
        el.gameBest.textContent = String(Storage.getState().gameHighScore || 0);
        el.btnPauseGame.hidden = true;
        el.btnResumeGame.hidden = true;
        updateHeaderStats();
        if (saved.isHighScore && res.score > 0) {
          Effects.spawnConfetti(true);
        }
        if (saved.unlocked && saved.unlocked.length) {
          var b = findBadge(saved.unlocked[0]);
          if (b) showToast('Achievement Unlocked: ' + b.name + '!', true);
        }
        el.gameOverlayBadge.textContent = saved.isHighScore && res.score > 0 ? 'NEW HIGH SCORE' : 'SESSION COMPLETE';
        el.gameOverlayTitle.textContent = saved.isHighScore && res.score > 0 ? 'Personal Best!' : 'Good Run!';
        el.gameOverlayDesc.textContent = 'Earned +' + saved.xp.gained + ' XP toward Level ' + saved.xp.after.level + '. Try a slower or faster pace anytime.';
        el.gameOverlayStats.hidden = false;
        el.gameOverlayStats.innerHTML =
          '<div class="gov-stat"><span>Score</span><strong>' + res.score + '</strong></div>' +
          '<div class="gov-stat"><span>Wave</span><strong>' + res.wave + '</strong></div>' +
          '<div class="gov-stat"><span>WPM</span><strong>' + res.wpm + '</strong></div>' +
          '<div class="gov-stat"><span>Accuracy</span><strong>' + res.acc + '%</strong></div>' +
          '<div class="gov-stat"><span>Streak</span><strong>' + res.maxCombo + '</strong></div>';
        el.btnStartGame.textContent = 'Play Again';
        el.gameOverlay.hidden = false;
      }
    });
    el.gameBest.textContent = String(Storage.getState().gameHighScore || 0);

    // Restore saved custom text draft if any
    var draft = Storage.loadCustomDraft();
    if (draft) {
      el.customTitleInput.value = draft.title || '';
      el.customTextInput.value = draft.text || '';
      el.customKeepNewlines.checked = draft.keepNewlines !== false;
      el.customCharCount.textContent = (draft.text || '').length + ' characters';
    }

    bindEvents();
    syncUISelections();
    applySettings();

    // Restore exact mid-progress session if saved, otherwise resume last visited / recommended lesson
    var savedSession = Storage.getActiveSession();
    if (savedSession && savedSession.cfg && savedSession.engineState) {
      if (savedSession.cfg.kind === 'lesson' && savedSession.cfg.lessonId) {
        loadLesson(savedSession.cfg.lessonId, {
          keepSaved: true,
          restoreEngineState: savedSession.engineState
        });
      } else {
        startSession(savedSession.cfg, { restoreEngineState: savedSession.engineState });
      }
    } else {
      var ui = Storage.getUI();
      var resumeLessonId = (ui.lastLessonId && Curriculum.getLessonById(ui.lastLessonId))
        ? ui.lastLessonId
        : Storage.getRecommendedLessonId(Curriculum.LESSONS);
      loadLesson(resumeLessonId);
    }
  }

  document.addEventListener('DOMContentLoaded', init);

  root.Keycraft = root.Keycraft || {};
  root.Keycraft.App = {
    init: init,
    loadLesson: loadLesson,
    switchView: switchView
  };
})(window);
