/* ==========================================================================
   BATCOMPUTER PLANNER — Unified Controller
   Pages: Today | Interactive Week | Diet Plan | Food Scanner | Clock Suite
   - Zero categories/tags clutter
   - Separate Diet Plan page for all meals & water
   - Country / Timezone selector in Clock Suite (updates clocks + alarms live!)
   - iPhone-style 3-wheel alarm picker + edit
   © 2026 Kareem Hesham
   ========================================================================== */

(function () {
  'use strict';

  const {
    WEEK_DAYS,
    TIMEZONES,
    uid,
    getNowPartsInTimezone,
    getTodayKey,
    applyAutoRollover,
    createEmptyWeek,
    sanitizeData,
    loadData,
    saveData
  } = window.PlannerData;

  const Effects = window.PlannerEffects;
  const Vision = window.BatVision;

  let state = loadData();
  let selectedDayKey = getTodayKey(state.settings.timezone);
  let expandedWeekDayKey = selectedDayKey;
  let activeView = 'day'; // 'day' | 'week' | 'diet' | 'calories' | 'clock'
  let activeClockTab = 'timer'; // 'timer' | 'stopwatch'
  let lastJustCompletedId = null;

  // Vision scanner state
  let currentPreparedImage = null;
  let currentBaseMealResult = null;
  let currentPortionMultiplier = 1;

  // Timer & Stopwatch live state
  let timerTotalSec = 300;
  let timerRemainingSec = 300;
  let timerRunning = false;
  let timerEndAtMs = 0;
  let timerInterval = null;

  let swElapsedMs = 0;
  let swRunning = false;
  let swStartMs = 0;
  let swRafId = null;
  let swLaps = [];

  const els = {
    navbar: document.getElementById('navbar'),
    masterGreeting: document.getElementById('masterGreeting'),
    topProgressBar: document.getElementById('topProgressBar'),
    settingsBtn: document.getElementById('settingsBtn'),
    viewClockBtn: document.getElementById('viewClockBtn'),
    navClockTime: document.getElementById('navClockTime'),
    navTimerDot: document.getElementById('navTimerDot'),
    backToTopBtn: document.getElementById('backToTopBtn'),

    viewDayBtn: document.getElementById('viewDayBtn'),
    viewWeekBtn: document.getElementById('viewWeekBtn'),
    viewDietBtn: document.getElementById('viewDietBtn'),
    viewCaloriesBtn: document.getElementById('viewCaloriesBtn'),
    dayView: document.getElementById('dayView'),
    weekView: document.getElementById('weekView'),
    dietView: document.getElementById('dietView'),
    caloriesView: document.getElementById('caloriesView'),
    clockView: document.getElementById('clockView'),

    // Day View
    liveDateText: document.getElementById('liveDateText'),
    heroTitle: document.getElementById('heroTitle'),
    heroPercent: document.getElementById('heroPercent'),
    completedCountVal: document.getElementById('completedCountVal'),
    heroBarFill: document.getElementById('heroBarFill'),
    weekStrip: document.getElementById('weekStrip'),
    scheduledHoursVal: document.getElementById('scheduledHoursVal'),
    dayAddBlockBtn: document.getElementById('dayAddBlockBtn'),
    dayCompleteBanner: document.getElementById('dayCompleteBanner'),
    hourlyTimeline: document.getElementById('hourlyTimeline'),
    quickTaskForm: document.getElementById('quickTaskForm'),
    quickTaskInput: document.getElementById('quickTaskInput'),
    quickTaskList: document.getElementById('quickTaskList'),
    quickTasksCount: document.getElementById('quickTasksCount'),

    // Week View
    weekOverallPct: document.getElementById('weekOverallPct'),
    weekAccordion: document.getElementById('weekAccordion'),

    // Diet Plan View
    dietPercent: document.getElementById('dietPercent'),
    dietDoneCount: document.getElementById('dietDoneCount'),
    dietBarFill: document.getElementById('dietBarFill'),
    dietProteinVal: document.getElementById('dietProteinVal'),
    dietCaloriesVal: document.getElementById('dietCaloriesVal'),
    waterCountBadge: document.getElementById('waterCountBadge'),
    waterCups: document.getElementById('waterCups'),
    addDietMealBtn: document.getElementById('addDietMealBtn'),
    resetDietChecksBtn: document.getElementById('resetDietChecksBtn'),
    dietMealsList: document.getElementById('dietMealsList'),

    // Food Calorie Scanner
    visionModeBadge: document.getElementById('visionModeBadge'),
    visionModeLabel: document.getElementById('visionModeLabel'),
    foodCameraInput: document.getElementById('foodCameraInput'),
    foodUploadInput: document.getElementById('foodUploadInput'),
    openCameraBtn: document.getElementById('openCameraBtn'),
    openUploadBtn: document.getElementById('openUploadBtn'),
    scannerStage: document.getElementById('scannerStage'),
    scannerEmpty: document.getElementById('scannerEmpty'),
    scannerPreviewWrap: document.getElementById('scannerPreviewWrap'),
    scannerPreviewImg: document.getElementById('scannerPreviewImg'),
    scanLaser: document.getElementById('scanLaser'),
    scanStatusOverlay: document.getElementById('scanStatusOverlay'),
    foodHintInput: document.getElementById('foodHintInput'),
    clearPhotoTopBtn: document.getElementById('clearPhotoTopBtn'),
    clearPhotoBtn: document.getElementById('clearPhotoBtn'),
    changePhotoBtn: document.getElementById('changePhotoBtn'),
    analyzeFoodBtn: document.getElementById('analyzeFoodBtn'),
    aiKeyTip: document.getElementById('aiKeyTip'),
    openAiSettingsBtn: document.getElementById('openAiSettingsBtn'),

    visionResultCard: document.getElementById('visionResultCard'),
    resultSourceTag: document.getElementById('resultSourceTag'),
    resultTitle: document.getElementById('resultTitle'),
    portionPills: document.getElementById('portionPills'),
    resCalories: document.getElementById('resCalories'),
    resProtein: document.getElementById('resProtein'),
    resCarbs: document.getElementById('resCarbs'),
    resFat: document.getElementById('resFat'),
    resultItemsList: document.getElementById('resultItemsList'),
    resultNote: document.getElementById('resultNote'),
    quickMatchWrap: document.getElementById('quickMatchWrap'),
    quickMatchChips: document.getElementById('quickMatchChips'),
    addScannedMealToDietBtn: document.getElementById('addScannedMealToDietBtn'),
    scannedHistoryCount: document.getElementById('scannedHistoryCount'),
    scannedHistoryList: document.getElementById('scannedHistoryList'),

    // Clock Suite
    clockHeroDate: document.getElementById('clockHeroDate'),
    clockHeroDigits: document.getElementById('clockHeroDigits'),
    clockHeroPeriod: document.getElementById('clockHeroPeriod'),
    clockTimezoneSelect: document.getElementById('clockTimezoneSelect'),
    clockSubtabs: document.getElementById('clockSubtabs'),
    clockTabTimer: document.getElementById('clockTabTimer'),
    clockTabStopwatch: document.getElementById('clockTabStopwatch'),

    timerRingFill: document.getElementById('timerRingFill'),
    timerDisplay: document.getElementById('timerDisplay'),
    timerLabelDisplay: document.getElementById('timerLabelDisplay'),
    timerPresets: document.getElementById('timerPresets'),
    timerHoursInput: document.getElementById('timerHoursInput'),
    timerMinsInput: document.getElementById('timerMinsInput'),
    timerSecsInput: document.getElementById('timerSecsInput'),
    timerNameInput: document.getElementById('timerNameInput'),
    timerStartPauseBtn: document.getElementById('timerStartPauseBtn'),
    timerResetBtn: document.getElementById('timerResetBtn'),

    stopwatchDisplay: document.getElementById('stopwatchDisplay'),
    swStartPauseBtn: document.getElementById('swStartPauseBtn'),
    swLapBtn: document.getElementById('swLapBtn'),
    swResetBtn: document.getElementById('swResetBtn'),
    swLapsList: document.getElementById('swLapsList'),

    // Timer Finished Modal
    alarmRingModal: document.getElementById('alarmRingModal'),
    alarmRingTag: document.getElementById('alarmRingTag'),
    alarmRingTitle: document.getElementById('alarmRingTitle'),
    alarmRingSub: document.getElementById('alarmRingSub'),
    alarmDismissBtn: document.getElementById('alarmDismissBtn'),

    // Block Modal
    blockModal: document.getElementById('blockModal'),
    blockModalTitle: document.getElementById('blockModalTitle'),
    blockForm: document.getElementById('blockForm'),
    blockIdInput: document.getElementById('blockIdInput'),
    blockSourceDayInput: document.getElementById('blockSourceDayInput'),
    blockDaySelect: document.getElementById('blockDaySelect'),
    blockTitleInput: document.getElementById('blockTitleInput'),
    blockStartInput: document.getElementById('blockStartInput'),
    blockEndInput: document.getElementById('blockEndInput'),
    blockNotesInput: document.getElementById('blockNotesInput'),

    // Diet Meal Modal
    mealModal: document.getElementById('mealModal'),
    mealModalTitle: document.getElementById('mealModalTitle'),
    mealForm: document.getElementById('mealForm'),
    mealIdInput: document.getElementById('mealIdInput'),
    mealTitleInput: document.getElementById('mealTitleInput'),
    mealTimeInput: document.getElementById('mealTimeInput'),
    mealDetailsInput: document.getElementById('mealDetailsInput'),
    mealProteinInput: document.getElementById('mealProteinInput'),
    mealCaloriesInput: document.getElementById('mealCaloriesInput'),

    // Settings Modal
    settingsModal: document.getElementById('settingsModal'),
    identityForm: document.getElementById('identityForm'),
    masterNameInput: document.getElementById('masterNameInput'),
    apiKeyForm: document.getElementById('apiKeyForm'),
    geminiApiKeyInput: document.getElementById('geminiApiKeyInput'),
    installPwaBtn: document.getElementById('installPwaBtn'),
    exportJsonBtn: document.getElementById('exportJsonBtn'),
    importJsonInput: document.getElementById('importJsonInput'),
    clearAllDataBtn: document.getElementById('clearAllDataBtn'),

    toastStack: document.getElementById('toastStack')
  };

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getActiveTz() {
    return (state.settings && state.settings.timezone) || 'auto';
  }

  function getNowParts() {
    return getNowPartsInTimezone(getActiveTz());
  }

  function timeToMinutes(hhmm) {
    const [h, m] = String(hhmm || '00:00').split(':').map(Number);
    return (h || 0) * 60 + (m || 0);
  }

  function addMinutesToTime(hhmm, deltaMins) {
    const total = (timeToMinutes(hhmm) + deltaMins) % (24 * 60);
    const h = Math.floor(total / 60);
    const m = total % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  function getBlockDurationMinutes(start, end) {
    const s = timeToMinutes(start);
    const e = timeToMinutes(end);
    if (e > s) return e - s;
    if (e < s) return 24 * 60 - s + e;
    return 30;
  }

  function formatTime12Ar(hhmm) {
    const [hRaw, mRaw] = String(hhmm || '00:00').split(':').map(Number);
    const period = hRaw >= 12 ? 'م' : 'ص';
    const h12 = hRaw % 12 === 0 ? 12 : hRaw % 12;
    const mm = String(mRaw || 0).padStart(2, '0');
    return `${String(h12).padStart(2, '0')}:${mm} ${period}`;
  }

  function formatTimerSeconds(totalSec) {
    const s = Math.max(0, Math.ceil(totalSec));
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    if (hrs > 0) {
      return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function formatStopwatchMs(ms) {
    const totalCentis = Math.floor(ms / 10);
    const centis = totalCentis % 100;
    const totalSecs = Math.floor(totalCentis / 100);
    const secs = totalSecs % 60;
    const mins = Math.floor(totalSecs / 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(centis).padStart(2, '0')}`;
  }

  function formatHoursCompact(totalMinutes) {
    const rounded = Math.round((totalMinutes / 60) * 10) / 10;
    return `${rounded} س`;
  }

  function getDayInfo(key) {
    return WEEK_DAYS.find((d) => d.key === key) || WEEK_DAYS[0];
  }

  function getDayStats(dayKey) {
    const day = state.days[dayKey];
    const blocks = day.blocks || [];
    const quick = day.quickTasks || [];
    const totalItems = blocks.length + quick.length;
    const doneItems = blocks.filter((b) => b.done).length + quick.filter((t) => t.done).length;
    const pct = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0;
    const totalMinutes = blocks.reduce((acc, b) => acc + getBlockDurationMinutes(b.start, b.end), 0);

    return {
      totalItems,
      doneItems,
      pct,
      totalMinutes,
      isComplete: totalItems > 0 && doneItems === totalItems
    };
  }

  function isCurrentBlockNow(block, dayKey) {
    if (dayKey !== getTodayKey(getActiveTz())) return false;
    const { hour24, minute } = getNowParts();
    const nowMins = hour24 * 60 + minute;
    const startMins = timeToMinutes(block.start);
    const endMins = timeToMinutes(block.end);
    if (endMins > startMins) return nowMins >= startMins && nowMins < endMins;
    return nowMins >= startMins || nowMins < endMins;
  }

  function persist() {
    saveData(state);
  }

  function showToast(message, options = {}) {
    const { variant = 'default', undoFn = null, duration = 3200 } = options;
    const toast = document.createElement('div');
    toast.className = `toast ${variant === 'emerald' ? 'toast-emerald' : ''}`;
    const icon = variant === 'emerald' ? 'bi-check-circle-fill' : 'bi-info-circle';
    toast.innerHTML = `<i class="bi ${icon}"></i><span>${escapeHtml(message)}</span>`;

    if (undoFn) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast-undo-btn';
      btn.textContent = 'تراجع';
      btn.addEventListener('click', () => {
        undoFn();
        toast.remove();
      });
      toast.appendChild(btn);
    }

    els.toastStack.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'all 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, duration);
  }

  /* ------------------------------------------------------------------------
     Timezone Selector & Live Clocks / Background Alarm Monitor
     ------------------------------------------------------------------------ */
  function populateTimezoneSelect() {
    els.clockTimezoneSelect.innerHTML = TIMEZONES
      .map((tz) => `<option value="${tz.value}">${escapeHtml(tz.label)}</option>`)
      .join('');
    els.clockTimezoneSelect.value = getActiveTz();
  }

  function updateLiveClocks() {
    const { hour24, minute, second, dateStrAr } = getNowParts();
    const periodAr = hour24 >= 12 ? 'م' : 'ص';
    const h12 = hour24 % 12 === 0 ? 12 : hour24 % 12;

    const navDisplay = timerRunning
      ? formatTimerSeconds(timerRemainingSec)
      : `${String(h12).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${periodAr}`;

    els.navClockTime.textContent = navDisplay;
    els.navTimerDot.classList.toggle('hidden', !timerRunning);

    els.clockHeroDigits.textContent = `${String(h12).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`;
    els.clockHeroPeriod.textContent = periodAr === 'م' ? 'مساءً' : 'صباحاً';
    els.liveDateText.textContent = dateStrAr;
    els.clockHeroDate.textContent = dateStrAr;

    // Check automatic daily/weekly rollover live if midnight passes while app is open
    if (second === 0 && applyAutoRollover(state)) {
      selectedDayKey = getTodayKey(getActiveTz());
      expandedWeekDayKey = selectedDayKey;
      renderAll(false);
    }
  }

  function triggerTimerFinishedAlert() {
    const label = els.timerNameInput.value.trim() || 'انتهى وقت المؤقت!';
    els.alarmRingTag.textContent = 'المؤقت';
    els.alarmRingTitle.textContent = label;
    els.alarmRingSub.textContent = '00:00';
    openModal(els.alarmRingModal);
    Effects.startAlarmRing();
  }

  function dismissAlarmModal() {
    Effects.stopAlarmRing();
    closeModal(els.alarmRingModal);
  }

  /* ------------------------------------------------------------------------
     Timer & Stopwatch Logic
     ------------------------------------------------------------------------ */
  function renderTimerUI() {
    const circumference = 2 * Math.PI * 96;
    const ratio = timerTotalSec > 0 ? Math.max(0, Math.min(1, timerRemainingSec / timerTotalSec)) : 0;
    els.timerRingFill.style.strokeDashoffset = (circumference * (1 - ratio)).toFixed(2);
    els.timerRingFill.classList.toggle('running', timerRunning);
    els.timerDisplay.textContent = formatTimerSeconds(timerRemainingSec);

    const customName = els.timerNameInput.value.trim();
    els.timerLabelDisplay.textContent = customName || (timerRunning ? 'المؤقت شغال...' : 'مؤقت جاهز');

    els.timerStartPauseBtn.innerHTML = timerRunning
      ? '<i class="bi bi-pause-fill"></i><span>إيقاف مؤقت</span>'
      : '<i class="bi bi-play-fill"></i><span>ابدأ</span>';
  }

  function setTimerFromInputs() {
    const h = Math.max(0, Math.min(23, Number(els.timerHoursInput.value) || 0));
    const m = Math.max(0, Math.min(59, Number(els.timerMinsInput.value) || 0));
    const s = Math.max(0, Math.min(59, Number(els.timerSecsInput.value) || 0));
    const secs = h * 3600 + m * 60 + s;
    timerTotalSec = secs > 0 ? secs : 60;
    timerRemainingSec = timerTotalSec;
    renderTimerUI();
  }

  function toggleTimer() {
    if (timerRunning) {
      timerRunning = false;
      clearInterval(timerInterval);
      timerInterval = null;
      renderTimerUI();
      updateLiveClocks();
      return;
    }

    if (timerRemainingSec <= 0) setTimerFromInputs();
    timerRunning = true;
    timerEndAtMs = Date.now() + timerRemainingSec * 1000;
    renderTimerUI();
    updateLiveClocks();

    timerInterval = setInterval(() => {
      const rem = (timerEndAtMs - Date.now()) / 1000;
      if (rem <= 0) {
        timerRemainingSec = 0;
        timerRunning = false;
        clearInterval(timerInterval);
        timerInterval = null;
        renderTimerUI();
        updateLiveClocks();
        triggerTimerFinishedAlert();
      } else {
        timerRemainingSec = rem;
        renderTimerUI();
      }
    }, 200);
  }

  function resetTimer() {
    timerRunning = false;
    clearInterval(timerInterval);
    timerInterval = null;
    setTimerFromInputs();
    updateLiveClocks();
  }

  function renderStopwatchUI() {
    els.stopwatchDisplay.textContent = formatStopwatchMs(swElapsedMs);
    els.swStartPauseBtn.innerHTML = swRunning
      ? '<i class="bi bi-pause-fill"></i><span>إيقاف</span>'
      : '<i class="bi bi-play-fill"></i><span>ابدأ</span>';
    els.swLapBtn.disabled = !swRunning && swElapsedMs === 0;

    if (swLaps.length === 0) {
      els.swLapsList.innerHTML = '';
      return;
    }
    els.swLapsList.innerHTML = swLaps.map((lapMs, idx) => `
      <li class="lap-row">
        <span>لفة ${swLaps.length - idx}</span>
        <strong class="mono">${formatStopwatchMs(lapMs)}</strong>
      </li>
    `).join('');
  }

  function tickStopwatch() {
    if (!swRunning) return;
    swElapsedMs = Date.now() - swStartMs;
    els.stopwatchDisplay.textContent = formatStopwatchMs(swElapsedMs);
    swRafId = requestAnimationFrame(tickStopwatch);
  }

  function toggleStopwatch() {
    if (swRunning) {
      swRunning = false;
      if (swRafId) cancelAnimationFrame(swRafId);
      swElapsedMs = Date.now() - swStartMs;
      renderStopwatchUI();
    } else {
      swRunning = true;
      swStartMs = Date.now() - swElapsedMs;
      renderStopwatchUI();
      swRafId = requestAnimationFrame(tickStopwatch);
    }
  }

  function switchClockSubtab(tab) {
    activeClockTab = tab;
    els.clockSubtabs.querySelectorAll('.clock-tab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.clockTab === tab);
    });
    els.clockTabTimer.classList.toggle('hidden', tab !== 'timer');
    els.clockTabStopwatch.classList.toggle('hidden', tab !== 'stopwatch');
  }

  /* ------------------------------------------------------------------------
     Rendering: Day, Week, Dedicated Diet Plan & Food Scanner
     ------------------------------------------------------------------------ */
  function renderMasterIdentity() {
    const name = (state.settings && state.settings.masterName) || 'Kareem';
    els.masterGreeting.textContent = `WELCOME MASTER ${name}`;
    document.title = `WELCOME MASTER ${name}`;
    els.masterNameInput.value = name;
    els.geminiApiKeyInput.value = (state.settings && state.settings.geminiApiKey) || '';

    const hasAi = Boolean(state.settings && state.settings.geminiApiKey);
    els.visionModeBadge.classList.toggle('ai-active', hasAi);
    els.visionModeLabel.textContent = hasAi ? 'ذكاء اصطناعي AI مفعل' : 'تحليل بصري محلي';
    els.aiKeyTip.classList.toggle('hidden', hasAi);
  }

  function renderHero(animateTitle = false) {
    const dayInfo = getDayInfo(selectedDayKey);
    const isToday = selectedDayKey === getTodayKey(getActiveTz());
    const stats = getDayStats(selectedDayKey);

    const titleText = isToday ? `جدول النهاردة — ${dayInfo.name}` : `جدول يوم ${dayInfo.name}`;
    if (animateTitle) Effects.scrambleText(els.heroTitle, titleText);
    else els.heroTitle.textContent = titleText;

    els.heroPercent.textContent = `${stats.pct}%`;
    els.heroPercent.classList.toggle('is-complete', stats.isComplete);
    els.completedCountVal.textContent = `${stats.doneItems} من ${stats.totalItems} مكتمل`;
    els.scheduledHoursVal.textContent = formatHoursCompact(stats.totalMinutes);

    els.heroBarFill.style.width = `${stats.pct}%`;
    els.heroBarFill.classList.toggle('is-complete', stats.isComplete);

    els.topProgressBar.style.width = `${stats.pct}%`;
    els.topProgressBar.classList.toggle('is-complete', stats.isComplete);

    els.dayCompleteBanner.classList.toggle('hidden', !stats.isComplete);
  }

  function renderWeekStrip() {
    const todayKey = getTodayKey(getActiveTz());
    els.weekStrip.innerHTML = WEEK_DAYS.map((day) => {
      const stats = getDayStats(day.key);
      const isActive = day.key === selectedDayKey;
      const isToday = day.key === todayKey;
      return `
        <button
          type="button"
          class="day-pill ${isActive ? 'active' : ''} ${stats.isComplete ? 'day-done' : ''}"
          data-day="${day.key}"
          aria-pressed="${isActive}"
        >
          ${isToday ? '<span class="today-dot" title="اليوم"></span>' : ''}
          <span>${day.name}</span>
          ${stats.isComplete ? '<i class="bi bi-check-circle-fill day-done-icon"></i>' : ''}
        </button>
      `;
    }).join('');
  }

  function renderTimeline() {
    const dayBlocks = [...(state.days[selectedDayKey].blocks || [])]
      .sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));

    if (dayBlocks.length === 0) {
      els.hourlyTimeline.innerHTML = `
        <div class="glass-card empty-state">
          <h3>مفيش مواعيد مضافة في اليوم دا</h3>
          <p>تقدر تضيف مواعيدك من هنا أو مباشرة من صفحة الأسبوع.</p>
          <button type="button" class="btn-glow btn-sm" id="emptyAddBtn">
            <i class="bi bi-plus-lg"></i>
            <span>إضافة موعد</span>
          </button>
        </div>
      `;
      const emptyBtn = document.getElementById('emptyAddBtn');
      if (emptyBtn) emptyBtn.addEventListener('click', () => openBlockModal(null, selectedDayKey));
      return;
    }

    els.hourlyTimeline.innerHTML = dayBlocks.map((block) => {
      const isNow = !block.done && isCurrentBlockNow(block, selectedDayKey);
      const justCompleted = block.id === lastJustCompletedId;

      return `
        <article
          class="timeline-item ${block.done ? 'is-completed' : ''} ${isNow ? 'is-now' : ''} ${justCompleted ? 'just-completed' : ''}"
          data-id="${block.id}"
        >
          <span class="timeline-node" aria-hidden="true"></span>
          <div class="glass-card timeline-card">
            <button
              type="button"
              class="check-trigger ${block.done ? 'checked' : ''}"
              data-action="toggle"
              data-id="${block.id}"
              title="${block.done ? 'إلغاء علامة الصح' : 'علّم إنك خلصتها'}"
              aria-label="${block.done ? 'إلغاء الإكمال' : 'تحديد كمكتمل'}"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path class="check-path" d="M5 12.5L10 17.5L19 7.5"></path>
              </svg>
            </button>

            <div class="block-body">
              <div class="block-meta-line">
                <span class="time-text">${formatTime12Ar(block.start)} — ${formatTime12Ar(block.end)}</span>
                ${isNow ? '<span class="now-pill">الآن</span>' : ''}
                ${block.done ? '<span class="done-label">✓ تم</span>' : ''}
              </div>

              <h3 class="block-title">
                <span class="block-title-text">${escapeHtml(block.title)}</span>
              </h3>

              ${block.notes ? `<p class="block-notes">${escapeHtml(block.notes)}</p>` : ''}
            </div>

            <div class="block-actions">
              <button type="button" class="card-action-btn" data-action="edit" data-id="${block.id}" title="تعديل" aria-label="تعديل">
                <i class="bi bi-pencil"></i>
              </button>
              <button type="button" class="card-action-btn delete-btn" data-action="delete" data-id="${block.id}" title="حذف" aria-label="حذف">
                <i class="bi bi-trash3"></i>
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    lastJustCompletedId = null;
  }

  function renderQuickTasks() {
    const tasks = state.days[selectedDayKey].quickTasks || [];
    const done = tasks.filter((t) => t.done).length;
    els.quickTasksCount.textContent = `${done} / ${tasks.length}`;

    if (tasks.length === 0) {
      els.quickTaskList.innerHTML = '<li class="quick-empty">مفيش مهام سريعة مضافة النهاردة.</li>';
      return;
    }

    els.quickTaskList.innerHTML = tasks.map((task) => `
      <li class="quick-task-item ${task.done ? 'done' : ''}" data-qid="${task.id}">
        <button
          type="button"
          class="check-trigger sm ${task.done ? 'checked' : ''}"
          data-qaction="toggle"
          data-qid="${task.id}"
          aria-label="تبديل حالة المهمة"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path class="check-path" d="M5 12.5L10 17.5L19 7.5"></path>
          </svg>
        </button>
        <span class="quick-task-text">${escapeHtml(task.text)}</span>
        <button type="button" class="quick-task-del" data-qaction="delete" data-qid="${task.id}" aria-label="حذف المهمة">
          <i class="bi bi-x-lg"></i>
        </button>
      </li>
    `).join('');
  }

  function renderWeekAccordion() {
    const todayKey = getTodayKey(getActiveTz());
    let totalAll = 0;
    let doneAll = 0;

    els.weekAccordion.innerHTML = WEEK_DAYS.map((day) => {
      const stats = getDayStats(day.key);
      totalAll += stats.totalItems;
      doneAll += stats.doneItems;

      const isExpanded = day.key === expandedWeekDayKey;
      const isToday = day.key === todayKey;
      const sortedBlocks = [...(state.days[day.key].blocks || [])]
        .sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));

      const itemsHtml = sortedBlocks.length
        ? sortedBlocks.map((b) => `
            <li class="week-item-row ${b.done ? 'done' : ''}">
              <button
                type="button"
                class="check-trigger sm ${b.done ? 'checked' : ''}"
                data-waction="toggle"
                data-wday="${day.key}"
                data-wid="${b.id}"
                aria-label="تبديل الإكمال"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path class="check-path" d="M5 12.5L10 17.5L19 7.5"></path>
                </svg>
              </button>
              <div class="week-item-info">
                <div class="week-item-title">${escapeHtml(b.title)}</div>
                <div class="week-item-meta">${formatTime12Ar(b.start)} — ${formatTime12Ar(b.end)}</div>
              </div>
              <div class="block-actions">
                <button type="button" class="card-action-btn" data-waction="edit" data-wday="${day.key}" data-wid="${b.id}" title="تعديل">
                  <i class="bi bi-pencil"></i>
                </button>
                <button type="button" class="card-action-btn delete-btn" data-waction="delete" data-wday="${day.key}" data-wid="${b.id}" title="حذف">
                  <i class="bi bi-trash3"></i>
                </button>
              </div>
            </li>
          `).join('')
        : '<li class="quick-empty">مفيش مواعيد في اليوم دا — اكتب أول موعد فوق وهيتحدث في صفحة اليوم تلقائياً.</li>';

      return `
        <article class="glass-card week-day-panel ${isExpanded ? 'expanded' : ''} ${stats.isComplete ? 'is-done' : ''}" data-panel-day="${day.key}">
          <button type="button" class="week-day-header-btn" data-toggle-week-day="${day.key}" aria-expanded="${isExpanded}">
            <div class="week-day-header-left">
              ${isToday ? '<span class="today-dot"></span>' : ''}
              <div>
                <div class="week-day-name">${day.name} ${isToday ? '<span class="week-day-sub">(النهاردة)</span>' : ''}</div>
                <div class="week-day-sub">${sortedBlocks.length} مواعيد • ${formatHoursCompact(stats.totalMinutes)}</div>
              </div>
            </div>
            <div class="week-day-header-right">
              <span class="week-day-progress-pill">${stats.doneItems}/${stats.totalItems} • ${stats.pct}%</span>
              <i class="bi bi-chevron-down week-chevron"></i>
            </div>
          </button>

          <div class="week-day-body ${isExpanded ? '' : 'hidden'}">
            <form class="week-inline-add" data-inline-add-day="${day.key}" autocomplete="off">
              <input type="time" name="start" class="glass-input mono" value="10:00" required />
              <input type="text" name="title" class="glass-input" placeholder="اكتب الحاجة اللي عليك في يوم ${day.name} واضغط Enter..." maxlength="100" required />
              <button type="submit" class="btn-glow btn-sm">إضافة</button>
            </form>

            <ul class="week-items-list">${itemsHtml}</ul>

            <div class="week-day-footer">
              <button type="button" class="ghost-pill-btn" data-waction="full-add" data-wday="${day.key}">
                <i class="bi bi-plus-lg"></i>
                <span>إضافة بملاحظات ووقت نهاية</span>
              </button>
              <button type="button" class="text-action-btn" data-waction="open-day" data-wday="${day.key}">
                <span>فتح في صفحة اليوم</span>
                <i class="bi bi-arrow-left"></i>
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    const weekPct = totalAll > 0 ? Math.round((doneAll / totalAll) * 100) : 0;
    els.weekOverallPct.textContent = `${weekPct}%`;
  }

  /* ------------------------------------------------------------------------
     Dedicated Diet Plan Rendering (النظام الغذائي)
     ------------------------------------------------------------------------ */
  function renderDietPage() {
    const diet = state.diet || { water: 0, meals: [] };
    const meals = [...(diet.meals || [])].sort((a, b) => {
      if (!a.time && !b.time) return 0;
      if (!a.time) return 1;
      if (!b.time) return -1;
      return timeToMinutes(a.time) - timeToMinutes(b.time);
    });

    const total = meals.length;
    const done = meals.filter((m) => m.done).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    const isComplete = total > 0 && done === total;

    els.dietPercent.textContent = `${pct}%`;
    els.dietPercent.classList.toggle('is-complete', isComplete);
    els.dietDoneCount.textContent = `${done} من ${total} وجبات`;
    els.dietBarFill.style.width = `${pct}%`;
    els.dietBarFill.classList.toggle('is-complete', isComplete);

    const totalProtein = meals.reduce((s, m) => s + (Number(m.protein) || 0), 0);
    const doneProtein = meals.filter((m) => m.done).reduce((s, m) => s + (Number(m.protein) || 0), 0);
    const totalCal = meals.reduce((s, m) => s + (Number(m.calories) || 0), 0);
    const doneCal = meals.filter((m) => m.done).reduce((s, m) => s + (Number(m.calories) || 0), 0);

    els.dietProteinVal.textContent = `${doneProtein} / ${totalProtein} جم`;
    els.dietCaloriesVal.textContent = `${doneCal} / ${totalCal} سعرة`;

    const water = diet.water || 0;
    els.waterCountBadge.textContent = `${water}/8`;
    els.waterCups.innerHTML = Array.from({ length: 8 }, (_, idx) => {
      const filled = idx < water;
      return `
        <button type="button" class="water-cup ${filled ? 'filled' : ''}" data-cup="${idx + 1}" aria-label="كوب ${idx + 1}">
          <i class="bi ${filled ? 'bi-droplet-fill' : 'bi-droplet'}"></i>
        </button>
      `;
    }).join('');

    if (meals.length === 0) {
      els.dietMealsList.innerHTML = `
        <div class="glass-card empty-state">
          <h3>نظامك الغذائي فاضي لسه</h3>
          <p>اكتب وجباتك براحتك هنا (الفطار، الغداء، وجبات الجيم) وتابع البروتين والسعرات بعيد عن مهام اليوم.</p>
          <button type="button" class="btn-glow btn-sm" id="emptyDietAddBtn">
            <i class="bi bi-plus-lg"></i>
            <span>إضافة أول وجبة</span>
          </button>
        </div>
      `;
      const btn = document.getElementById('emptyDietAddBtn');
      if (btn) btn.addEventListener('click', () => openMealModal(null));
      return;
    }

    els.dietMealsList.innerHTML = meals.map((meal) => {
      const macroLine = (meal.protein || meal.calories)
        ? `<div class="meal-inline-macro">${[
            meal.protein ? `${meal.protein} جم بروتين` : '',
            meal.calories ? `${meal.calories} سعرة` : ''
          ].filter(Boolean).join(' • ')}</div>`
        : '';

      return `
        <article class="glass-card diet-meal-card ${meal.done ? 'is-done' : ''}" data-meal-id="${meal.id}">
          <button
            type="button"
            class="check-trigger ${meal.done ? 'checked' : ''}"
            data-maction="toggle"
            data-mid="${meal.id}"
            title="${meal.done ? 'إلغاء علامة الصح' : 'علّم إنك أكلت الوجبة'}"
            aria-label="تبديل حالة الوجبة"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path class="check-path" d="M5 12.5L10 17.5L19 7.5"></path>
            </svg>
          </button>

          <div class="block-body">
            <div class="block-meta-line">
              ${meal.time ? `<span class="time-text">${formatTime12Ar(meal.time)}</span>` : '<span class="time-text">وجبة يومية</span>'}
              ${meal.done ? '<span class="done-label">✓ أكلتها</span>' : ''}
            </div>

            <h3 class="block-title">
              <span class="block-title-text">${escapeHtml(meal.title)}</span>
            </h3>

            ${meal.details ? `<p class="block-notes">${escapeHtml(meal.details)}</p>` : ''}
            ${macroLine}
          </div>

          <div class="block-actions">
            <button type="button" class="card-action-btn" data-maction="edit" data-mid="${meal.id}" title="تعديل الوجبة" aria-label="تعديل الوجبة">
              <i class="bi bi-pencil"></i>
            </button>
            <button type="button" class="card-action-btn delete-btn" data-maction="delete" data-mid="${meal.id}" title="حذف الوجبة" aria-label="حذف الوجبة">
              <i class="bi bi-trash3"></i>
            </button>
          </div>
        </article>
      `;
    }).join('');
  }

  /* ------------------------------------------------------------------------
     Food Vision Scanner Rendering
     ------------------------------------------------------------------------ */
  function renderVisionResult() {
    if (!currentBaseMealResult) {
      els.visionResultCard.classList.add('hidden');
      return;
    }

    const scaled = Vision.scaleMealResult(currentBaseMealResult, currentPortionMultiplier);
    els.visionResultCard.classList.remove('hidden');

    els.resultSourceTag.textContent = scaled.source === 'ai'
      ? '✓ تحليل حقيقي بالذكاء الاصطناعي (Gemini Vision)'
      : 'تقدير بصري محلي مبدئي — يمكنك تعديل الحجم أو الطبق أدناه';

    els.resultTitle.textContent = scaled.title;
    els.resCalories.textContent = scaled.calories;
    els.resProtein.textContent = scaled.protein;
    els.resCarbs.textContent = scaled.carbs;
    els.resFat.textContent = scaled.fat;
    els.resultNote.textContent = scaled.note || '';

    els.resultItemsList.innerHTML = (scaled.items || []).map((it) => `
      <li class="result-item-row">
        <div>
          <strong>${escapeHtml(it.name)}</strong>
          ${it.portion ? `<span class="result-item-sub">(${escapeHtml(it.portion)})</span>` : ''}
        </div>
        <span class="mono">${it.calories} سعرة • ${it.protein} جم</span>
      </li>
    `).join('');

    els.portionPills.querySelectorAll('.portion-btn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.mult) === currentPortionMultiplier);
    });

    const isLocal = scaled.source !== 'ai';
    els.quickMatchWrap.classList.toggle('hidden', !isLocal);
    if (isLocal) {
      els.quickMatchChips.innerHTML = Vision.MEAL_CATALOG.map((m) => `
        <button
          type="button"
          class="quick-match-chip ${currentBaseMealResult.catalogId === m.id ? 'active' : ''}"
          data-catalog-id="${m.id}"
        >
          ${escapeHtml(m.title)}
        </button>
      `).join('');
    }
  }

  function renderScannedHistory() {
    const list = state.scannedMeals || [];
    els.scannedHistoryCount.textContent = `${list.length} وجبة`;

    if (list.length === 0) {
      els.scannedHistoryList.innerHTML = '<li class="quick-empty">لسه محلّلتش أي صورة وجبة — صوّر أول طبق فوق.</li>';
      return;
    }

    els.scannedHistoryList.innerHTML = list.map((meal) => `
      <li class="scanned-history-row">
        <div class="scanned-history-info">
          <strong>${escapeHtml(meal.title)}</strong>
          <small>${meal.calories} سعرة • ${meal.protein} جم بروتين • ${meal.carbs} جم كارب • ${meal.fat} جم دهون</small>
        </div>
        <div class="nav-actions">
          <button type="button" class="ghost-pill-btn" data-scan-add="${meal.id}" title="إضافة للنظام الغذائي">
            <i class="bi bi-plus-lg"></i>
            <span>للنظام</span>
          </button>
          <button type="button" class="card-action-btn delete-btn" data-scan-del="${meal.id}" aria-label="حذف">
            <i class="bi bi-trash3"></i>
          </button>
        </div>
      </li>
    `).join('');
  }

  function renderAll(animateTitle = false) {
    renderMasterIdentity();
    renderHero(animateTitle);
    renderWeekStrip();
    renderTimeline();
    renderQuickTasks();
    renderWeekAccordion();
    renderDietPage();
    renderScannedHistory();
    renderTimerUI();
    renderStopwatchUI();
  }

  /* ------------------------------------------------------------------------
     Core Interactions (Silent, Zero Bubbles, Zero Categories!)
     ------------------------------------------------------------------------ */
  function toggleBlockDone(dayKey, blockId) {
    const block = state.days[dayKey].blocks.find((b) => b.id === blockId);
    if (!block) return;

    const wasComplete = getDayStats(dayKey).isComplete;
    block.done = !block.done;
    persist();

    const nowStats = getDayStats(dayKey);
    if (block.done) {
      lastJustCompletedId = block.id;
      if (!wasComplete && nowStats.isComplete) {
        showToast('مهمة اليوم اكتملت 100%', { variant: 'emerald', duration: 3600 });
      }
    }

    renderAll(false);
  }

  function deleteBlock(dayKey, blockId) {
    const blocks = state.days[dayKey].blocks;
    const idx = blocks.findIndex((b) => b.id === blockId);
    if (idx === -1) return;

    const [removed] = blocks.splice(idx, 1);
    persist();
    renderAll(false);

    showToast('تم حذف الموعد', {
      undoFn: () => {
        state.days[dayKey].blocks.splice(idx, 0, removed);
        persist();
        renderAll(false);
      },
      duration: 4000
    });
  }

  function toggleQuickTask(qid) {
    const task = state.days[selectedDayKey].quickTasks.find((t) => t.id === qid);
    if (!task) return;

    const wasComplete = getDayStats(selectedDayKey).isComplete;
    task.done = !task.done;
    persist();

    const nowStats = getDayStats(selectedDayKey);
    if (task.done && !wasComplete && nowStats.isComplete) {
      showToast('خلصت كل حاجة عليك النهاردة 100%', { variant: 'emerald' });
    }

    renderAll(false);
  }

  function deleteQuickTask(qid) {
    const tasks = state.days[selectedDayKey].quickTasks;
    const idx = tasks.findIndex((t) => t.id === qid);
    if (idx === -1) return;
    tasks.splice(idx, 1);
    persist();
    renderAll(false);
  }

  /* Diet Meal Actions */
  function toggleDietMeal(mealId) {
    const meal = state.diet.meals.find((m) => m.id === mealId);
    if (!meal) return;
    meal.done = !meal.done;
    persist();
    renderDietPage();
  }

  function deleteDietMeal(mealId) {
    const idx = state.diet.meals.findIndex((m) => m.id === mealId);
    if (idx === -1) return;
    const [removed] = state.diet.meals.splice(idx, 1);
    persist();
    renderDietPage();

    showToast('تم حذف الوجبة من النظام الغذائي', {
      undoFn: () => {
        state.diet.meals.splice(idx, 0, removed);
        persist();
        renderDietPage();
      },
      duration: 4000
    });
  }

  function openMealModal(editId = null) {
    els.mealForm.reset();
    if (editId) {
      const meal = state.diet.meals.find((m) => m.id === editId);
      if (!meal) return;
      els.mealModalTitle.textContent = 'تعديل الوجبة';
      els.mealIdInput.value = meal.id;
      els.mealTitleInput.value = meal.title;
      els.mealTimeInput.value = meal.time || '';
      els.mealDetailsInput.value = meal.details || '';
      els.mealProteinInput.value = meal.protein ?? '';
      els.mealCaloriesInput.value = meal.calories ?? '';
    } else {
      els.mealModalTitle.textContent = 'إضافة وجبة في النظام الغذائي';
      els.mealIdInput.value = '';
    }
    openModal(els.mealModal);
    setTimeout(() => els.mealTitleInput.focus(), 50);
  }

  function handleMealFormSubmit(e) {
    e.preventDefault();
    const id = els.mealIdInput.value.trim();
    const title = els.mealTitleInput.value.trim();
    const time = els.mealTimeInput.value || '';
    const details = els.mealDetailsInput.value.trim();
    const protein = els.mealProteinInput.value !== '' ? Math.max(0, Number(els.mealProteinInput.value)) : null;
    const calories = els.mealCaloriesInput.value !== '' ? Math.max(0, Number(els.mealCaloriesInput.value)) : null;

    if (!title) return;

    if (id) {
      const idx = state.diet.meals.findIndex((m) => m.id === id);
      if (idx !== -1) {
        state.diet.meals[idx] = { ...state.diet.meals[idx], title, time, details, protein, calories };
        showToast('تم تحديث الوجبة ✓', { variant: 'emerald' });
      }
    } else {
      state.diet.meals.push({
        id: uid('meal'),
        time,
        title,
        details,
        protein,
        calories,
        done: false
      });
      showToast('تمت إضافة الوجبة للنظام الغذائي ✓', { variant: 'emerald' });
    }

    persist();
    closeModal(els.mealModal);
    renderDietPage();
  }

  function addScannedMealToDiet(mealData) {
    const { hour24, minute } = getNowParts();
    const nowTime = `${String(hour24).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
    const details = Array.isArray(mealData.items) && mealData.items.length
      ? mealData.items.map((i) => `${i.name}${i.portion ? ` (${i.portion})` : ''}`).join(' + ')
      : mealData.note || '';

    state.diet.meals.push({
      id: uid('meal'),
      time: nowTime,
      title: mealData.title,
      details,
      protein: mealData.protein || null,
      calories: mealData.calories || null,
      done: true
    });

    persist();
    renderDietPage();
    showToast('تمت إضافة الوجبة إلى صفحة النظام الغذائي ✓', { variant: 'emerald' });
  }

  /* ------------------------------------------------------------------------
     Food Vision Scanner Handlers
     ------------------------------------------------------------------------ */
  async function handleFoodImageSelected(file) {
    if (!file) return;
    try {
      const prepared = await Vision.prepareImage(file);
      currentPreparedImage = prepared;
      currentPortionMultiplier = 1;
      currentBaseMealResult = null;
      els.visionResultCard.classList.add('hidden');

      els.scannerPreviewImg.src = prepared.dataUrl;
      els.scannerEmpty.classList.add('hidden');
      els.scannerPreviewWrap.classList.remove('hidden');
      els.scannerStage.classList.add('has-image');
      els.clearPhotoBtn?.classList.remove('hidden');
      els.changePhotoBtn?.classList.remove('hidden');
      els.analyzeFoodBtn.disabled = false;

      runFoodScan();
    } catch (err) {
      showToast(err.message || 'تعذر فتح الصورة');
    }
  }

  function clearFoodPhoto() {
    currentPreparedImage = null;
    currentBaseMealResult = null;
    currentPortionMultiplier = 1;

    els.scannerPreviewImg.removeAttribute('src');
    els.scannerPreviewWrap.classList.add('hidden');
    els.scannerStage.classList.remove('has-image');
    els.scannerEmpty.classList.remove('hidden');
    els.clearPhotoBtn?.classList.add('hidden');
    els.changePhotoBtn?.classList.add('hidden');
    els.visionResultCard.classList.add('hidden');
    els.scanLaser.classList.add('hidden');
    els.scanStatusOverlay.classList.add('hidden');
    els.foodHintInput.value = '';
    els.foodCameraInput.value = '';
    els.foodUploadInput.value = '';
    els.analyzeFoodBtn.disabled = true;
  }

  async function runFoodScan() {
    if (!currentPreparedImage) return;

    els.scanLaser.classList.remove('hidden');
    els.scanStatusOverlay.classList.remove('hidden');
    els.analyzeFoodBtn.disabled = true;

    const apiKey = (state.settings && state.settings.geminiApiKey) || '';
    const hint = els.foodHintInput.value.trim();

    try {
      let result;
      if (apiKey) {
        result = await Vision.analyzeWithGemini(
          currentPreparedImage.base64,
          currentPreparedImage.mimeType,
          apiKey,
          hint
        );
      } else {
        await new Promise((r) => setTimeout(r, 900));
        result = Vision.analyzeLocally(currentPreparedImage.colorStats, hint);
      }

      currentBaseMealResult = result;
      currentPortionMultiplier = 1;
      renderVisionResult();

      state.scannedMeals.unshift({
        id: uid('scan'),
        ...result,
        createdAt: new Date().toISOString()
      });
      state.scannedMeals = state.scannedMeals.slice(0, 10);
      persist();
      renderScannedHistory();

      showToast(`تم حساب الوجبة: ${result.calories} سعرة • ${result.protein} جم بروتين`, { variant: 'emerald' });
    } catch (err) {
      showToast(`تعذر اتصال AI (${err.message}) — تم التبديل للتحليل المحلي`);
      currentBaseMealResult = Vision.analyzeLocally(currentPreparedImage.colorStats, hint);
      currentPortionMultiplier = 1;
      renderVisionResult();
    } finally {
      els.scanLaser.classList.add('hidden');
      els.scanStatusOverlay.classList.add('hidden');
      els.analyzeFoodBtn.disabled = false;
    }
  }

  /* ------------------------------------------------------------------------
     Modals & Navigation
     ------------------------------------------------------------------------ */
  function openModal(modalEl) {
    modalEl.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(modalEl) {
    modalEl.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function openBlockModal(editId = null, targetDayKey = selectedDayKey) {
    els.blockDaySelect.innerHTML = WEEK_DAYS.map((d) => `<option value="${d.key}">${d.name}</option>`).join('');
    els.blockForm.reset();

    if (editId) {
      const block = state.days[targetDayKey].blocks.find((b) => b.id === editId);
      if (!block) return;
      els.blockModalTitle.textContent = 'تعديل الموعد';
      els.blockIdInput.value = block.id;
      els.blockSourceDayInput.value = targetDayKey;
      els.blockDaySelect.value = targetDayKey;
      els.blockTitleInput.value = block.title;
      els.blockStartInput.value = block.start;
      els.blockEndInput.value = block.end;
      els.blockNotesInput.value = block.notes || '';
    } else {
      els.blockModalTitle.textContent = 'إضافة موعد';
      els.blockIdInput.value = '';
      els.blockSourceDayInput.value = targetDayKey;
      els.blockDaySelect.value = targetDayKey;
      const { hour24 } = getNowParts();
      const nextH = (hour24 + 1) % 24;
      const endH = (nextH + 1) % 24;
      els.blockStartInput.value = `${String(nextH).padStart(2, '0')}:00`;
      els.blockEndInput.value = `${String(endH).padStart(2, '0')}:00`;
    }

    openModal(els.blockModal);
    setTimeout(() => els.blockTitleInput.focus(), 50);
  }

  function handleBlockFormSubmit(e) {
    e.preventDefault();
    const id = els.blockIdInput.value.trim();
    const sourceDay = els.blockSourceDayInput.value || selectedDayKey;
    const targetDay = els.blockDaySelect.value;
    const title = els.blockTitleInput.value.trim();
    const start = els.blockStartInput.value;
    const end = els.blockEndInput.value;
    const notes = els.blockNotesInput.value.trim();

    if (!title || !start || !end) return;

    if (id) {
      const oldBlocks = state.days[sourceDay].blocks;
      const idx = oldBlocks.findIndex((b) => b.id === id);
      if (idx !== -1) {
        const updated = { ...oldBlocks[idx], title, start, end, notes };
        if (targetDay === sourceDay) {
          oldBlocks[idx] = updated;
        } else {
          oldBlocks.splice(idx, 1);
          state.days[targetDay].blocks.push(updated);
        }
        showToast('تم التعديل وتحديث صفحة اليوم ✓', { variant: 'emerald' });
      }
    } else {
      state.days[targetDay].blocks.push({
        id: uid('blk'),
        title,
        start,
        end,
        notes,
        done: false
      });
      if (activeView === 'day') selectedDayKey = targetDay;
      expandedWeekDayKey = targetDay;
      showToast('تمت الإضافة وتحديث الجدول ✓', { variant: 'emerald' });
    }

    persist();
    closeModal(els.blockModal);
    renderAll(false);
  }

  function switchView(view) {
    activeView = view;
    els.viewDayBtn.classList.toggle('active', view === 'day');
    els.viewWeekBtn.classList.toggle('active', view === 'week');
    els.viewDietBtn.classList.toggle('active', view === 'diet');
    els.viewCaloriesBtn.classList.toggle('active', view === 'calories');
    els.viewClockBtn.classList.toggle('active', view === 'clock');

    els.dayView.classList.toggle('hidden', view !== 'day');
    els.weekView.classList.toggle('hidden', view !== 'week');
    els.dietView.classList.toggle('hidden', view !== 'diet');
    els.caloriesView.classList.toggle('hidden', view !== 'calories');
    els.clockView.classList.toggle('hidden', view !== 'clock');

    if (view === 'week') renderWeekAccordion();
    if (view === 'day') renderAll(false);
    if (view === 'diet') renderDietPage();
    if (view === 'calories') renderScannedHistory();
    if (view === 'clock') {
      renderTimerUI();
      renderStopwatchUI();
    }
  }

  /* ------------------------------------------------------------------------
     Event Bindings
     ------------------------------------------------------------------------ */
  function bindEvents() {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      els.navbar.classList.toggle('scrolled', y > 20);
      els.backToTopBtn.classList.toggle('visible', y > 260);
    }, { passive: true });

    els.backToTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    // Main Navigation
    els.viewDayBtn.addEventListener('click', () => switchView('day'));
    els.viewWeekBtn.addEventListener('click', () => switchView('week'));
    els.viewDietBtn.addEventListener('click', () => switchView('diet'));
    els.viewCaloriesBtn.addEventListener('click', () => switchView('calories'));
    els.viewClockBtn.addEventListener('click', () => switchView('clock'));

    // Timezone Switcher (Travel Freedom!)
    els.clockTimezoneSelect.addEventListener('change', () => {
      state.settings.timezone = els.clockTimezoneSelect.value || 'auto';
      persist();
      selectedDayKey = getTodayKey(getActiveTz());
      expandedWeekDayKey = selectedDayKey;
      updateLiveClocks();
      renderAll(false);
      const selectedLabel = els.clockTimezoneSelect.options[els.clockTimezoneSelect.selectedIndex]?.text || '';
      showToast(`تم تغيير التوقيت إلى: ${selectedLabel}`, { variant: 'emerald' });
    });

    // Clock Suite Sub-Tabs
    els.clockSubtabs.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-clock-tab]');
      if (!btn) return;
      switchClockSubtab(btn.dataset.clockTab);
    });

    // Timer & Stopwatch
    els.timerPresets.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-sec]');
      if (!btn) return;
      const total = Number(btn.dataset.sec) || 300;
      els.timerHoursInput.value = Math.floor(total / 3600);
      els.timerMinsInput.value = Math.floor((total % 3600) / 60);
      els.timerSecsInput.value = total % 60;
      resetTimer();
    });

    [els.timerHoursInput, els.timerMinsInput, els.timerSecsInput, els.timerNameInput].forEach((inp) => {
      inp.addEventListener('change', () => {
        if (!timerRunning) setTimerFromInputs();
        else renderTimerUI();
      });
    });

    els.timerStartPauseBtn.addEventListener('click', toggleTimer);
    els.timerResetBtn.addEventListener('click', resetTimer);

    els.swStartPauseBtn.addEventListener('click', toggleStopwatch);
    els.swLapBtn.addEventListener('click', () => {
      if (swElapsedMs <= 0) return;
      swLaps.unshift(swElapsedMs);
      renderStopwatchUI();
    });
    els.swResetBtn.addEventListener('click', () => {
      swRunning = false;
      if (swRafId) cancelAnimationFrame(swRafId);
      swElapsedMs = 0;
      swLaps = [];
      renderStopwatchUI();
    });

    els.alarmDismissBtn.addEventListener('click', dismissAlarmModal);

    // Day Page
    els.weekStrip.addEventListener('click', (e) => {
      const btn = e.target.closest('.day-pill');
      if (!btn) return;
      selectedDayKey = btn.dataset.day;
      expandedWeekDayKey = selectedDayKey;
      renderAll(true);
    });

    els.dayAddBlockBtn.addEventListener('click', () => openBlockModal(null, selectedDayKey));

    els.hourlyTimeline.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const { action, id } = btn.dataset;
      if (action === 'toggle') toggleBlockDone(selectedDayKey, id);
      else if (action === 'edit') openBlockModal(id, selectedDayKey);
      else if (action === 'delete') deleteBlock(selectedDayKey, id);
    });

    els.quickTaskForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = els.quickTaskInput.value.trim();
      if (!text) return;
      state.days[selectedDayKey].quickTasks.push({ id: uid('qt'), text, done: false });
      els.quickTaskInput.value = '';
      persist();
      renderAll(false);
    });

    els.quickTaskList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-qaction]');
      if (!btn) return;
      const { qaction, qid } = btn.dataset;
      if (qaction === 'toggle') toggleQuickTask(qid);
      else if (qaction === 'delete') deleteQuickTask(qid);
    });

    // Dedicated Diet Page Events
    els.addDietMealBtn.addEventListener('click', () => openMealModal(null));
    els.mealForm.addEventListener('submit', handleMealFormSubmit);

    els.resetDietChecksBtn.addEventListener('click', () => {
      state.diet.meals.forEach((m) => (m.done = false));
      state.diet.water = 0;
      persist();
      renderDietPage();
      showToast('تم تصفير وجبات ومياه اليوم ✓');
    });

    els.dietMealsList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-maction]');
      if (!btn) return;
      const { maction, mid } = btn.dataset;
      if (maction === 'toggle') toggleDietMeal(mid);
      else if (maction === 'edit') openMealModal(mid);
      else if (maction === 'delete') deleteDietMeal(mid);
    });

    els.waterCups.addEventListener('click', (e) => {
      const cup = e.target.closest('.water-cup');
      if (!cup) return;
      const num = Number(cup.dataset.cup);
      const current = state.diet.water || 0;
      state.diet.water = num === current ? num - 1 : num;
      persist();
      renderDietPage();
    });

    // Interactive Week Accordion
    els.weekAccordion.addEventListener('click', (e) => {
      const toggleHeader = e.target.closest('[data-toggle-week-day]');
      if (toggleHeader) {
        const key = toggleHeader.dataset.toggleWeekDay;
        expandedWeekDayKey = expandedWeekDayKey === key ? null : key;
        renderWeekAccordion();
        return;
      }

      const act = e.target.closest('[data-waction]');
      if (!act) return;
      const { waction, wday, wid } = act.dataset;

      if (waction === 'toggle') toggleBlockDone(wday, wid);
      else if (waction === 'edit') openBlockModal(wid, wday);
      else if (waction === 'delete') deleteBlock(wday, wid);
      else if (waction === 'full-add') openBlockModal(null, wday);
      else if (waction === 'open-day') {
        selectedDayKey = wday;
        switchView('day');
        renderAll(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    els.weekAccordion.addEventListener('submit', (e) => {
      const form = e.target.closest('[data-inline-add-day]');
      if (!form) return;
      e.preventDefault();

      const dayKey = form.dataset.inlineAddDay;
      const start = form.elements.start.value || '10:00';
      const end = addMinutesToTime(start, 60);
      const title = form.elements.title.value.trim();
      if (!title) return;

      state.days[dayKey].blocks.push({
        id: uid('blk'),
        start,
        end,
        title,
        notes: '',
        done: false
      });

      persist();
      renderAll(false);
      showToast(`تمت الإضافة ليوم ${getDayInfo(dayKey).name} وتحديث صفحة اليوم تلقائياً ✓`, { variant: 'emerald' });
    });

    // Food Calorie Scanner
    if (!els.clearPhotoTopBtn && els.scannerPreviewWrap) {
      const topClear = document.createElement('button');
      topClear.type = 'button';
      topClear.className = 'scanner-remove-btn';
      topClear.id = 'clearPhotoTopBtn';
      topClear.title = 'إزالة الصورة';
      topClear.setAttribute('aria-label', 'إزالة الصورة');
      topClear.innerHTML = '<i class="bi bi-x-lg"></i>';
      els.scannerPreviewWrap.appendChild(topClear);
      els.clearPhotoTopBtn = topClear;
    }
    if (!els.clearPhotoBtn && els.changePhotoBtn && els.changePhotoBtn.parentNode) {
      const clearBtn = document.createElement('button');
      clearBtn.type = 'button';
      clearBtn.className = 'ghost-pill-btn hidden';
      clearBtn.id = 'clearPhotoBtn';
      clearBtn.innerHTML = '<i class="bi bi-trash3"></i><span>مسح الصورة</span>';
      els.changePhotoBtn.parentNode.insertBefore(clearBtn, els.changePhotoBtn);
      els.clearPhotoBtn = clearBtn;
    }

    els.openCameraBtn?.addEventListener('click', () => els.foodCameraInput?.click());
    els.openUploadBtn?.addEventListener('click', () => els.foodUploadInput?.click());
    els.changePhotoBtn?.addEventListener('click', () => els.foodUploadInput?.click());
    els.clearPhotoBtn?.addEventListener('click', clearFoodPhoto);
    els.clearPhotoTopBtn?.addEventListener('click', clearFoodPhoto);

    els.foodCameraInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) handleFoodImageSelected(e.target.files[0]);
      e.target.value = '';
    });

    els.foodUploadInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) handleFoodImageSelected(e.target.files[0]);
      e.target.value = '';
    });

    els.analyzeFoodBtn.addEventListener('click', runFoodScan);
    els.openAiSettingsBtn.addEventListener('click', () => {
      openModal(els.settingsModal);
      setTimeout(() => els.geminiApiKeyInput.focus(), 60);
    });

    els.portionPills.addEventListener('click', (e) => {
      const btn = e.target.closest('.portion-btn');
      if (!btn) return;
      currentPortionMultiplier = Number(btn.dataset.mult) || 1;
      renderVisionResult();
    });

    els.quickMatchChips.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-catalog-id]');
      if (!chip) return;
      const found = Vision.MEAL_CATALOG.find((m) => m.id === chip.dataset.catalogId);
      if (!found) return;
      currentBaseMealResult = Vision.cloneCatalogMeal(found);
      renderVisionResult();
    });

    els.addScannedMealToDietBtn.addEventListener('click', () => {
      if (!currentBaseMealResult) return;
      const scaled = Vision.scaleMealResult(currentBaseMealResult, currentPortionMultiplier);
      addScannedMealToDiet(scaled);
    });

    els.scannedHistoryList.addEventListener('click', (e) => {
      const addBtn = e.target.closest('[data-scan-add]');
      if (addBtn) {
        const found = state.scannedMeals.find((m) => m.id === addBtn.dataset.scanAdd);
        if (found) addScannedMealToDiet(found);
        return;
      }
      const delBtn = e.target.closest('[data-scan-del]');
      if (delBtn) {
        state.scannedMeals = state.scannedMeals.filter((m) => m.id !== delBtn.dataset.scanDel);
        persist();
        renderScannedHistory();
      }
    });

    // Settings
    els.settingsBtn.addEventListener('click', () => openModal(els.settingsModal));
    els.blockForm.addEventListener('submit', handleBlockFormSubmit);

    els.identityForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = els.masterNameInput.value.trim();
      if (!val) return;
      state.settings.masterName = val;
      persist();
      renderMasterIdentity();
      els.masterNameInput.blur();
      closeModal(els.settingsModal);
      switchView('day');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast(`WELCOME MASTER ${val}`, { variant: 'emerald' });
    });

    els.apiKeyForm.addEventListener('submit', (e) => {
      e.preventDefault();
      state.settings.geminiApiKey = els.geminiApiKeyInput.value.trim();
      persist();
      renderMasterIdentity();
      showToast(
        state.settings.geminiApiKey
          ? 'تم تفعيل تحليل صور الأكل بـ Gemini AI ✓'
          : 'تم إزالة المفتاح والعودة للتحليل المحلي',
        { variant: 'emerald' }
      );
    });

    els.exportJsonBtn.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `batcomputer-planner-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('تم تحميل النسخة الاحتياطية ✓', { variant: 'emerald' });
    });

    els.importJsonInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          state = sanitizeData(JSON.parse(String(reader.result)));
          applyAutoRollover(state);
          persist();
          populateTimezoneSelect();
          closeModal(els.settingsModal);
          renderAll(true);
          updateLiveClocks();
          showToast('تم استرجاع النسخة الاحتياطية ✓', { variant: 'emerald' });
        } catch (_) {
          showToast('الملف غير صالح!');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    els.clearAllDataBtn.addEventListener('click', () => {
      const keepSettings = { ...state.settings };
      state = createEmptyWeek();
      state.settings = keepSettings;
      persist();
      closeModal(els.settingsModal);
      renderAll(true);
      showToast('تم مسح الكل — ابدأ من الصفر الآن');
    });

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const modal = document.getElementById(btn.dataset.closeModal);
        if (modal) closeModal(modal);
      });
    });

    [els.blockModal, els.mealModal, els.settingsModal].forEach((modal) => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal(modal);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!els.alarmRingModal.classList.contains('hidden')) {
          dismissAlarmModal();
          return;
        }
        [els.blockModal, els.mealModal, els.settingsModal].forEach((m) => {
          if (!m.classList.contains('hidden')) closeModal(m);
        });
        return;
      }
      const tag = document.activeElement && document.activeElement.tagName;
      if (!['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) && (e.key === 'n' || e.key === 'N' || e.key === 'ى')) {
        e.preventDefault();
        if (activeView === 'diet') openMealModal(null);
        else openBlockModal(null, selectedDayKey);
      }
    });
  }

  /* ------------------------------------------------------------------------
     PWA Registration & Native Install Prompt
     ------------------------------------------------------------------------ */
  let deferredInstallPrompt = null;

  function initPWA() {
    if ('serviceWorker' in navigator && /^https?:$/i.test(window.location.protocol)) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      showToast('تم تثبيت التطبيق على جهازك بنجاح ✓', { variant: 'emerald' });
    });

    if (els.installPwaBtn) {
      els.installPwaBtn.addEventListener('click', async () => {
        if (deferredInstallPrompt) {
          deferredInstallPrompt.prompt();
          try {
            await deferredInstallPrompt.userChoice;
          } catch (_) {}
          deferredInstallPrompt = null;
          closeModal(els.settingsModal);
          return;
        }

        const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
        closeModal(els.settingsModal);
        if (isIos) {
          showToast('للآيفون: اضغط زر المشاركة (⬆) في Safari ثم اختر «إضافة إلى الشاشة الرئيسية»', { duration: 5500 });
        } else {
          showToast('لتثبيت التطبيق: اضغط أيقونة التثبيت في شريط العنوان أو قائمة المتصفح (التطبيق يعمل على HTTPS / GitHub Pages)', { duration: 5000 });
        }
      });
    }
  }

  function init() {
    Effects.initAllEffects();
    populateTimezoneSelect();
    bindEvents();
    initPWA();
    renderAll(true);
    updateLiveClocks();
    setInterval(updateLiveClocks, 1000);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
