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
  const Cloud = window.PlannerCloud;
  const I18n = window.PlannerI18n;
  const Study = window.PlannerStudy;

  const HERO_EMBLEMS = {
    batman: '<svg viewBox="0 0 726 252.17" fill="currentColor" aria-hidden="true"><path d="M483.92 0S481.38 24.71 466 40.11c-11.74 11.74-24.09 12.66-40.26 15.07-9.42 1.41-29.7 3.77-34.81-.79-2.37-2.11-3-21-3.22-27.62-.21-6.92-1.36-16.52-2.82-18-.75 3.06-2.49 11.53-3.09 13.61S378.49 34.3 378 36a85.13 85.13 0 0 0-30.09 0c-.46-1.67-3.17-11.48-3.77-13.56s-2.34-10.55-3.09-13.61c-1.45 1.45-2.61 11.05-2.82 18-.21 6.67-.84 25.51-3.22 27.62-5.11 4.56-25.38 2.2-34.8.79-16.16-2.47-28.51-3.39-40.21-15.13C244.57 24.71 242 0 242 0H0s69.52 22.74 97.52 68.59c16.56 27.11 14.14 58.49 9.92 74.73C170 140 221.46 140 273 158.57c69.23 24.93 83.2 76.19 90 93.6 6.77-17.41 20.75-68.67 90-93.6 51.54-18.56 103-18.59 165.56-15.25-4.21-16.24-6.63-47.62 9.93-74.73C656.43 22.74 726 0 726 0z"/></svg>',
    light: '<svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true"><circle cx="32" cy="32" r="12"/><path d="M32 6a2.6 2.6 0 0 1 2.6 2.6v6.8a2.6 2.6 0 0 1-5.2 0V8.6A2.6 2.6 0 0 1 32 6zm0 40a2.6 2.6 0 0 1 2.6 2.6v6.8a2.6 2.6 0 0 1-5.2 0v-6.8A2.6 2.6 0 0 1 32 46zM6 32a2.6 2.6 0 0 1 2.6-2.6h6.8a2.6 2.6 0 0 1 0 5.2H8.6A2.6 2.6 0 0 1 6 32zm40 0a2.6 2.6 0 0 1 2.6-2.6h6.8a2.6 2.6 0 0 1 0 5.2h-6.8A2.6 2.6 0 0 1 46 32zM13.6 13.6a2.6 2.6 0 0 1 3.7 0l4.8 4.8a2.6 2.6 0 1 1-3.7 3.7l-4.8-4.8a2.6 2.6 0 0 1 0-3.7zm28.3 28.3a2.6 2.6 0 0 1 3.7 0l4.8 4.8a2.6 2.6 0 1 1-3.7 3.7l-4.8-4.8a2.6 2.6 0 0 1 0-3.7zm8.5-28.3a2.6 2.6 0 0 1 0 3.7l-4.8 4.8a2.6 2.6 0 1 1-3.7-3.7l4.8-4.8a2.6 2.6 0 0 1 3.7 0zM22.1 41.9a2.6 2.6 0 0 1 0 3.7l-4.8 4.8a2.6 2.6 0 1 1-3.7-3.7l4.8-4.8a2.6 2.6 0 0 1 3.7 0z"/></svg>',
    spiderman: '<svg viewBox="0 0 200 290" fill="currentColor" aria-hidden="true"><path d="M94 52C90 58 89 65 89 72C86 76 85 83 89 89C83 98 81 114 84 134C87 156 93 176 96 189L100 185L104 189C107 176 113 156 116 134C119 114 117 98 111 89C115 83 114 76 111 72C111 65 110 58 106 52C105 58 103 62 100 62C97 62 95 58 94 52Z"/><path d="M90 73L66 56L72 6L55 58L88 80Z"/><path d="M110 73L134 56L128 6L145 58L112 80Z"/><path d="M88 79L44 76L51 20L32 82L87 86Z"/><path d="M112 79L156 76L149 20L168 82L113 86Z"/><path d="M87 86L20 120L60 250L34 128L88 94Z"/><path d="M113 86L180 120L140 250L166 128L112 94Z"/><path d="M89 94L42 150L82 282L56 154L91 102Z"/><path d="M111 94L158 150L118 282L144 154L109 102Z"/></svg>',
    ironman: '<svg viewBox="0 0 200 240" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M100 10C62 10 34 38 30 82L28 118L42 178L70 222H130L158 178L172 118L170 82C166 38 138 10 100 10ZM74 22H126L121 56H79L74 22ZM46 96L54 66L72 62L76 74H124L128 62L146 66L154 96L146 130L154 148L142 184L126 206H74L58 184L46 148L54 130L46 96Z"/><path d="M56 105L91 113L88 122L56 116Z"/><path d="M144 105L109 113L112 122L144 116Z"/><path d="M74 176L84 168H116L126 176L122 182H78Z"/></svg>',
    wonderwoman: '<svg viewBox="0 0 260 130" fill="currentColor" aria-hidden="true"><path d="M8 22H78L102 62L130 22L158 62L182 22H252L236 42H192L158 92L130 52L102 92L68 42H24L8 22Z"/><path d="M26 50H64L102 104L130 66L158 104L196 50H234L218 68H204L158 122L130 86L102 122L56 68H42L26 50Z"/></svg>',
    emerald: '<svg viewBox="0 0 200 200" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M100 10A90 90 0 1 0 100 190A90 90 0 1 0 100 10ZM100 26A74 74 0 1 1 100 174A74 74 0 1 1 100 26Z"/><rect x="46" y="42" width="108" height="18" rx="4"/><rect x="46" y="140" width="108" height="18" rx="4"/><path fill-rule="evenodd" d="M100 58A42 42 0 1 0 100 142A42 42 0 1 0 100 58ZM100 76A24 24 0 1 1 100 124A24 24 0 1 1 100 76Z"/></svg>',
    royal: '<svg viewBox="0 0 200 240" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M36 16L74 44L100 36L126 44L164 16L172 94L160 156L132 206L100 226L68 206L40 156L28 94ZM52 106L92 122L82 134L48 122ZM148 106L108 122L118 134L152 122ZM100 54L88 86L100 96L112 86ZM84 186L100 178L116 186L100 196Z"/></svg>'
  };

  let activeChatId = null;
  let localMutationSeq = 0;

  let state = loadData();
  let selectedDayKey = getTodayKey(state.settings.timezone);
  let expandedWeekDayKey = selectedDayKey;
  let activeView = 'day'; // 'day' | 'week' | 'diet' | 'calories' | 'clock' | 'calendar' | 'settings'
  let activeClockTab = 'alarms'; // 'alarms' | 'timer' | 'stopwatch'
  let lastJustCompletedId = null;

  // Calendar live state
  const initNow = getNowPartsInTimezone(state.settings.timezone);
  let calViewYear = initNow.year;
  let calViewMonth = initNow.month; // 1..12
  let calSelectedDate = initNow.dateKey; // YYYY-MM-DD
  let calIsYearView = false;

  // AI Food Chat pending attachment, voice & sending state
  let pendingChatImage = null;
  let chatSending = false;
  let chatAbortController = null;
  let speechRecognition = null;
  let isVoiceListening = false;
  let activeGoalFilter = 'all'; // 'all' | 'monthly' | 'yearly'

  // Alarm Wheel & Ringing State
  let wheelSelectedHour = 8; // 1..12
  let wheelSelectedMinute = 0; // 0..59
  let wheelSelectedPeriod = 'am'; // 'am' | 'pm'
  let editingAlarmId = null;
  let activeRingingAlarm = null;
  let previewPlaying = false;
  let wakeLockSentinel = null;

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
  let lastClockTimerTickSec = -1;
  let clockTimerTickCount = 0;

  let swElapsedMs = 0;
  let swRunning = false;
  let swStartMs = 0;
  let swRafId = null;
  let swLaps = [];

  const els = {
    navbar: document.getElementById('navbar'),
    brandEmblem: document.getElementById('brandEmblem'),
    masterGreeting: document.getElementById('masterGreeting'),
    topProgressBar: document.getElementById('topProgressBar'),
    settingsBtn: document.getElementById('settingsBtn'),
    viewCalendarBtn: document.getElementById('viewCalendarBtn'),
    navCalDate: document.getElementById('navCalDate'),
    viewClockBtn: document.getElementById('viewClockBtn'),
    navClockTime: document.getElementById('navClockTime'),
    navTimerDot: document.getElementById('navTimerDot'),
    backToTopBtn: document.getElementById('backToTopBtn'),

    viewDayBtn: document.getElementById('viewDayBtn'),
    viewWeekBtn: document.getElementById('viewWeekBtn'),
    viewGoalsBtn: document.getElementById('viewGoalsBtn'),
    viewStudyBtn: document.getElementById('viewStudyBtn'),
    viewDietBtn: document.getElementById('viewDietBtn'),
    viewCaloriesBtn: document.getElementById('viewCaloriesBtn'),
    dayView: document.getElementById('dayView'),
    weekView: document.getElementById('weekView'),
    goalsView: document.getElementById('goalsView'),
    studyView: document.getElementById('studyView'),
    dietView: document.getElementById('dietView'),
    caloriesView: document.getElementById('caloriesView'),
    clockView: document.getElementById('clockView'),
    calendarView: document.getElementById('calendarView'),
    settingsView: document.getElementById('settingsView'),
    settingsBackBtn: document.getElementById('settingsBackBtn'),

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

    // Goals & Consistency View
    goalsRingFill: document.getElementById('goalsRingFill'),
    consistencyGradeLabel: document.getElementById('consistencyGradeLabel'),
    goalsStreakVal: document.getElementById('goalsStreakVal'),
    goalsConsistencyPct: document.getElementById('goalsConsistencyPct'),
    goalsDoneCountVal: document.getElementById('goalsDoneCountVal'),
    consistencyFeedbackText: document.getElementById('consistencyFeedbackText'),
    activity7dStrip: document.getElementById('activity7dStrip'),
    goalsFilterPills: document.getElementById('goalsFilterPills'),
    addGoalBtn: document.getElementById('addGoalBtn'),
    goalsList: document.getElementById('goalsList'),
    goalModal: document.getElementById('goalModal'),
    goalModalTitle: document.getElementById('goalModalTitle'),
    goalForm: document.getElementById('goalForm'),
    goalIdInput: document.getElementById('goalIdInput'),
    goalScopeSelect: document.getElementById('goalScopeSelect'),
    goalDatePresets: document.getElementById('goalDatePresets'),
    goalDeadlineInput: document.getElementById('goalDeadlineInput'),
    goalClearDateBtn: document.getElementById('goalClearDateBtn'),
    goalDateWeekdayPreview: document.getElementById('goalDateWeekdayPreview'),
    goalTitleInput: document.getElementById('goalTitleInput'),
    goalProgressInput: document.getElementById('goalProgressInput'),
    goalProgressNum: document.getElementById('goalProgressNum'),
    goalNotesInput: document.getElementById('goalNotesInput'),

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

    // Gemini-Style AI Food Chat
    visionModeBadge: document.getElementById('visionModeBadge'),
    visionModeLabel: document.getElementById('visionModeLabel'),
    chatHistoryToggleBtn: document.getElementById('chatHistoryToggleBtn'),
    chatThreadsCount: document.getElementById('chatThreadsCount'),
    activeChatTitle: document.getElementById('activeChatTitle'),
    newChatBtn: document.getElementById('newChatBtn'),
    chatHistoryPanel: document.getElementById('chatHistoryPanel'),
    closeChatHistoryBtn: document.getElementById('closeChatHistoryBtn'),
    chatThreadsList: document.getElementById('chatThreadsList'),
    foodCameraInput: document.getElementById('foodCameraInput'),
    foodUploadInput: document.getElementById('foodUploadInput'),
    openCameraBtn: document.getElementById('openCameraBtn'),
    openUploadBtn: document.getElementById('openUploadBtn'),
    chatVoiceBtn: document.getElementById('chatVoiceBtn'),
    chatMessages: document.getElementById('chatMessages'),
    chatQuickPrompts: document.getElementById('chatQuickPrompts'),
    chatAttachBar: document.getElementById('chatAttachBar'),
    chatAttachThumb: document.getElementById('chatAttachThumb'),
    chatClearAttachBtn: document.getElementById('chatClearAttachBtn'),
    chatForm: document.getElementById('chatForm'),
    chatInput: document.getElementById('chatInput'),
    chatSendBtn: document.getElementById('chatSendBtn'),

    // Clock Suite
    clockTzGearBtn: document.getElementById('clockTzGearBtn'),
    clockTzBadge: document.getElementById('clockTzBadge'),
    timezoneModal: document.getElementById('timezoneModal'),
    clockHeroDate: document.getElementById('clockHeroDate'),
    clockHeroDigits: document.getElementById('clockHeroDigits'),
    clockHeroPeriod: document.getElementById('clockHeroPeriod'),
    clockTimezoneSelect: document.getElementById('clockTimezoneSelect'),
    clockSubtabs: document.getElementById('clockSubtabs'),
    clockTabAlarms: document.getElementById('clockTabAlarms'),
    clockTabTimer: document.getElementById('clockTabTimer'),
    clockTabStopwatch: document.getElementById('clockTabStopwatch'),

    // Calendar & Annual Occasions
    calHeroHijri: document.getElementById('calHeroHijri'),
    calTodayBtn: document.getElementById('calTodayBtn'),
    calYearToggleBtn: document.getElementById('calYearToggleBtn'),
    calAddEventBtn: document.getElementById('calAddEventBtn'),
    calSearchInput: document.getElementById('calSearchInput'),
    calSearchResults: document.getElementById('calSearchResults'),
    calMonthPanel: document.getElementById('calMonthPanel'),
    calPrevMonthBtn: document.getElementById('calPrevMonthBtn'),
    calMonthTitleBtn: document.getElementById('calMonthTitleBtn'),
    calMonthLabel: document.getElementById('calMonthLabel'),
    calNextMonthBtn: document.getElementById('calNextMonthBtn'),
    calWeekdaysRow: document.getElementById('calWeekdaysRow'),
    calMonthGrid: document.getElementById('calMonthGrid'),
    calSelectedDayTitle: document.getElementById('calSelectedDayTitle'),
    calSelectedHijri: document.getElementById('calSelectedHijri'),
    calAddForSelectedBtn: document.getElementById('calAddForSelectedBtn'),
    calDayEventsList: document.getElementById('calDayEventsList'),
    calYearPanel: document.getElementById('calYearPanel'),
    calPrevYearBtn: document.getElementById('calPrevYearBtn'),
    calYearNum: document.getElementById('calYearNum'),
    calNextYearBtn: document.getElementById('calNextYearBtn'),
    calYearGrid: document.getElementById('calYearGrid'),
    calTotalEventsBadge: document.getElementById('calTotalEventsBadge'),
    calUpcomingList: document.getElementById('calUpcomingList'),
    calEventModal: document.getElementById('calEventModal'),
    calEventModalTitle: document.getElementById('calEventModalTitle'),
    calEventForm: document.getElementById('calEventForm'),
    calEventIdInput: document.getElementById('calEventIdInput'),
    calEventTitleInput: document.getElementById('calEventTitleInput'),
    calEventDateInput: document.getElementById('calEventDateInput'),
    calEventTimeInput: document.getElementById('calEventTimeInput'),
    calEventTypeSelect: document.getElementById('calEventTypeSelect'),
    calEventRepeatInput: document.getElementById('calEventRepeatInput'),
    calEventNotesInput: document.getElementById('calEventNotesInput'),

    // Alarms & Notification Permission & Sound Studio
    alarmNotifCard: document.getElementById('alarmNotifCard'),
    alarmNotifStatus: document.getElementById('alarmNotifStatus'),
    alarmNotifHint: document.getElementById('alarmNotifHint'),
    requestNotifBtn: document.getElementById('requestNotifBtn'),
    testNotifBtn: document.getElementById('testNotifBtn'),
    alarmForm: document.getElementById('alarmForm'),
    alarmEditIdInput: document.getElementById('alarmEditIdInput'),
    alarmFormModeLabel: document.getElementById('alarmFormModeLabel'),
    alarmCancelEditBtn: document.getElementById('alarmCancelEditBtn'),
    wheelHour: document.getElementById('wheelHour'),
    wheelMinute: document.getElementById('wheelMinute'),
    wheelPeriod: document.getElementById('wheelPeriod'),
    alarmLabelInput: document.getElementById('alarmLabelInput'),
    alarmDaysPills: document.getElementById('alarmDaysPills'),
    alarmDateInput: document.getElementById('alarmDateInput'),
    alarmClearDateBtn: document.getElementById('alarmClearDateBtn'),
    alarmRepeatInput: document.getElementById('alarmRepeatInput'),
    alarmSaveBtn: document.getElementById('alarmSaveBtn'),
    defaultAlarmSoundSelect: document.getElementById('defaultAlarmSoundSelect'),
    previewDefaultToneBtn: document.getElementById('previewDefaultToneBtn'),
    customAlarmAudioInput: document.getElementById('customAlarmAudioInput'),
    customTonePill: document.getElementById('customTonePill'),
    customToneNameText: document.getElementById('customToneNameText'),
    removeCustomToneBtn: document.getElementById('removeCustomToneBtn'),
    alarmList: document.getElementById('alarmList'),

    // Timer & Curated Themes
    timerCard: document.getElementById('timerCard'),
    timerStylePills: document.getElementById('timerStylePills'),
    timerFocusBtn: document.getElementById('timerFocusBtn'),
    timerStageSlot: document.getElementById('timerStageSlot'),
    timerStageShell: document.getElementById('timerStageShell'),
    timerFocusExitBtn: document.getElementById('timerFocusExitBtn'),
    timerFocusControls: document.getElementById('timerFocusControls'),
    timerFocusToggleBtn: document.getElementById('timerFocusToggleBtn'),
    timerFocusResetBtn: document.getElementById('timerFocusResetBtn'),

    batmanTimerFrame: document.getElementById('batmanTimerFrame'),
    batmanRingFill: document.getElementById('batmanRingFill'),
    clockBatmanTimerEmblem: document.getElementById('clockBatmanTimerEmblem'),
    batmanTimerDisplay: document.getElementById('batmanTimerDisplay'),
    batmanTimerDate: document.getElementById('batmanTimerDate'),
    batmanTimerStatus: document.getElementById('batmanTimerStatus'),
    timerSoundToggle: document.getElementById('timerSoundToggle'),
    timerSoundVolumeRange: document.getElementById('timerSoundVolumeRange'),
    timerSoundVolumeVal: document.getElementById('timerSoundVolumeVal'),
    timerSoundPreviewPills: document.getElementById('timerSoundPreviewPills'),
    clockSoundToggleBtn: document.getElementById('clockSoundToggleBtn'),
    clockSoundIcon: document.getElementById('clockSoundIcon'),

    pixelTimerStage: document.getElementById('pixelTimerStage'),
    pixelTomatoSvg: document.getElementById('pixelTomatoSvg'),
    pixelDigitsSvg: document.getElementById('pixelDigitsSvg'),
    pixelDatePill: document.getElementById('pixelDatePill'),
    pixelTimerStatus: document.getElementById('pixelTimerStatus'),

    flipHoursBadge: document.getElementById('flipHoursBadge'),
    flipMins: document.getElementById('flipMins'),
    flipSecs: document.getElementById('flipSecs'),
    timerFlipLabel: document.getElementById('timerFlipLabel'),

    timerOrbShell: document.getElementById('timerOrbShell'),
    timerOrbDisplay: document.getElementById('timerOrbDisplay'),
    timerOrbLabel: document.getElementById('timerOrbLabel'),
    timerPresets: document.getElementById('timerPresets'),
    timerHoursInput: document.getElementById('timerHoursInput'),
    timerMinsInput: document.getElementById('timerMinsInput'),
    timerSecsInput: document.getElementById('timerSecsInput'),
    timerNameInput: document.getElementById('timerNameInput'),
    timerStartPauseBtn: document.getElementById('timerStartPauseBtn'),
    timerResetBtn: document.getElementById('timerResetBtn'),

    // Confirm Modal
    confirmDeleteModal: document.getElementById('confirmDeleteModal'),
    confirmDeleteIcon: document.getElementById('confirmDeleteIcon'),
    confirmDeleteTitle: document.getElementById('confirmDeleteTitle'),
    confirmDeleteMsg: document.getElementById('confirmDeleteMsg'),
    confirmDeleteCancelBtn: document.getElementById('confirmDeleteCancelBtn'),
    confirmDeleteOkBtn: document.getElementById('confirmDeleteOkBtn'),

    stopwatchDisplay: document.getElementById('stopwatchDisplay'),
    swStartPauseBtn: document.getElementById('swStartPauseBtn'),
    swLapBtn: document.getElementById('swLapBtn'),
    swResetBtn: document.getElementById('swResetBtn'),
    swLapsList: document.getElementById('swLapsList'),

    // Alarm / Timer Ringing Modal
    alarmRingModal: document.getElementById('alarmRingModal'),
    alarmRingTag: document.getElementById('alarmRingTag'),
    alarmRingTitle: document.getElementById('alarmRingTitle'),
    alarmRingSub: document.getElementById('alarmRingSub'),
    alarmSnoozeBtn: document.getElementById('alarmSnoozeBtn'),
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

    // Full-Page Settings Controls
    identityForm: document.getElementById('identityForm'),
    masterNameInput: document.getElementById('masterNameInput'),
    langTogglePills: document.getElementById('langTogglePills'),
    appThemesGrid: document.getElementById('appThemesGrid'),
    cloudSyncStatusPill: document.getElementById('cloudSyncStatusPill'),
    syncKeyDisplay: document.getElementById('syncKeyDisplay'),
    copySyncKeyBtn: document.getElementById('copySyncKeyBtn'),
    syncNowBtn: document.getElementById('syncNowBtn'),
    linkSyncForm: document.getElementById('linkSyncForm'),
    linkSyncInput: document.getElementById('linkSyncInput'),
    installPwaBtn: document.getElementById('installPwaBtn'),
    exportJsonBtn: document.getElementById('exportJsonBtn'),
    importJsonInput: document.getElementById('importJsonInput'),
    clearAllDataBtn: document.getElementById('clearAllDataBtn'),

    pwaInstallBanner: document.getElementById('pwaInstallBanner'),
    pwaBannerCloseBtn: document.getElementById('pwaBannerCloseBtn'),
    pwaIosSteps: document.getElementById('pwaIosSteps'),
    pwaBannerInstallBtn: document.getElementById('pwaBannerInstallBtn'),
    pwaBannerLaterBtn: document.getElementById('pwaBannerLaterBtn'),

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
    const isEn = getCurLang() === 'en';
    const period = isEn ? (hRaw >= 12 ? 'PM' : 'AM') : (hRaw >= 12 ? 'م' : 'ص');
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
    return getCurLang() === 'en' ? `${rounded}h` : `${rounded} س`;
  }

  function getDayInfo(key) {
    const base = WEEK_DAYS.find((d) => d.key === key) || WEEK_DAYS[0];
    if (getCurLang() === 'en' && I18n) {
      const idx = WEEK_DAYS.indexOf(base);
      return {
        ...base,
        name: I18n.DICT.en.days[base.key] || base.name,
        short: I18n.DICT.en.daysShort[idx] || base.short
      };
    }
    return base;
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

  function recordTodayConsistency() {
    if (!state || !state.days) return;
    if (!state.consistencyLog || typeof state.consistencyLog !== 'object') state.consistencyLog = {};
    const nowParts = getNowParts();
    const todayKey = getTodayKey(getActiveTz());
    const stats = getDayStats(todayKey);
    const meals = (state.diet && state.diet.meals) || [];
    const mealsDone = meals.filter((m) => m.done).length;
    const total = stats.totalItems + meals.length;
    const done = stats.doneItems + mealsDone;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    state.consistencyLog[nowParts.dateKey] = { pct, done, total };
  }

  function persist(skipCloud = false) {
    if (!skipCloud) {
      localMutationSeq += 1;
      recordTodayConsistency();
    }
    saveData(state);
    if (!skipCloud && Cloud) {
      Cloud.schedulePush(state);
    }
  }

  let activeToastTimer = null;

  function showToast(message, options = {}) {
    const { variant = 'default', undoFn = null, duration = 2600 } = options;
    if (activeToastTimer) {
      clearTimeout(activeToastTimer);
      activeToastTimer = null;
    }
    if (els.toastStack) els.toastStack.innerHTML = '';

    const toast = document.createElement('div');
    toast.className = `toast ${variant === 'emerald' ? 'toast-emerald' : ''}`;
    const icon = variant === 'emerald' ? 'bi-check-circle-fill' : 'bi-info-circle';
    toast.innerHTML = `<i class="bi ${icon}"></i><span>${escapeHtml(message)}</span>`;

    if (undoFn) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast-undo-btn';
      btn.textContent = getCurLang() === 'en' ? 'Undo' : 'تراجع';
      btn.addEventListener('click', () => {
        undoFn();
        toast.remove();
      });
      toast.appendChild(btn);
    }

    els.toastStack.appendChild(toast);
    activeToastTimer = setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'all 0.22s ease';
      setTimeout(() => toast.remove(), 240);
      activeToastTimer = null;
    }, duration);
  }

  /* ------------------------------------------------------------------------
     Timezone Selector & Live Clocks / Background Alarm Monitor
     ------------------------------------------------------------------------ */
  function populateTimezoneSelect() {
    if (els.clockTimezoneSelect) {
      els.clockTimezoneSelect.innerHTML = TIMEZONES
        .map((tz) => `<option value="${tz.value}">${escapeHtml(tz.label)}</option>`)
        .join('');
      els.clockTimezoneSelect.value = getActiveTz();
    }
    const tzObj = TIMEZONES.find((t) => t.value === getActiveTz());
    if (els.clockTzBadge) {
      const isEn = getCurLang() === 'en';
      const defaultLbl = isEn ? 'Device Time' : 'توقيت الجهاز';
      const shortLabel = tzObj
        ? (tzObj.value === 'auto' ? defaultLbl : tzObj.label.split('—')[0].trim())
        : defaultLbl;
      els.clockTzBadge.textContent = shortLabel;
    }
  }

  function updateLiveClocks() {
    const { year, month, day, hour24, minute, second, dateKey, dateStrAr } = getNowParts();
    const isEn = getCurLang() === 'en';
    const periodShort = isEn ? (hour24 >= 12 ? 'PM' : 'AM') : (hour24 >= 12 ? 'م' : 'ص');
    const h12 = hour24 % 12 === 0 ? 12 : hour24 % 12;

    const hasActiveAlarm = (state.alarms || []).some((a) => a.enabled);
    const navDisplay = timerRunning
      ? formatTimerSeconds(timerRemainingSec)
      : `${String(h12).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${periodShort}`;

    els.navClockTime.textContent = navDisplay;
    els.navTimerDot.classList.toggle('hidden', !timerRunning && !hasActiveAlarm);
    if (els.navCalDate) {
      els.navCalDate.textContent = `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}`;
    }

    let dateDisplay = dateStrAr;
    if (isEn) {
      try {
        dateDisplay = new Date(year, month - 1, day).toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
          year: 'numeric'
        });
      } catch (_) {}
    }

    els.clockHeroDigits.textContent = `${String(h12).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`;
    els.clockHeroPeriod.textContent = isEn ? periodShort : (hour24 >= 12 ? 'مساءً' : 'صباحاً');
    els.liveDateText.textContent = dateDisplay;
    els.clockHeroDate.textContent = dateDisplay;

    // Check enabled Alarms against selected country timezone (supports Daily, Specific Weekdays, Specific Date, or Once!)
    const currentHHMM = `${String(hour24).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
    const todayDayKey = getTodayKey(getActiveTz());
    const fireKey = `${dateKey}_${currentHHMM}`;
    let alarmsMutated = false;

    (state.alarms || []).forEach((alarm) => {
      if (!alarm.enabled) return;
      if (alarm.lastFiredKey === fireKey) return;

      const hasDate = Boolean(alarm.date);
      const hasDays = Array.isArray(alarm.days) && alarm.days.length > 0;

      // 1. If this alarm is actively snoozed, ONLY wait for snoozeUntilTime (never re-fire original minute!)
      if (alarm.snoozeUntilTime) {
        if (alarm.snoozeUntilTime === currentHHMM) {
          alarm.snoozeUntilTime = '';
          alarm.lastFiredKey = fireKey;
          if (hasDate || (!hasDays && !alarm.repeatDaily)) {
            alarm.enabled = false;
          }
          alarmsMutated = true;
          triggerAlarmAlert(alarm, true);
        }
        return;
      }

      // 2. Normal scheduled time check
      if (alarm.time !== currentHHMM) return;

      let shouldFire = false;
      if (hasDate) {
        shouldFire = alarm.date === dateKey;
      } else if (hasDays) {
        shouldFire = alarm.days.includes(todayDayKey);
      } else {
        shouldFire = true;
      }

      if (shouldFire) {
        alarm.snoozeUntilTime = '';
        alarm.lastFiredKey = fireKey;
        if (hasDate || (!hasDays && !alarm.repeatDaily)) {
          alarm.enabled = false;
        }
        alarmsMutated = true;
        triggerAlarmAlert(alarm, false);
      }
    });

    if (alarmsMutated) {
      persist();
      renderAlarmsList();
    }

    // Check automatic daily/weekly rollover live if midnight passes while app is open
    if (second === 0 && applyAutoRollover(state)) {
      selectedDayKey = getTodayKey(getActiveTz());
      expandedWeekDayKey = selectedDayKey;
      renderAll(false);
    }
  }

  /* ------------------------------------------------------------------------
     Device Notifications Permission & Background Wake Lock
     ------------------------------------------------------------------------ */
  async function syncWakeLock() {
    if (!('wakeLock' in navigator)) return;
    const needLock = timerRunning || (state.alarms || []).some((a) => a.enabled);
    try {
      if (needLock && !wakeLockSentinel && document.visibilityState === 'visible') {
        wakeLockSentinel = await navigator.wakeLock.request('screen');
        wakeLockSentinel.addEventListener('release', () => { wakeLockSentinel = null; });
      } else if (!needLock && wakeLockSentinel) {
        await wakeLockSentinel.release();
        wakeLockSentinel = null;
      }
    } catch (_) {}
  }

  function renderNotificationStatus() {
    const supported = 'Notification' in window;
    const perm = supported ? Notification.permission : 'unsupported';

    // Hide blocked/unsupported banner so user isn't bothered by an unusable card
    if (els.alarmNotifCard) {
      els.alarmNotifCard.classList.toggle('hidden', !supported || perm === 'denied');
    }
    if (!supported || perm === 'denied') return;

    const isGranted = perm === 'granted';
    if (els.alarmNotifStatus) {
      els.alarmNotifStatus.textContent = isGranted ? 'مفعّلة ✓' : 'غير مفعّلة';
      els.alarmNotifStatus.className = `notif-status-pill ${isGranted ? 'granted' : ''}`.trim();
    }
    if (els.alarmNotifHint) {
      els.alarmNotifHint.textContent = isGranted
        ? 'إشعارات الجهاز مفعّلة للمنبهات والمؤقت.'
        : 'اسمح للتطبيق بإرسال إشعارات للجهاز عشان المنبه ينبّهك حتى لو كنت في تطبيق تاني.';
    }
    if (els.requestNotifBtn) els.requestNotifBtn.classList.toggle('hidden', isGranted);
    if (els.testNotifBtn) els.testNotifBtn.classList.toggle('hidden', !isGranted);
  }

  async function sendDeviceNotification(title, body, tag = 'batplanner-alert') {
    if ('vibrate' in navigator) {
      try { navigator.vibrate([300, 140, 300, 140, 420]); } catch (_) {}
    }
    if (!('Notification' in window) || Notification.permission !== 'granted') return false;

    const options = {
      body,
      icon: './icons/icon-192.png',
      badge: './icons/icon-192.png',
      tag,
      renotify: true,
      requireInteraction: true,
      vibrate: [300, 140, 300, 140, 420]
    };

    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.ready;
        if (reg && typeof reg.showNotification === 'function') {
          await reg.showNotification(title, options);
          return true;
        }
      }
      new Notification(title, options);
      return true;
    } catch (_) {
      try {
        new Notification(title, options);
        return true;
      } catch (__) {
        return false;
      }
    }
  }

  async function handleNotificationAction() {
    if (!('Notification' in window)) {
      showToast('على الآيفون: أضف التطبيق للشاشة الرئيسية أولاً لتفعيل إشعارات الجهاز', { duration: 4800 });
      return;
    }
    if (Notification.permission === 'granted') {
      await sendDeviceNotification('WELCOME MASTER — اختبار المنبه', 'إشعارات الجهاز شغالة بنجاح وجاهزة للمنبهات ✓', 'batplanner-test');
      showToast('تم إرسال إشعار تجريبي للجهاز ✓', { variant: 'emerald' });
      return;
    }
    if (Notification.permission === 'denied') {
      showToast('الإشعارات محظورة — اسمح بيها من إعدادات المتصفح أو الجهاز', { duration: 4500 });
      return;
    }
    try {
      const result = await Notification.requestPermission();
      renderNotificationStatus();
      if (result === 'granted') {
        await sendDeviceNotification('تم تفعيل المنبهات ✓', 'WELCOME MASTER — إشعارات المنبهات مفعّلة على جهازك الآن.', 'batplanner-welcome');
        showToast('تم تفعيل إذن إشعارات الجهاز بنجاح ✓', { variant: 'emerald' });
      } else {
        showToast('لم يتم منح إذن الإشعارات');
      }
    } catch (_) {
      showToast('تعذر طلب إذن الإشعارات من هذا المتصفح');
    }
  }

  /* ------------------------------------------------------------------------
     Custom & Built-in Alarm Sound Manager
     ------------------------------------------------------------------------ */
  function getToneLabel(toneId) {
    if (toneId === 'custom') {
      return state.settings.customSoundName
        ? `نغمتي: ${state.settings.customSoundName}`
        : 'نغمة مخصصة من الجهاز';
    }
    const found = Effects.BUILTIN_TONES.find((t) => t.id === toneId);
    return found ? found.label : 'رادار الآيفون (Radar)';
  }

  function resolveEffectiveTone(soundPref) {
    const pref = soundPref && soundPref !== 'default' ? soundPref : (state.settings.alarmSound || 'radar');
    if (pref === 'custom' && !state.settings.customSoundName) return 'radar';
    return pref;
  }

  function renderSoundSelectors() {
    const hasCustom = Boolean(state.settings.customSoundName);
    const defaultTone = state.settings.alarmSound || 'radar';

    const baseOptionsHtml = Effects.BUILTIN_TONES
      .map((t) => `<option value="${t.id}">${escapeHtml(t.label)}</option>`)
      .join('') + (hasCustom ? `<option value="custom">🎵 ${escapeHtml(state.settings.customSoundName)}</option>` : '');

    if (els.defaultAlarmSoundSelect) {
      els.defaultAlarmSoundSelect.innerHTML = baseOptionsHtml;
      els.defaultAlarmSoundSelect.value = hasCustom || defaultTone !== 'custom' ? defaultTone : 'radar';
    }

    if (els.customTonePill) els.customTonePill.classList.toggle('hidden', !hasCustom);
    if (els.customToneNameText) els.customToneNameText.textContent = state.settings.customSoundName || '—';
    if (els.timerSoundToggle) {
      els.timerSoundToggle.checked = state.settings.timerSoundEnabled !== false;
    }
    const soundOn = state.settings.timerSoundEnabled !== false;
    if (els.clockSoundIcon) {
      els.clockSoundIcon.className = soundOn ? 'bi bi-volume-up' : 'bi bi-volume-mute';
    }
    if (els.clockSoundToggleBtn) {
      els.clockSoundToggleBtn.classList.toggle('is-muted', !soundOn);
    }
    const volPct = Math.max(15, Math.min(100, Number(state.settings.timerSoundVolume) || 72));
    if (els.timerSoundVolumeRange) els.timerSoundVolumeRange.value = String(volPct);
    if (els.timerSoundVolumeVal) els.timerSoundVolumeVal.textContent = `${volPct}%`;
    if (Effects.setTimerSoundVolume) Effects.setTimerSoundVolume(volPct / 100);
  }

  function syncActiveTimerAudio() {
    const style = state.settings.timerStyle || 'batman';
    const soundOn = state.settings.timerSoundEnabled !== false;
    const anyRunning = timerRunning || Boolean(Study && Study.isRunning && Study.isRunning());
    if (Effects.syncRunningTimerAudio) {
      Effects.syncRunningTimerAudio(anyRunning, style, soundOn);
    }
  }

  function toggleTimerSoundQuick() {
    const next = !(state.settings.timerSoundEnabled !== false);
    state.settings.timerSoundEnabled = next;
    persist();
    renderSoundSelectors();
    if (Study && Study.syncThemeAndTimerStyle) Study.syncThemeAndTimerStyle();
    syncActiveTimerAudio();
    const isEn = getCurLang() === 'en';
    showToast(
      next
        ? (isEn ? 'Timer sound on' : 'تم تشغيل صوت التايمر')
        : (isEn ? 'Timer sound muted' : 'تم كتم صوت التايمر'),
      { variant: next ? 'emerald' : 'default' }
    );
  }

  async function handleCustomAudioUpload(file) {
    if (!file) return;
    const isEn = getCurLang() === 'en';
    const isSupportedMedia =
      file.type.startsWith('audio/') ||
      file.type.startsWith('video/') ||
      /\.(mp3|m4a|wav|ogg|aac|flac|mp4|mov|m4v|webm|mkv|3gp)$/i.test(file.name);
    if (!isSupportedMedia) {
      showToast(isEn ? 'Choose a valid audio or video file (MP3 / MP4 / MOV / WAV)' : 'اختر ملف صوت أو فيديو صالح (MP3 / M4A / MP4 / MOV / WAV)');
      return;
    }
    try {
      const savedName = await Effects.saveCustomAlarmAudio(file);
      state.settings.customSoundName = savedName;
      state.settings.alarmSound = 'custom';
      persist();
      renderSoundSelectors();
      renderAlarmsList();
      showToast(isEn ? `Saved alarm sound: ${savedName} ✓` : `تم حفظ نغمة المنبه: ${savedName} ✓`, { variant: 'emerald' });
    } catch (_) {
      showToast(isEn ? 'Could not save media file on this device' : 'تعذر حفظ الملف على الجهاز — جرّب ملف أصغر');
    }
  }

  async function handleRemoveCustomAudio() {
    await Effects.deleteCustomAlarmAudio();
    state.settings.customSoundName = '';
    if (state.settings.alarmSound === 'custom') state.settings.alarmSound = 'radar';
    (state.alarms || []).forEach((a) => {
      if (a.sound === 'custom') a.sound = 'default';
    });
    persist();
    renderSoundSelectors();
    renderAlarmsList();
    showToast('تم إزالة النغمة المخصصة والعودة لنغمة التطبيق');
  }

  function toggleTonePreview(toneId) {
    if (previewPlaying) {
      Effects.stopAlarmRing();
      previewPlaying = false;
      updatePreviewButtons();
      return;
    }
    const effective = resolveEffectiveTone(toneId);
    previewPlaying = true;
    updatePreviewButtons();
    Effects.startAlarmRing(effective, true);
    setTimeout(() => {
      previewPlaying = false;
      updatePreviewButtons();
    }, effective === 'custom' ? 4600 : 2600);
  }

  function updatePreviewButtons() {
    const isEn = getCurLang() === 'en';
    if (!els.previewDefaultToneBtn) return;
    els.previewDefaultToneBtn.innerHTML = previewPlaying
      ? `<i class="bi bi-stop-fill"></i><span>${isEn ? 'Stop' : 'إيقاف'}</span>`
      : `<i class="bi bi-play-fill"></i><span>${isEn ? 'Preview' : 'تجربة'}</span>`;
  }

  /* ------------------------------------------------------------------------
     iPhone 3-Wheel Alarm Picker & Alarms CRUD
     ------------------------------------------------------------------------ */
  const WHEEL_ITEM_H = 44;

  function buildIosWheels() {
    if (!els.wheelHour || !els.wheelMinute || !els.wheelPeriod) return;

    els.wheelHour.innerHTML = Array.from({ length: 12 }, (_, i) => {
      const val = i + 1;
      return `<div class="ios-wheel-item" data-val="${val}">${String(val).padStart(2, '0')}</div>`;
    }).join('');

    els.wheelMinute.innerHTML = Array.from({ length: 60 }, (_, i) => {
      return `<div class="ios-wheel-item" data-val="${i}">${String(i).padStart(2, '0')}</div>`;
    }).join('');

    els.wheelPeriod.innerHTML = [
      { val: 'am', label: 'ص' },
      { val: 'pm', label: 'م' }
    ].map((p) => `<div class="ios-wheel-item" data-val="${p.val}">${p.label}</div>`).join('');

    syncWheelSelection('hour', wheelSelectedHour, false);
    syncWheelSelection('minute', wheelSelectedMinute, false);
    syncWheelSelection('period', wheelSelectedPeriod, false);

    bindSingleWheel(els.wheelHour, 'hour', Array.from({ length: 12 }, (_, i) => i + 1));
    bindSingleWheel(els.wheelMinute, 'minute', Array.from({ length: 60 }, (_, i) => i));
    bindSingleWheel(els.wheelPeriod, 'period', ['am', 'pm']);
  }

  function bindSingleWheel(wheelEl, type, values) {
    let scrollTimer = null;
    wheelEl.addEventListener('scroll', () => {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        const idx = Math.max(0, Math.min(values.length - 1, Math.round(wheelEl.scrollTop / WHEEL_ITEM_H)));
        setWheelValue(type, values[idx], false);
      }, 70);
    }, { passive: true });

    wheelEl.addEventListener('click', (e) => {
      const item = e.target.closest('.ios-wheel-item');
      if (!item) return;
      const raw = item.dataset.val;
      const val = type === 'period' ? raw : Number(raw);
      setWheelValue(type, val, true);
    });
  }

  function setWheelValue(type, val, smooth = true) {
    if (type === 'hour') wheelSelectedHour = val;
    else if (type === 'minute') wheelSelectedMinute = val;
    else if (type === 'period') wheelSelectedPeriod = val;
    syncWheelSelection(type, val, smooth);
  }

  function syncWheelSelection(type, val, smooth = true) {
    const wheelEl = type === 'hour' ? els.wheelHour : type === 'minute' ? els.wheelMinute : els.wheelPeriod;
    if (!wheelEl) return;
    const items = Array.from(wheelEl.querySelectorAll('.ios-wheel-item'));
    const idx = items.findIndex((el) => String(el.dataset.val) === String(val));
    items.forEach((el, i) => el.classList.toggle('selected', i === idx));
    if (idx >= 0) {
      wheelEl.scrollTo({ top: idx * WHEEL_ITEM_H, behavior: smooth ? 'smooth' : 'auto' });
    }
  }

  function stepWheel(type, dir) {
    if (type === 'hour') {
      let next = wheelSelectedHour + dir;
      if (next < 1) next = 12;
      if (next > 12) next = 1;
      setWheelValue('hour', next, true);
    } else if (type === 'minute') {
      const next = (wheelSelectedMinute + dir + 60) % 60;
      setWheelValue('minute', next, true);
    } else if (type === 'period') {
      setWheelValue('period', wheelSelectedPeriod === 'am' ? 'pm' : 'am', true);
    }
  }

  function getWheelTime24() {
    let h = wheelSelectedHour % 12;
    if (wheelSelectedPeriod === 'pm') h += 12;
    return `${String(h).padStart(2, '0')}:${String(wheelSelectedMinute).padStart(2, '0')}`;
  }

  function setWheelFromTime24(hhmm) {
    const [hRaw, mRaw] = String(hhmm || '08:00').split(':').map(Number);
    const period = hRaw >= 12 ? 'pm' : 'am';
    const h12 = hRaw % 12 === 0 ? 12 : hRaw % 12;
    setWheelValue('hour', h12, true);
    setWheelValue('minute', mRaw || 0, true);
    setWheelValue('period', period, true);
  }

  function getSelectedAlarmDaysFromForm() {
    if (!els.alarmDaysPills) return [];
    return Array.from(els.alarmDaysPills.querySelectorAll('.alarm-day-chip.active'))
      .map((btn) => btn.dataset.alarmDay)
      .filter(Boolean);
  }

  function setAlarmDaysInForm(days = []) {
    if (!els.alarmDaysPills) return;
    const set = new Set(Array.isArray(days) ? days : []);
    els.alarmDaysPills.querySelectorAll('.alarm-day-chip').forEach((btn) => {
      btn.classList.toggle('active', set.has(btn.dataset.alarmDay));
    });
  }

  function formatAlarmScheduleMeta(alarm) {
    const isEn = getCurLang() === 'en';
    if (alarm.date) {
      return `📅 ${formatGregDateAr(alarm.date)}`;
    }
    if (Array.isArray(alarm.days) && alarm.days.length > 0) {
      if (alarm.days.length === 7) return isEn ? 'Daily' : 'يومياً';
      const labels = alarm.days.map((k) => getDayInfo(k).name);
      return `🗓 ${labels.join(isEn ? ', ' : '، ')}`;
    }
    return alarm.repeatDaily ? (isEn ? 'Daily' : 'يومياً') : (isEn ? 'Once' : 'مرة واحدة');
  }

  function resetAlarmForm() {
    const isEn = getCurLang() === 'en';
    editingAlarmId = null;
    if (els.alarmEditIdInput) els.alarmEditIdInput.value = '';
    if (els.alarmFormModeLabel) els.alarmFormModeLabel.textContent = isEn ? 'Add New Alarm' : 'إضافة منبه جديد';
    if (els.alarmCancelEditBtn) els.alarmCancelEditBtn.classList.add('hidden');
    if (els.alarmLabelInput) els.alarmLabelInput.value = '';
    setAlarmDaysInForm([]);
    if (els.alarmDateInput) els.alarmDateInput.value = '';
    if (els.alarmClearDateBtn) els.alarmClearDateBtn.classList.add('hidden');
    if (els.alarmRepeatInput) els.alarmRepeatInput.checked = true;
    if (els.alarmSaveBtn) {
      els.alarmSaveBtn.innerHTML = `<i class="bi bi-plus-lg"></i><span>${isEn ? 'Save Alarm' : 'حفظ المنبه'}</span>`;
    }
    renderAlarmsList();
  }

  function startEditAlarm(alarmId) {
    const alarm = (state.alarms || []).find((a) => a.id === alarmId);
    if (!alarm) return;
    const isEn = getCurLang() === 'en';
    editingAlarmId = alarm.id;
    els.alarmEditIdInput.value = alarm.id;
    els.alarmFormModeLabel.textContent = isEn
      ? `Edit Alarm ${formatTime12Ar(alarm.time)}`
      : `تعديل منبه ${formatTime12Ar(alarm.time)}`;
    els.alarmCancelEditBtn.classList.remove('hidden');
    els.alarmLabelInput.value = alarm.label || '';
    setAlarmDaysInForm(alarm.days || []);
    if (els.alarmDateInput) els.alarmDateInput.value = alarm.date || '';
    if (els.alarmClearDateBtn) els.alarmClearDateBtn.classList.toggle('hidden', !alarm.date);
    els.alarmRepeatInput.checked = Boolean(alarm.repeatDaily && !alarm.date && !(alarm.days && alarm.days.length));
    els.alarmSaveBtn.innerHTML = `<i class="bi bi-check-lg"></i><span>${isEn ? 'Update Alarm' : 'تحديث المنبه'}</span>`;
    setWheelFromTime24(alarm.time);
    renderAlarmsList();
    els.alarmForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function renderAlarmsList() {
    if (!els.alarmList) return;
    const isEn = getCurLang() === 'en';
    const alarms = [...(state.alarms || [])].sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time));
    if (alarms.length === 0) {
      els.alarmList.innerHTML = isEn
        ? '<li class="glass-card empty-state"><h3>No alarms set yet</h3><p>Spin the wheels above, optionally pick weekdays or a specific date, and tap "Save Alarm".</p></li>'
        : '<li class="glass-card empty-state"><h3>مفيش منبهات مضافة لسه</h3><p>حرّك العجلة فوق، اختر اليوم أو التاريخ لو حابب، واضغط «حفظ المنبه».</p></li>';
      syncWakeLock();
      return;
    }

    const activeTone = getToneLabel(state.settings.alarmSound || 'radar');
    els.alarmList.innerHTML = alarms.map((a) => {
      const schedLabel = formatAlarmScheduleMeta(a);
      const snoozeTag = a.snoozeUntilTime
        ? (isEn ? ` • 💤 Snoozed to ${formatTime12Ar(a.snoozeUntilTime)}` : ` • 💤 غفوة حتى ${formatTime12Ar(a.snoozeUntilTime)}`)
        : '';
      return `
        <li class="glass-card alarm-row ${a.enabled ? '' : 'is-off'} ${editingAlarmId === a.id ? 'is-editing' : ''}">
          <button type="button" class="alarm-info-clickable" data-alarm-edit="${a.id}" title="${isEn ? 'Tap to edit' : 'اضغط للتعديل'}">
            <div class="alarm-time-big mono">${formatTime12Ar(a.time)}</div>
            <div class="alarm-meta">${escapeHtml(a.label || (isEn ? 'Alarm' : 'منبه'))} • ${escapeHtml(schedLabel)}${escapeHtml(snoozeTag)} • 🎵 ${escapeHtml(activeTone)}</div>
          </button>
          <div class="alarm-controls">
            <button type="button" class="toggle-switch ${a.enabled ? 'on' : ''}" data-alarm-toggle="${a.id}" aria-label="Toggle alarm"></button>
            <button type="button" class="card-action-btn delete-btn" data-alarm-del="${a.id}" title="${isEn ? 'Delete' : 'حذف'}" aria-label="Delete alarm">
              <i class="bi bi-trash3"></i>
            </button>
          </div>
        </li>
      `;
    }).join('');
    syncWakeLock();
  }

  function triggerAlarmAlert(alarm, isSnoozed = false) {
    activeRingingAlarm = alarm;
    const isEn = getCurLang() === 'en';
    const { hour24, minute } = getNowParts();
    const nowHHMM = `${String(hour24).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
    const timeStr = formatTime12Ar(isSnoozed ? nowHHMM : alarm.time);
    const label = alarm.label || (isEn ? 'Alarm Time!' : 'حان وقت المنبه!');
    els.alarmRingTag.textContent = isSnoozed ? (isEn ? 'Snoozed Alarm' : 'غفوة المنبه') : (isEn ? 'Alarm' : 'المنبه');
    els.alarmRingTitle.textContent = label;
    els.alarmRingSub.textContent = timeStr;
    if (els.alarmSnoozeBtn) els.alarmSnoozeBtn.classList.remove('hidden');
    openModal(els.alarmRingModal);

    const tone = resolveEffectiveTone(alarm.sound);
    Effects.startAlarmRing(tone, false);
    sendDeviceNotification(`⏰ ${isEn ? 'Alarm' : 'منبه'} — ${label}`, `${isEn ? 'Time now' : 'الساعة الآن'} ${timeStr}`, `alarm-${alarm.id}`);
  }

  function triggerTimerFinishedAlert() {
    activeRingingAlarm = null;
    const label = els.timerNameInput.value.trim() || 'انتهى وقت المؤقت!';
    els.alarmRingTag.textContent = 'المؤقت';
    els.alarmRingTitle.textContent = label;
    els.alarmRingSub.textContent = '00:00';
    if (els.alarmSnoozeBtn) els.alarmSnoozeBtn.classList.add('hidden');
    openModal(els.alarmRingModal);

    const tone = resolveEffectiveTone('default');
    Effects.startAlarmRing(tone, false);
    sendDeviceNotification(`⏳ انتهى المؤقت — ${label}`, 'انتهى الوقت المحدد للمؤقت الآن!', 'timer-finished');
  }

  function snoozeActiveAlarm() {
    if (!activeRingingAlarm) {
      dismissAlarmModal();
      return;
    }
    const isEn = getCurLang() === 'en';
    const { dateKey, hour24, minute } = getNowParts();
    const nowHHMM = `${String(hour24).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
    const snoozeTime = addMinutesToTime(nowHHMM, 5);

    // Snooze the EXACT SAME alarm in-place — keep lastFiredKey for current minute so it never re-fires immediately!
    const target = (state.alarms || []).find((a) => a.id === activeRingingAlarm.id);
    if (target) {
      target.snoozeUntilTime = snoozeTime;
      target.enabled = true;
      target.lastFiredKey = `${dateKey}_${nowHHMM}`;
    }

    dismissAlarmModal();
    persist();
    renderAlarmsList();
    updateLiveClocks();
    showToast(
      isEn
        ? `Snoozed same alarm for 5 min until ${formatTime12Ar(snoozeTime)}`
        : `تمت غفوة نفس المنبه 5 دقائق حتى ${formatTime12Ar(snoozeTime)}`,
      { variant: 'emerald' }
    );
  }

  function dismissAlarmModal() {
    activeRingingAlarm = null;
    previewPlaying = false;
    updatePreviewButtons();
    Effects.stopAlarmRing();
    closeModal(els.alarmRingModal);
  }

  /* ------------------------------------------------------------------------
     Timer Curated Themes (Batman, Pixel Tomato, Vertical Flip, Ring)
     ------------------------------------------------------------------------ */
  const PIXEL_FONT_5X7 = {
    '0': ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
    '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
    '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
    '3': ['01110', '10001', '00001', '00110', '00001', '10001', '01110'],
    '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
    '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
    '6': ['01110', '10000', '11110', '10001', '10001', '10001', '01110'],
    '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
    '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
    '9': ['01110', '10001', '10001', '01111', '00001', '10001', '01110']
  };

  // 12x11 Pixel-Art Tomato Map (g=green stem, r=deep crimson, h=specular grey pixel)
  const PIXEL_TOMATO_MAP = [
    '.....gg.....',
    '...gggggg...',
    '..rrgggggr..',
    '.rrrrrrrrrr.',
    '.rrhrhrrrrr.',
    'rrhrrrrrrrrr',
    'rrrrrrrrrrrr',
    'rrrrrrrrrrrr',
    '.rrrrrrrrrr.',
    '..rrrrrrrr..',
    '...rrrrrr...'
  ];

  let timerFullscreen = false;
  let lastPixelKey = '';

  function buildPixelTomatoInto(svgEl) {
    if (!svgEl) return;
    const cell = 10;
    const rects = [];
    PIXEL_TOMATO_MAP.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === '.') continue;
        let fill = '#621b18';
        if (ch === 'g') fill = '#13331c';
        else if (ch === 'h') fill = '#6c7078';
        rects.push(`<rect x="${x * cell + 0.6}" y="${y * cell + 0.6}" width="${cell - 1.2}" height="${cell - 1.2}" rx="0.8" fill="${fill}" />`);
      }
    });
    svgEl.innerHTML = rects.join('');
  }

  function buildPixelTomatoSvg() {
    buildPixelTomatoInto(els.pixelTomatoSvg);
  }

  function renderPixelDigitsInto(svgEl, topStr, botStr, blinkOff = false) {
    if (!svgEl) return;
    const p = 10; // pixel pitch
    const rects = [];

    function drawDigit(ch, ox, oy) {
      const grid = PIXEL_FONT_5X7[ch] || PIXEL_FONT_5X7['0'];
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 5; c++) {
          if (grid[r][c] === '1') {
            rects.push(`<rect x="${ox + c * p + 0.7}" y="${oy + r * p + 0.7}" width="${p - 1.4}" height="${p - 1.4}" rx="0.9" fill="#ececef" />`);
          }
        }
      }
    }

    // Top 2 digits (Minutes)
    drawDigit(topStr[0], 10, 4);
    drawDigit(topStr[1], 70, 4);

    // Center 2 horizontal pixel dots
    const dotOpacity = blinkOff ? '0.28' : '1';
    rects.push(`<rect x="44" y="83" width="8.6" height="8.6" rx="0.9" fill="#ececef" opacity="${dotOpacity}" />`);
    rects.push(`<rect x="78" y="83" width="8.6" height="8.6" rx="0.9" fill="#ececef" opacity="${dotOpacity}" />`);

    // Bottom 2 digits (Seconds)
    drawDigit(botStr[0], 10, 102);
    drawDigit(botStr[1], 70, 102);

    svgEl.innerHTML = rects.join('');
  }

  function renderPixelDigitsSvg(topStr, botStr, blinkOff = false) {
    if (!els.pixelDigitsSvg) return;
    const key = `${topStr}_${botStr}_${blinkOff ? 1 : 0}`;
    if (key === lastPixelKey) return;
    lastPixelKey = key;
    renderPixelDigitsInto(els.pixelDigitsSvg, topStr, botStr, blinkOff);
  }

  function getCompactEngDatePill() {
    const { month, day, jsDay } = getNowParts();
    const names = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    return `${names[jsDay] || 'FRI'} ${String(month).padStart(2, '0')}/${String(day).padStart(2, '0')}`;
  }

  function setTimerFullscreen(active) {
    timerFullscreen = Boolean(active);
    if (!els.timerStageShell) return;
    const style = state.settings.timerStyle || 'batman';

    if (timerFullscreen) {
      // Physically mount directly on document.body so NO ancestor transform/backdrop-filter can ever trap fixed fullscreen!
      document.body.appendChild(els.timerStageShell);
      els.timerStageShell.className = `timer-stage-shell timer-style-${style} is-fullscreen`;
      els.timerFocusExitBtn?.classList.remove('hidden');
      els.timerFocusControls?.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
      try {
        if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => {});
        }
      } catch (_) {}
    } else {
      els.timerStageShell.className = `timer-stage-shell timer-style-${style}`;
      els.timerFocusExitBtn?.classList.add('hidden');
      els.timerFocusControls?.classList.add('hidden');
      if (els.timerStageSlot) els.timerStageSlot.appendChild(els.timerStageShell);
      document.body.style.overflow = '';
      try {
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
      } catch (_) {}
    }
  }

  function applyTimerAppearance() {
    const style = state.settings.timerStyle || 'batman';
    if (els.timerCard) {
      els.timerCard.className = `glass-card timer-card timer-style-${style}`;
    }
    if (els.timerStageShell) {
      els.timerStageShell.className = `timer-stage-shell timer-style-${style}${timerFullscreen ? ' is-fullscreen' : ''}`;
    }

    if (els.timerStylePills) {
      els.timerStylePills.querySelectorAll('[data-timer-style]').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.timerStyle === style);
      });
    }
  }

  function renderTimerUI() {
    const batCirc = 2 * Math.PI * 102;
    const ratio = timerTotalSec > 0 ? Math.max(0, Math.min(1, timerRemainingSec / timerTotalSec)) : 0;
    const formatted = formatTimerSeconds(timerRemainingSec);
    const customName = els.timerNameInput.value.trim();
    const statusText = customName || (timerRunning ? 'جاري التركيز...' : (timerRemainingSec < timerTotalSec ? 'تم الإيقاف مؤقتاً' : 'مؤقت جاهز'));
    const datePill = getCompactEngDatePill();

    const totalCeil = Math.max(0, Math.ceil(timerRemainingSec));
    const hrs = Math.floor(totalCeil / 3600);
    const minsTotal = Math.floor(totalCeil / 60);
    const mins = Math.floor((totalCeil % 3600) / 60);
    const secs = totalCeil % 60;

    // Visual 1: Dark Knight Batman Signature Theme
    if (els.batmanRingFill) {
      els.batmanRingFill.style.strokeDashoffset = (batCirc * (1 - ratio)).toFixed(2);
    }
    if (els.batmanTimerFrame) els.batmanTimerFrame.classList.toggle('running', timerRunning);
    if (els.batmanTimerDisplay) {
      els.batmanTimerDisplay.textContent = formatted;
      els.batmanTimerDisplay.classList.toggle('has-hours', hrs > 0);
    }
    if (els.batmanTimerDate) els.batmanTimerDate.textContent = datePill;
    if (els.batmanTimerStatus) els.batmanTimerStatus.textContent = statusText;

    // Visual 2: Pixel Tomato Dot-Matrix Theme
    const pixTop = String(Math.min(99, minsTotal)).padStart(2, '0');
    const pixBot = String(secs).padStart(2, '0');
    const blinkOff = timerRunning && (Math.floor(Date.now() / 500) % 2 === 1);
    renderPixelDigitsSvg(pixTop, pixBot, blinkOff);
    if (els.pixelTimerStage) els.pixelTimerStage.classList.toggle('running', timerRunning);
    if (els.pixelDatePill) els.pixelDatePill.textContent = datePill;
    if (els.pixelTimerStatus) els.pixelTimerStatus.textContent = statusText;

    // Visual 3: Vertical / Landscape Matte Flip Clock
    if (els.flipHoursBadge) {
      els.flipHoursBadge.classList.toggle('hidden', hrs === 0);
      els.flipHoursBadge.textContent = `${String(hrs).padStart(2, '0')} ساعة`;
    }
    if (els.flipMins) els.flipMins.textContent = String(mins).padStart(2, '0');
    if (els.flipSecs) els.flipSecs.textContent = String(secs).padStart(2, '0');
    if (els.timerFlipLabel) els.timerFlipLabel.textContent = statusText;

    // Visual 4: Minimal Breathing Pulse Orb
    if (els.timerOrbShell) els.timerOrbShell.classList.toggle('running', timerRunning);
    if (els.timerOrbDisplay) {
      els.timerOrbDisplay.textContent = formatted;
      els.timerOrbDisplay.classList.toggle('has-hours', hrs > 0);
    }
    if (els.timerOrbLabel) els.timerOrbLabel.textContent = statusText;

    const isEn = getCurLang() === 'en';
    const btnHtml = timerRunning
      ? `<i class="bi bi-pause-fill"></i><span>${isEn ? 'Pause' : 'إيقاف مؤقت'}</span>`
      : `<i class="bi bi-play-fill"></i><span>${isEn ? 'Start' : 'ابدأ'}</span>`;
    if (els.timerStartPauseBtn) els.timerStartPauseBtn.innerHTML = btnHtml;
    if (els.timerFocusToggleBtn) els.timerFocusToggleBtn.innerHTML = btnHtml;

    syncWakeLock();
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
      syncActiveTimerAudio();
      renderTimerUI();
      updateLiveClocks();
      return;
    }

    if (timerRemainingSec <= 0) setTimerFromInputs();
    timerRunning = true;
    timerEndAtMs = Date.now() + timerRemainingSec * 1000;
    lastClockTimerTickSec = Math.ceil(timerRemainingSec);
    clockTimerTickCount = 0;

    syncActiveTimerAudio();
    if (state.settings.timerSoundEnabled !== false && Effects.playTimerTick) {
      Effects.playTimerTick(state.settings.timerStyle || 'batman', 0, false);
    }

    renderTimerUI();
    updateLiveClocks();

    timerInterval = setInterval(() => {
      const rem = (timerEndAtMs - Date.now()) / 1000;
      const leftCeil = Math.max(0, Math.ceil(rem));
      if (leftCeil !== lastClockTimerTickSec && leftCeil > 0) {
        const prevMin = Math.floor(lastClockTimerTickSec / 60);
        const curMin = Math.floor(leftCeil / 60);
        const minuteFlipped = curMin !== prevMin;
        lastClockTimerTickSec = leftCeil;
        clockTimerTickCount++;
        if (state.settings.timerSoundEnabled !== false && Effects.playTimerTick) {
          Effects.playTimerTick(state.settings.timerStyle || 'batman', clockTimerTickCount, minuteFlipped);
        }
      }
      if (rem <= 0) {
        timerRemainingSec = 0;
        timerRunning = false;
        clearInterval(timerInterval);
        timerInterval = null;
        syncActiveTimerAudio();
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
    syncActiveTimerAudio();
    setTimerFromInputs();
    updateLiveClocks();
  }

  function renderStopwatchUI() {
    const isEn = getCurLang() === 'en';
    els.stopwatchDisplay.textContent = formatStopwatchMs(swElapsedMs);
    els.swStartPauseBtn.innerHTML = swRunning
      ? `<i class="bi bi-pause-fill"></i><span>${isEn ? 'Pause' : 'إيقاف'}</span>`
      : `<i class="bi bi-play-fill"></i><span>${isEn ? 'Start' : 'ابدأ'}</span>`;
    els.swLapBtn.disabled = !swRunning && swElapsedMs === 0;

    if (swLaps.length === 0) {
      els.swLapsList.innerHTML = '';
      return;
    }
    els.swLapsList.innerHTML = swLaps.map((lapMs, idx) => `
      <li class="lap-row">
        <span>${isEn ? 'Lap' : 'لفة'} ${swLaps.length - idx}</span>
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
    if (els.clockTabAlarms) els.clockTabAlarms.classList.toggle('hidden', tab !== 'alarms');
    els.clockTabTimer.classList.toggle('hidden', tab !== 'timer');
    els.clockTabStopwatch.classList.toggle('hidden', tab !== 'stopwatch');
    if (tab === 'alarms') {
      renderNotificationStatus();
      renderSoundSelectors();
      renderAlarmsList();
      setTimeout(() => {
        syncWheelSelection('hour', wheelSelectedHour, false);
        syncWheelSelection('minute', wheelSelectedMinute, false);
        syncWheelSelection('period', wheelSelectedPeriod, false);
      }, 20);
    }
    if (tab === 'timer') {
      applyTimerAppearance();
      renderTimerUI();
    }
  }

  /* ------------------------------------------------------------------------
     Rendering: Day, Week, Dedicated Diet Plan & Food Scanner
     ------------------------------------------------------------------------ */
  function renderCloudStatus(status = 'synced') {
    if (els.syncKeyDisplay && Cloud) {
      els.syncKeyDisplay.value = Cloud.getSyncKey();
    }
    if (!els.cloudSyncStatusPill) return;
    const isEn = getCurLang() === 'en';
    if (status === 'syncing') {
      els.cloudSyncStatusPill.textContent = isEn ? 'Syncing...' : 'جاري المزامنة...';
      els.cloudSyncStatusPill.className = 'notif-status-pill';
    } else if (status === 'offline') {
      els.cloudSyncStatusPill.textContent = isEn ? 'Saved Locally (Offline)' : 'حفظ محلي (أوفلاين)';
      els.cloudSyncStatusPill.className = 'notif-status-pill';
    } else {
      els.cloudSyncStatusPill.textContent = isEn ? 'Cloud Synced ✓' : 'متصل بالسحابة ✓';
      els.cloudSyncStatusPill.className = 'notif-status-pill granted';
    }
  }

  function getCurLang() {
    return (I18n && I18n.getLang(state.settings)) || 'ar';
  }

  function applyAppTheme() {
    const theme = (state.settings && state.settings.appTheme) || 'batman';
    document.body.dataset.theme = theme;
    if (els.brandEmblem && HERO_EMBLEMS[theme]) {
      els.brandEmblem.innerHTML = HERO_EMBLEMS[theme];
    }
    if (els.clockBatmanTimerEmblem && HERO_EMBLEMS[theme]) {
      els.clockBatmanTimerEmblem.innerHTML = HERO_EMBLEMS[theme];
    }
    if (els.appThemesGrid) {
      els.appThemesGrid.querySelectorAll('[data-app-theme]').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.appTheme === theme);
      });
    }
    if (I18n) {
      const heroLabel = I18n.t(getCurLang(), `theme_${theme}`);
      if (heroLabel) {
        const clockHeroChip = els.timerStylePills?.querySelector('[data-timer-style="batman"]');
        const studyHeroChip = document.querySelector('#studyTimerStylePills [data-study-timer-style="batman"]');
        if (clockHeroChip) clockHeroChip.textContent = heroLabel;
        if (studyHeroChip) studyHeroChip.textContent = heroLabel;
      }
    }
    if (Study && Study.syncThemeAndTimerStyle) {
      Study.syncThemeAndTimerStyle();
    }
  }

  function applyLanguage() {
    const lang = getCurLang();
    if (I18n) I18n.applyDomI18n(lang);

    if (els.langTogglePills) {
      els.langTogglePills.querySelectorAll('[data-lang]').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.lang === lang);
      });
    }
    if (els.calWeekdaysRow && I18n) {
      const daysShort = I18n.DICT[lang].daysShort || I18n.DICT.ar.daysShort;
      els.calWeekdaysRow.innerHTML = daysShort.map((d) => `<span>${d}</span>`).join('');
    }
    if (els.alarmDaysPills && I18n) {
      const daysShort = I18n.DICT[lang].daysShort || I18n.DICT.ar.daysShort;
      const chips = els.alarmDaysPills.querySelectorAll('.alarm-day-chip');
      chips.forEach((chip, idx) => {
        if (daysShort[idx]) chip.textContent = daysShort[idx];
      });
    }
  }

  function renderMasterIdentity() {
    const name = (state.settings && state.settings.masterName) || 'Kareem';
    els.masterGreeting.textContent = `WELCOME MASTER ${name}`;
    document.title = `WELCOME MASTER ${name}`;
    if (els.masterNameInput) els.masterNameInput.value = name;
    applyAppTheme();
    applyLanguage();
    if (Study) Study.syncStudentNav();
    renderCloudStatus();

    const isEn = getCurLang() === 'en';
    const hasCloudAi = Boolean(Cloud && Cloud.isCloudAiReady());
    if (els.visionModeBadge) els.visionModeBadge.classList.toggle('ai-active', hasCloudAi);
    if (els.visionModeLabel) {
      els.visionModeLabel.textContent = hasCloudAi
        ? 'Plan AI ✓'
        : (isEn ? 'Plan AI (Local)' : 'Plan AI (محلي)');
    }
  }

  function renderHero(animateTitle = false) {
    const dayInfo = getDayInfo(selectedDayKey);
    const isToday = selectedDayKey === getTodayKey(getActiveTz());
    const stats = getDayStats(selectedDayKey);

    const isEn = getCurLang() === 'en';
    const titleText = isEn
      ? (isToday ? `Today — ${dayInfo.name}` : `${dayInfo.name} Schedule`)
      : (isToday ? `جدول النهاردة — ${dayInfo.name}` : `جدول يوم ${dayInfo.name}`);
    if (animateTitle) Effects.scrambleText(els.heroTitle, titleText);
    else els.heroTitle.textContent = titleText;

    els.heroPercent.textContent = `${stats.pct}%`;
    els.heroPercent.classList.toggle('is-complete', stats.isComplete);
    els.completedCountVal.textContent = isEn
      ? `${stats.doneItems} of ${stats.totalItems} done`
      : `${stats.doneItems} من ${stats.totalItems} مكتمل`;
    els.scheduledHoursVal.textContent = formatHoursCompact(stats.totalMinutes);

    els.heroBarFill.style.width = `${stats.pct}%`;
    els.heroBarFill.classList.toggle('is-complete', stats.isComplete);

    els.topProgressBar.style.width = `${stats.pct}%`;
    els.topProgressBar.classList.toggle('is-complete', stats.isComplete);

    els.dayCompleteBanner.classList.toggle('hidden', !stats.isComplete);
  }

  function renderWeekStrip() {
    const todayKey = getTodayKey(getActiveTz());
    els.weekStrip.innerHTML = WEEK_DAYS.map((rawDay) => {
      const day = getDayInfo(rawDay.key);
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
    const isEn = getCurLang() === 'en';
    const dayBlocks = [...(state.days[selectedDayKey].blocks || [])]
      .sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));

    if (dayBlocks.length === 0) {
      els.hourlyTimeline.innerHTML = `
        <div class="glass-card empty-state">
          <h3>${isEn ? 'No scheduled blocks for this day' : 'مفيش مواعيد مضافة في اليوم دا'}</h3>
          <p>${isEn ? 'Add blocks here or directly from the Week page.' : 'تقدر تضيف مواعيدك من هنا أو مباشرة من صفحة الأسبوع.'}</p>
          <button type="button" class="btn-glow btn-sm" id="emptyAddBtn">
            <i class="bi bi-plus-lg"></i>
            <span>${isEn ? 'Add Block' : 'إضافة موعد'}</span>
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
              title="${block.done ? (isEn ? 'Mark incomplete' : 'إلغاء علامة الصح') : (isEn ? 'Mark complete' : 'علّم إنك خلصتها')}"
              aria-label="Toggle complete"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path class="check-path" d="M5 12.5L10 17.5L19 7.5"></path>
              </svg>
            </button>

            <div class="block-body">
              <div class="block-meta-line">
                <span class="time-text">${formatTime12Ar(block.start)} — ${formatTime12Ar(block.end)}</span>
                ${isNow ? `<span class="now-pill">${isEn ? 'NOW' : 'الآن'}</span>` : ''}
                ${block.done ? `<span class="done-label">${isEn ? '✓ Done' : '✓ تم'}</span>` : ''}
              </div>

              <h3 class="block-title">
                <span class="block-title-text">${escapeHtml(block.title)}</span>
              </h3>

              ${block.notes ? `<p class="block-notes">${escapeHtml(block.notes)}</p>` : ''}
            </div>

            <div class="block-actions">
              <button type="button" class="card-action-btn" data-action="edit" data-id="${block.id}" title="${isEn ? 'Edit' : 'تعديل'}" aria-label="Edit">
                <i class="bi bi-pencil"></i>
              </button>
              <button type="button" class="card-action-btn delete-btn" data-action="delete" data-id="${block.id}" title="${isEn ? 'Delete' : 'حذف'}" aria-label="Delete">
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
    const isEn = getCurLang() === 'en';
    const tasks = state.days[selectedDayKey].quickTasks || [];
    const done = tasks.filter((t) => t.done).length;
    els.quickTasksCount.textContent = `${done} / ${tasks.length}`;

    if (tasks.length === 0) {
      els.quickTaskList.innerHTML = `<li class="quick-empty">${isEn ? 'No quick tasks added today.' : 'مفيش مهام سريعة مضافة النهاردة.'}</li>`;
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
    const isEn = getCurLang() === 'en';
    const todayKey = getTodayKey(getActiveTz());
    let totalAll = 0;
    let doneAll = 0;

    els.weekAccordion.innerHTML = WEEK_DAYS.map((rawDay) => {
      const day = getDayInfo(rawDay.key);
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
                aria-label="Toggle done"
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
                <button type="button" class="card-action-btn" data-waction="edit" data-wday="${day.key}" data-wid="${b.id}" title="${isEn ? 'Edit' : 'تعديل'}">
                  <i class="bi bi-pencil"></i>
                </button>
                <button type="button" class="card-action-btn delete-btn" data-waction="delete" data-wday="${day.key}" data-wid="${b.id}" title="${isEn ? 'Delete' : 'حذف'}">
                  <i class="bi bi-trash3"></i>
                </button>
              </div>
            </li>
          `).join('')
        : `<li class="quick-empty">${isEn ? 'No blocks on this day — add one above to auto-sync with Today.' : 'مفيش مواعيد في اليوم دا — اكتب أول موعد فوق وهيتحدث في صفحة اليوم تلقائياً.'}</li>`;

      return `
        <article class="glass-card week-day-panel ${isExpanded ? 'expanded' : ''} ${stats.isComplete ? 'is-done' : ''}" data-panel-day="${day.key}">
          <button type="button" class="week-day-header-btn" data-toggle-week-day="${day.key}" aria-expanded="${isExpanded}">
            <div class="week-day-header-left">
              ${isToday ? '<span class="today-dot"></span>' : ''}
              <div>
                <div class="week-day-name">${day.name} ${isToday ? `<span class="week-day-sub">(${isEn ? 'Today' : 'النهاردة'})</span>` : ''}</div>
                <div class="week-day-sub">${sortedBlocks.length} ${isEn ? 'blocks' : 'مواعيد'} • ${formatHoursCompact(stats.totalMinutes)}</div>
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
              <input type="text" name="title" class="glass-input" placeholder="${isEn ? `Add a block for ${day.name} and press Enter...` : `اكتب الحاجة اللي عليك في يوم ${day.name} واضغط Enter...`}" maxlength="100" required />
              <button type="submit" class="btn-glow btn-sm">${isEn ? 'Add' : 'إضافة'}</button>
            </form>

            <ul class="week-items-list">${itemsHtml}</ul>

            <div class="week-day-footer">
              <button type="button" class="ghost-pill-btn" data-waction="full-add" data-wday="${day.key}">
                <i class="bi bi-plus-lg"></i>
                <span>${isEn ? 'Add with notes & end time' : 'إضافة بملاحظات ووقت نهاية'}</span>
              </button>
              <button type="button" class="text-action-btn" data-waction="open-day" data-wday="${day.key}">
                <span>${isEn ? 'Open in Today' : 'فتح في صفحة اليوم'}</span>
                <i class="bi ${isEn ? 'bi-arrow-right' : 'bi-arrow-left'}"></i>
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
    const isEn = getCurLang() === 'en';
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
    els.dietDoneCount.textContent = isEn ? `${done} of ${total} meals` : `${done} من ${total} وجبات`;
    els.dietBarFill.style.width = `${pct}%`;
    els.dietBarFill.classList.toggle('is-complete', isComplete);

    const totalProtein = meals.reduce((s, m) => s + (Number(m.protein) || 0), 0);
    const doneProtein = meals.filter((m) => m.done).reduce((s, m) => s + (Number(m.protein) || 0), 0);
    const totalCal = meals.reduce((s, m) => s + (Number(m.calories) || 0), 0);
    const doneCal = meals.filter((m) => m.done).reduce((s, m) => s + (Number(m.calories) || 0), 0);

    els.dietProteinVal.textContent = isEn ? `${doneProtein} / ${totalProtein} g` : `${doneProtein} / ${totalProtein} جم`;
    els.dietCaloriesVal.textContent = isEn ? `${doneCal} / ${totalCal} kcal` : `${doneCal} / ${totalCal} سعرة`;

    const water = diet.water || 0;
    els.waterCountBadge.textContent = `${water}/8`;
    els.waterCups.innerHTML = Array.from({ length: 8 }, (_, idx) => {
      const filled = idx < water;
      return `
        <button type="button" class="water-cup ${filled ? 'filled' : ''}" data-cup="${idx + 1}" aria-label="${isEn ? `Cup ${idx + 1}` : `كوب ${idx + 1}`}">
          <i class="bi ${filled ? 'bi-droplet-fill' : 'bi-droplet'}"></i>
        </button>
      `;
    }).join('');

    if (meals.length === 0) {
      els.dietMealsList.innerHTML = `
        <div class="glass-card empty-state">
          <h3>${isEn ? 'Your diet plan is empty' : 'نظامك الغذائي فاضي لسه'}</h3>
          <p>${isEn ? 'Add your daily meals here to track protein and calories separately from daily tasks.' : 'اكتب وجباتك براحتك هنا (الفطار، الغداء، وجبات الجيم) وتابع البروتين والسعرات بعيد عن مهام اليوم.'}</p>
          <button type="button" class="btn-glow btn-sm" id="emptyDietAddBtn">
            <i class="bi bi-plus-lg"></i>
            <span>${isEn ? 'Add First Meal' : 'إضافة أول وجبة'}</span>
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
            meal.protein ? (isEn ? `${meal.protein}g protein` : `${meal.protein} جم بروتين`) : '',
            meal.calories ? (isEn ? `${meal.calories} kcal` : `${meal.calories} سعرة`) : ''
          ].filter(Boolean).join(' • ')}</div>`
        : '';

      return `
        <article class="glass-card diet-meal-card ${meal.done ? 'is-done' : ''}" data-meal-id="${meal.id}">
          <button
            type="button"
            class="check-trigger ${meal.done ? 'checked' : ''}"
            data-maction="toggle"
            data-mid="${meal.id}"
            title="${meal.done ? (isEn ? 'Uncheck' : 'إلغاء علامة الصح') : (isEn ? 'Mark eaten' : 'علّم إنك أكلت الوجبة')}"
            aria-label="Toggle meal"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path class="check-path" d="M5 12.5L10 17.5L19 7.5"></path>
            </svg>
          </button>

          <div class="block-body">
            <div class="block-meta-line">
              ${meal.time ? `<span class="time-text">${formatTime12Ar(meal.time)}</span>` : `<span class="time-text">${isEn ? 'Daily meal' : 'وجبة يومية'}</span>`}
              ${meal.done ? `<span class="done-label">${isEn ? '✓ Eaten' : '✓ أكلتها'}</span>` : ''}
            </div>

            <h3 class="block-title">
              <span class="block-title-text">${escapeHtml(meal.title)}</span>
            </h3>

            ${meal.details ? `<p class="block-notes">${escapeHtml(meal.details)}</p>` : ''}
            ${macroLine}
          </div>

          <div class="block-actions">
            <button type="button" class="card-action-btn" data-maction="edit" data-mid="${meal.id}" title="${isEn ? 'Edit meal' : 'تعديل الوجبة'}" aria-label="Edit meal">
              <i class="bi bi-pencil"></i>
            </button>
            <button type="button" class="card-action-btn delete-btn" data-maction="delete" data-mid="${meal.id}" title="${isEn ? 'Delete meal' : 'حذف الوجبة'}" aria-label="Delete meal">
              <i class="bi bi-trash3"></i>
            </button>
          </div>
        </article>
      `;
    }).join('');
  }

  /* ------------------------------------------------------------------------
     Gemini-Style Multi-Thread AI Food Chat Rendering & Management
     ------------------------------------------------------------------------ */
  function getActiveChatThread() {
    const threads = state.chatThreads || [];
    if (!activeChatId) return null;
    return threads.find((th) => th.id === activeChatId) || null;
  }

  function startNewChat() {
    const isEn = getCurLang() === 'en';
    if (chatSending && chatAbortController) {
      try { chatAbortController.abort(); } catch (_) {}
      chatAbortController = null;
      chatSending = false;
      updateChatSendButtonState();
    }
    activeChatId = null;
    if (els.chatInput) els.chatInput.value = '';
    clearChatAttachment();
    if (els.chatHistoryPanel) els.chatHistoryPanel.classList.add('hidden');
    renderNutritionChat();
    els.chatInput?.focus();
    showToast(isEn ? 'New chat ready ✓' : 'تم فتح محادثة جديدة ✓', { variant: 'emerald' });
  }

  function openChatThread(threadId) {
    activeChatId = threadId;
    if (els.chatHistoryPanel) els.chatHistoryPanel.classList.add('hidden');
    renderNutritionChat();
  }

  function deleteChatThread(threadId) {
    const target = (state.chatThreads || []).find((th) => th.id === threadId);
    if (!target) return;
    const isEn = getCurLang() === 'en';
    askConfirmDelete({
      title: isEn ? 'Delete Conversation' : 'حذف المحادثة',
      message: isEn ? `Delete conversation "${target.title}"?` : `هل أنت متأكد من حذف محادثة «${target.title}»؟`,
      onConfirm: () => {
        state.chatThreads = (state.chatThreads || []).filter((th) => th.id !== threadId);
        if (activeChatId === threadId) {
          activeChatId = state.chatThreads[0] ? state.chatThreads[0].id : null;
        }
        const cur = getActiveChatThread();
        state.nutritionChat = cur ? cur.messages : [];
        persist();
        renderNutritionChat();
        showToast(isEn ? 'Conversation deleted' : 'تم حذف المحادثة');
      }
    });
  }

  function renderChatHistoryList() {
    const threads = state.chatThreads || [];
    const isEn = getCurLang() === 'en';
    if (els.chatThreadsCount) els.chatThreadsCount.textContent = String(threads.length);
    if (!els.chatThreadsList) return;

    if (threads.length === 0) {
      els.chatThreadsList.innerHTML = `<li class="quick-empty">${isEn ? 'No saved conversations yet.' : 'مفيش محادثات سابقة محفوظة لسه.'}</li>`;
      return;
    }

    els.chatThreadsList.innerHTML = threads.map((th) => {
      const isAct = th.id === activeChatId;
      const count = (th.messages || []).length;
      return `
        <li class="chat-thread-row ${isAct ? 'active' : ''}">
          <button type="button" class="chat-thread-open" data-chat-open="${th.id}">
            <strong>${escapeHtml(th.title)}</strong>
            <small>${count} ${isEn ? 'messages' : 'رسائل'}</small>
          </button>
          <button type="button" class="card-action-btn delete-btn" data-chat-del="${th.id}" aria-label="حذف">
            <i class="bi bi-trash3"></i>
          </button>
        </li>
      `;
    }).join('');
  }

  function renderNutritionChat() {
    if (!els.chatMessages) return;
    const isEn = getCurLang() === 'en';
    const thread = getActiveChatThread();
    const msgs = thread ? (thread.messages || []) : [];

    if (els.activeChatTitle) {
      els.activeChatTitle.textContent = thread ? thread.title : (isEn ? 'New Chat' : 'محادثة جديدة');
    }
    renderChatHistoryList();

    const masterName = (state.settings && state.settings.masterName) || 'Kareem';
    const welcomeText = I18n ? I18n.t(getCurLang(), 'chat_welcome') : 'أهلاً يا ماستر!';
    const welcomeHtml = `
      <div class="chat-welcome-hero">
        <span class="chat-welcome-spark"><i class="bi bi-stars"></i></span>
        <h2>${isEn ? `Hello Master ${escapeHtml(masterName)}` : `أهلاً يا ماستر ${escapeHtml(masterName)}`}</h2>
        <p>${escapeHtml(welcomeText)}</p>
      </div>
    `;

    if (els.chatQuickPrompts) {
      els.chatQuickPrompts.classList.toggle('hidden', msgs.length > 0);
    }

    const listHtml = msgs.map((m) => {
      const mealCardHtml = m.meal ? `
        <div class="chat-meal-card">
          <h4 class="chat-meal-title">${escapeHtml(m.meal.title)}</h4>
          <div class="chat-meal-macros">
            <div class="chat-macro-pill"><strong class="mono">${m.meal.calories}</strong><small>${isEn ? 'kcal' : 'سعرة'}</small></div>
            <div class="chat-macro-pill"><strong class="mono emerald-text">${m.meal.protein}${isEn ? 'g' : ' جم'}</strong><small>${isEn ? 'Protein' : 'بروتين'}</small></div>
            <div class="chat-macro-pill"><strong class="mono">${m.meal.carbs}${isEn ? 'g' : ' جم'}</strong><small>${isEn ? 'Carbs' : 'كارب'}</small></div>
            <div class="chat-macro-pill"><strong class="mono">${m.meal.fat}${isEn ? 'g' : ' جم'}</strong><small>${isEn ? 'Fat' : 'دهون'}</small></div>
          </div>
          ${Array.isArray(m.meal.items) && m.meal.items.length ? `
            <ul class="chat-meal-items">
              ${m.meal.items.map((it) => `<li><span>${escapeHtml(it.name)}${it.portion ? ` (${escapeHtml(it.portion)})` : ''}</span><span class="mono">${it.calories} ${isEn ? 'kcal' : 'سعرة'}</span></li>`).join('')}
            </ul>
          ` : ''}
          <button type="button" class="btn-glow btn-sm" data-chat-add-meal="${m.id}">
            <i class="bi bi-plus-circle"></i>
            <span>${isEn ? 'Add to Diet Plan' : 'إضافة للنظام الغذائي'}</span>
          </button>
        </div>
      ` : '';

      const schedCardHtml = Array.isArray(m.scheduleItems) && m.scheduleItems.length ? `
        <div class="chat-action-card">
          <h4><i class="bi bi-calendar-check"></i><span>${isEn ? 'Suggested Schedule Blocks' : 'مواعيد مقترحة لجدولك'}</span></h4>
          <ul class="chat-meal-items">
            ${m.scheduleItems.map((it) => `<li><span>${escapeHtml(it.title)}${it.day ? ` (${escapeHtml(getDayInfo(it.day).name)})` : ''}</span><span class="mono">${formatTime12Ar(it.start)} — ${formatTime12Ar(it.end)}</span></li>`).join('')}
          </ul>
          <button type="button" class="btn-glow btn-sm" data-chat-add-schedule="${m.id}">
            <i class="bi bi-plus-circle"></i>
            <span>${isEn ? 'Add to Schedule' : 'إضافة للجدول'}</span>
          </button>
        </div>
      ` : '';

      const goalCardHtml = m.goal && m.goal.title ? `
        <div class="chat-action-card">
          <h4><i class="bi bi-bullseye"></i><span>${escapeHtml(m.goal.title)}</span></h4>
          <p class="chat-bubble-text" style="font-size:12.5px;color:var(--text-muted)">${m.goal.scope === 'yearly' ? (isEn ? 'Yearly Goal' : 'هدف سنوي') : (isEn ? 'Monthly Goal' : 'هدف شهري')}${m.goal.notes ? ` • ${escapeHtml(m.goal.notes)}` : ''}</p>
          <button type="button" class="btn-glow btn-sm" data-chat-add-goal="${m.id}">
            <i class="bi bi-plus-circle"></i>
            <span>${isEn ? 'Add to Goals' : 'إضافة لصفحة الأهداف'}</span>
          </button>
        </div>
      ` : '';

      const calCardHtml = m.calendarEvent && m.calendarEvent.title ? `
        <div class="chat-action-card">
          <h4><i class="bi bi-calendar-event"></i><span>${escapeHtml(m.calendarEvent.title)}</span></h4>
          <p class="chat-bubble-text" style="font-size:12.5px;color:var(--text-muted)">${formatGregDateAr(m.calendarEvent.date)}${m.calendarEvent.repeatYearly ? (isEn ? ' • Repeats yearly' : ' • يتكرر كل سنة') : ''}</p>
          <button type="button" class="btn-glow btn-sm" data-chat-add-cal="${m.id}">
            <i class="bi bi-plus-circle"></i>
            <span>${isEn ? 'Add to Calendar' : 'إضافة للتقويم'}</span>
          </button>
        </div>
      ` : '';

      return `
        <div class="chat-bubble ${m.role}">
          <div class="chat-bubble-head">
            <i class="bi ${m.role === 'user' ? 'bi-person' : 'bi-stars'}"></i>
            <span>${m.role === 'user' ? (isEn ? 'You' : 'أنت') : 'Plan AI'}</span>
          </div>
          ${m.thumbUrl ? `<img class="chat-bubble-img" src="${m.thumbUrl}" alt="صورة الوجبة" />` : ''}
          ${m.text ? `<p class="chat-bubble-text">${escapeHtml(m.text)}</p>` : ''}
          ${mealCardHtml}
          ${schedCardHtml}
          ${goalCardHtml}
          ${calCardHtml}
        </div>
      `;
    }).join('');

    const typingHtml = chatSending ? `
      <div class="chat-bubble assistant">
        <div class="chat-bubble-head"><i class="bi bi-stars"></i><span>${isEn ? 'Plan AI — Thinking...' : 'Plan AI — جاري التفكير...'}</span></div>
        <div class="chat-typing-dots"><span></span><span></span><span></span></div>
      </div>
    ` : '';

    els.chatMessages.innerHTML = (msgs.length === 0 ? welcomeHtml : '') + listHtml + typingHtml;
    els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
  }

  /* ------------------------------------------------------------------------
     iPhone-Style Calendar & Annual Occasions Rendering
     ------------------------------------------------------------------------ */
  const CAL_MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const CAL_TYPE_META = {
    occasion: { icon: '⭐', label: 'مناسبة خاصة' },
    birthday: { icon: '🎂', label: 'عيد ميلاد' },
    exam:     { icon: '🎓', label: 'امتحان / دراسة' },
    travel:   { icon: '✈️', label: 'سفر / رحلة' },
    work:     { icon: '📌', label: 'موعد مهم' }
  };

  function formatHijriDateAr(dateObj) {
    try {
      return new Intl.DateTimeFormat('ar-SA-u-ca-islamic', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(dateObj);
    } catch (_) {
      return '';
    }
  }

  function formatGregDateAr(dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    const locale = getCurLang() === 'en' ? 'en-US' : 'ar-EG';
    try {
      return dt.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    } catch (_) {
      return dateStr;
    }
  }

  function getEventsForDate(dateKey) {
    const mmdd = dateKey.slice(5); // MM-DD
    return (state.calendarEvents || []).filter((ev) => {
      if (ev.date === dateKey) return true;
      if (ev.repeatYearly && ev.date.slice(5) === mmdd) return true;
      return false;
    });
  }

  function getDaysUntilEvent(ev, todayKey) {
    const [ty, tm, td] = todayKey.split('-').map(Number);
    const todayUtc = Date.UTC(ty, tm - 1, td);
    const [ey, em, ed] = ev.date.split('-').map(Number);

    let targetUtc = Date.UTC(ey, em - 1, ed);
    if (ev.repeatYearly) {
      targetUtc = Date.UTC(ty, em - 1, ed);
      if (targetUtc < todayUtc) targetUtc = Date.UTC(ty + 1, em - 1, ed);
    }

    return Math.round((targetUtc - todayUtc) / 86400000);
  }

  function renderCalendarPage() {
    if (!els.calMonthGrid) return;
    const nowParts = getNowParts();
    const todayKey = nowParts.dateKey;
    const todayDateObj = new Date(nowParts.year, nowParts.month - 1, nowParts.day);
    if (els.calHeroHijri) els.calHeroHijri.textContent = formatHijriDateAr(todayDateObj) || nowParts.dateStrAr;

    if (els.calMonthPanel) els.calMonthPanel.classList.toggle('hidden', calIsYearView);
    if (els.calYearPanel) els.calYearPanel.classList.toggle('hidden', !calIsYearView);
    if (els.calYearToggleBtn) {
      const isEn = getCurLang() === 'en';
      els.calYearToggleBtn.innerHTML = calIsYearView
        ? `<i class="bi bi-calendar3"></i><span>${isEn ? 'Month' : 'الشهر'}</span>`
        : `<i class="bi bi-grid-3x3-gap"></i><span>${isEn ? 'Year' : 'السنة'}</span>`;
    }

    if (calIsYearView) {
      renderCalendarYearGrid(todayKey);
    } else {
      renderCalendarMonthGrid(todayKey);
      renderSelectedCalDayEvents();
    }

    renderUpcomingOccasions(todayKey);
  }

  function renderCalendarMonthGrid(todayKey) {
    const lang = getCurLang();
    const monthsList = (I18n && I18n.DICT[lang].months) || CAL_MONTHS_AR;
    els.calMonthLabel.textContent = `${monthsList[calViewMonth - 1]} ${calViewYear}`;

    const firstDayJs = new Date(calViewYear, calViewMonth - 1, 1).getDay(); // 0=Sun..6=Sat
    const leadingBlanks = (firstDayJs + 1) % 7; // Saturday = 0
    const daysInMonth = new Date(calViewYear, calViewMonth, 0).getDate();

    const cells = [];
    for (let i = 0; i < leadingBlanks; i++) {
      cells.push('<span class="ios-cal-day empty" aria-hidden="true"></span>');
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const key = `${calViewYear}-${String(calViewMonth).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const evs = getEventsForDate(key);
      const isToday = key === todayKey;
      const isSel = key === calSelectedDate;

      let markerHtml = '<span class="cal-dots-row"></span>';
      if (evs.length) {
        const uniqueIcons = [];
        evs.forEach((ev) => {
          const meta = CAL_TYPE_META[ev.type] || CAL_TYPE_META.occasion;
          if (!uniqueIcons.includes(meta.icon)) uniqueIcons.push(meta.icon);
        });
        const iconsHtml = uniqueIcons
          .slice(0, 2)
          .map((ic) => `<span class="cal-event-mini-icon">${ic}</span>`)
          .join('');
        markerHtml = `<span class="cal-dots-row">${iconsHtml}</span>`;
      }

      cells.push(`
        <button type="button" class="ios-cal-day ${isToday ? 'is-today' : ''} ${isSel ? 'is-selected' : ''}" data-cal-date="${key}">
          <span>${d}</span>
          ${markerHtml}
        </button>
      `);
    }

    els.calMonthGrid.innerHTML = cells.join('');
  }

  function renderCalendarYearGrid(todayKey) {
    if (!els.calYearGrid) return;
    els.calYearNum.textContent = String(calViewYear);
    const nowParts = getNowParts();

    els.calYearGrid.innerHTML = Array.from({ length: 12 }, (_, idx) => {
      const m = idx + 1;
      const firstJs = new Date(calViewYear, m - 1, 1).getDay();
      const blanks = (firstJs + 1) % 7;
      const totalDays = new Date(calViewYear, m, 0).getDate();
      let monthEvCount = 0;
      const dayCells = [];

      for (let b = 0; b < blanks; b++) dayCells.push('<span></span>');
      for (let d = 1; d <= totalDays; d++) {
        const key = `${calViewYear}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const evs = getEventsForDate(key);
        if (evs.length) monthEvCount += evs.length;
        const cls = key === todayKey ? 'is-today' : (evs.length ? 'has-ev' : '');
        dayCells.push(`<span class="ios-mini-day ${cls}">${d}</span>`);
      }

      const isCurMonth = calViewYear === nowParts.year && m === nowParts.month;
      const monthsList = (I18n && I18n.DICT[getCurLang()].months) || CAL_MONTHS_AR;
      return `
        <button type="button" class="ios-mini-month ${isCurMonth ? 'is-current-month' : ''}" data-cal-jump-month="${m}">
          <div class="ios-mini-month-head">
            <strong>${monthsList[idx]}</strong>
            ${monthEvCount ? `<span class="ios-mini-month-count">${monthEvCount}</span>` : ''}
          </div>
          <div class="ios-mini-days">${dayCells.join('')}</div>
        </button>
      `;
    }).join('');
  }

  function renderSelectedCalDayEvents() {
    if (!els.calDayEventsList) return;
    const [y, m, d] = calSelectedDate.split('-').map(Number);
    const dtObj = new Date(y, (m || 1) - 1, d || 1);
    els.calSelectedDayTitle.textContent = formatGregDateAr(calSelectedDate);
    els.calSelectedHijri.textContent = formatHijriDateAr(dtObj);

    const evs = getEventsForDate(calSelectedDate);
    if (evs.length === 0) {
      els.calDayEventsList.innerHTML = '<li class="quick-empty">مفيش مناسبات متسجلة في اليوم دا — اضغط «إضافة لهذا اليوم» لتحديد مناسبة.</li>';
      return;
    }

    els.calDayEventsList.innerHTML = evs.map((ev) => {
      const meta = CAL_TYPE_META[ev.type] || CAL_TYPE_META.occasion;
      return `
        <li class="cal-event-row">
          <div class="cal-event-main">
            <span class="cal-event-badge-icon">${meta.icon}</span>
            <div class="cal-event-info">
              <strong>${escapeHtml(ev.title)}</strong>
              <small>${meta.label}${ev.time ? ` • ${formatTime12Ar(ev.time)}` : ''}${ev.repeatYearly ? ' • يتكرر كل سنة' : ''}</small>
              ${ev.notes ? `<small>${escapeHtml(ev.notes)}</small>` : ''}
            </div>
          </div>
          <div class="nav-actions">
            <button type="button" class="card-action-btn" data-cal-edit="${ev.id}" title="تعديل" aria-label="تعديل">
              <i class="bi bi-pencil"></i>
            </button>
            <button type="button" class="card-action-btn delete-btn" data-cal-del="${ev.id}" title="حذف" aria-label="حذف">
              <i class="bi bi-trash3"></i>
            </button>
          </div>
        </li>
      `;
    }).join('');
  }

  function renderUpcomingOccasions(todayKey) {
    if (!els.calUpcomingList) return;
    const all = state.calendarEvents || [];
    els.calTotalEventsBadge.textContent = `${all.length} مناسبة`;

    const upcoming = all
      .map((ev) => ({ ev, daysLeft: getDaysUntilEvent(ev, todayKey) }))
      .filter((x) => x.daysLeft >= 0)
      .sort((a, b) => a.daysLeft - b.daysLeft)
      .slice(0, 8);

    if (upcoming.length === 0) {
      els.calUpcomingList.innerHTML = '<li class="quick-empty">مفيش مناسبات قادمة لسه — أضف أعياد الميلاد أو الامتحانات أو أي مناسبة في السنة وهيتحسبلك العد التنازلي تلقائياً.</li>';
      return;
    }

    els.calUpcomingList.innerHTML = upcoming.map(({ ev, daysLeft }) => {
      const meta = CAL_TYPE_META[ev.type] || CAL_TYPE_META.occasion;
      const cdText = daysLeft === 0 ? 'النهاردة 🎉' : (daysLeft === 1 ? 'بكرة!' : `باقي ${daysLeft} يوم`);
      return `
        <li class="cal-event-row">
          <button type="button" class="alarm-info-clickable" data-cal-goto="${ev.date}">
            <div class="cal-event-main">
              <span class="cal-event-badge-icon">${meta.icon}</span>
              <div class="cal-event-info">
                <strong>${escapeHtml(ev.title)}</strong>
                <small>${formatGregDateAr(ev.date)}${ev.repeatYearly ? ' • سنوياً' : ''}</small>
              </div>
            </div>
          </button>
          <span class="cal-countdown-pill ${daysLeft <= 1 ? 'is-now' : ''}">${cdText}</span>
        </li>
      `;
    }).join('');
  }

  function openCalEventModal(editId = null, defaultDate = calSelectedDate) {
    if (!els.calEventModal) return;
    els.calEventForm.reset();
    if (editId) {
      const ev = (state.calendarEvents || []).find((e) => e.id === editId);
      if (!ev) return;
      els.calEventModalTitle.textContent = 'تعديل المناسبة';
      els.calEventIdInput.value = ev.id;
      els.calEventTitleInput.value = ev.title;
      els.calEventDateInput.value = ev.date;
      els.calEventTimeInput.value = ev.time || '';
      els.calEventTypeSelect.value = ev.type || 'occasion';
      els.calEventRepeatInput.checked = Boolean(ev.repeatYearly);
      els.calEventNotesInput.value = ev.notes || '';
    } else {
      els.calEventModalTitle.textContent = 'إضافة مناسبة جديدة';
      els.calEventIdInput.value = '';
      els.calEventDateInput.value = defaultDate || getNowParts().dateKey;
      els.calEventTypeSelect.value = 'occasion';
      els.calEventRepeatInput.checked = false;
    }
    openModal(els.calEventModal);
    setTimeout(() => els.calEventTitleInput?.focus(), 50);
  }

  /* ------------------------------------------------------------------------
     Monthly & Yearly Goals + Live Consistency & Streak Engine
     ------------------------------------------------------------------------ */
  function dateKeyOffset(baseDateKey, deltaDays) {
    const [y, m, d] = baseDateKey.split('-').map(Number);
    const dt = new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + deltaDays));
    const yy = dt.getUTCFullYear();
    const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(dt.getUTCDate()).padStart(2, '0');
    return `${yy}-${mm}-${dd}`;
  }

  function computeConsistencyMetrics() {
    recordTodayConsistency();
    const log = state.consistencyLog || {};
    const nowParts = getNowParts();
    const todayDateKey = nowParts.dateKey;

    // 1. Last 7 days activity strip & average
    const last7 = [];
    let activeDays7 = 0;
    let pctSum7 = 0;
    for (let i = 6; i >= 0; i--) {
      const dk = dateKeyOffset(todayDateKey, -i);
      const entry = log[dk];
      const pct = entry ? entry.pct : 0;
      const done = entry ? entry.done : 0;
      if (pct >= 50 || done >= 2) activeDays7 += 1;
      pctSum7 += pct;
      const [yy, mm, dd] = dk.split('-').map(Number);
      const jsDay = new Date(yy, mm - 1, dd).getDay(); // 0=Sun..6=Sat
      const dayIdx = (jsDay + 1) % 7; // Sat=0..Fri=6
      const shortLbl = (I18n && I18n.DICT[getCurLang()].daysShort[dayIdx]) || WEEK_DAYS[dayIdx].short;
      last7.push({ dateKey: dk, label: shortLbl, pct, done, isToday: i === 0 });
    }

    // 2. Consecutive Streak (walking backward from today or yesterday)
    let streak = 0;
    const todayEntry = log[todayDateKey];
    const startOffset = (todayEntry && (todayEntry.pct >= 40 || todayEntry.done >= 1)) ? 0 : 1;
    for (let i = startOffset; i < 120; i++) {
      const dk = dateKeyOffset(todayDateKey, -i);
      const e = log[dk];
      if (e && (e.pct >= 40 || e.done >= 1)) streak += 1;
      else break;
    }

    // 3. Weekly schedule overall % + Goals average progress %
    let weekDone = 0;
    let weekTotal = 0;
    WEEK_DAYS.forEach((d) => {
      const s = getDayStats(d.key);
      weekDone += s.doneItems;
      weekTotal += s.totalItems;
    });
    const weekPct = weekTotal > 0 ? Math.round((weekDone / weekTotal) * 100) : 0;

    const goals = state.goals || [];
    const goalsDone = goals.filter((g) => g.progress >= 100).length;
    const goalsAvg = goals.length > 0
      ? Math.round(goals.reduce((acc, g) => acc + (Number(g.progress) || 0), 0) / goals.length)
      : weekPct;

    const avg7 = Math.round(pctSum7 / 7);
    const consistencyPct = Math.max(0, Math.min(100, Math.round(weekPct * 0.45 + goalsAvg * 0.35 + Math.max(avg7, (activeDays7 / 7) * 100) * 0.2)));

    const isEn = getCurLang() === 'en';
    let grade = 'C';
    let gradeLabel = isEn ? 'Getting Started' : 'بداية الطريق';
    let feedback = isEn
      ? 'Check off your daily blocks and update goal progress to build an unstoppable streak!'
      : 'ابدأ علّم على مواعيدك اليومية وحدّث تقدم أهدافك عشان تبني سلسلة التزام قوية!';

    if (consistencyPct >= 85) {
      grade = 'S';
      gradeLabel = isEn ? 'Legendary Master' : 'مستوى أسطوري';
      feedback = isEn
        ? 'Unstoppable discipline! Your daily execution and goal momentum are elite.'
        : 'التزام أسطوري يا ماستر! استمراريتك في جدولك وأهدافك في أعلى مستوى — كمّل على نفس الإيقاع!';
    } else if (consistencyPct >= 65) {
      grade = 'A';
      gradeLabel = isEn ? 'Strong Consistency' : 'استمرارية ممتازة';
      feedback = isEn
        ? 'Strong rhythm! Keep closing your daily blocks to push into Grade S.'
        : 'أداء ممتاز وثبات واضح! خطوة بسيطة وتدخل المستوى الأسطوري S.';
    } else if (consistencyPct >= 40) {
      grade = 'B';
      gradeLabel = isEn ? 'Solid Progress' : 'تقدم جيد جداً';
      feedback = isEn
        ? 'Good momentum — finish 1–2 more blocks today and move a goal +10% forward.'
        : 'تقدم جميل! قفّل مهمة أو اتنين النهاردة وحرّك أحد أهدافك +10% عشان التقييم يعلى فوراً.';
    }

    return { streak, consistencyPct, grade, gradeLabel, feedback, last7, goalsDone, goalsTotal: goals.length };
  }

  function renderGoalsPage() {
    if (!els.goalsList) return;
    const isEn = getCurLang() === 'en';
    const m = computeConsistencyMetrics();

    if (els.goalsRingFill) {
      const circ = 2 * Math.PI * 76; // 477.52
      const offset = circ * (1 - m.consistencyPct / 100);
      els.goalsRingFill.style.strokeDasharray = String(circ.toFixed(2));
      els.goalsRingFill.style.strokeDashoffset = String(offset.toFixed(2));
      els.goalsRingFill.classList.toggle('is-high', m.consistencyPct >= 65);
    }
    if (els.consistencyGradeLabel) els.consistencyGradeLabel.textContent = m.gradeLabel;
    if (els.goalsStreakVal) {
      els.goalsStreakVal.textContent = isEn
        ? `🔥 ${m.streak} ${m.streak === 1 ? 'day' : 'days'}`
        : `🔥 ${m.streak} ${m.streak === 1 ? 'يوم' : 'أيام'}`;
    }
    if (els.goalsConsistencyPct) els.goalsConsistencyPct.textContent = `${m.consistencyPct}%`;
    if (els.goalsDoneCountVal) els.goalsDoneCountVal.textContent = `${m.goalsDone} / ${m.goalsTotal}`;
    if (els.consistencyFeedbackText) els.consistencyFeedbackText.textContent = m.feedback;

    if (els.activity7dStrip) {
      els.activity7dStrip.innerHTML = m.last7.map((d) => {
        const cls = d.pct >= 60 ? 'is-good' : (d.pct > 0 || d.done > 0 ? 'is-partial' : '');
        return `
          <div class="act-day-pill ${cls}" title="${d.dateKey}: ${d.pct}%">
            <span>${d.label}</span>
            <span class="act-dot"></span>
            <span class="mono" style="font-size:10px">${d.pct}%</span>
          </div>
        `;
      }).join('');
    }

    if (els.goalsFilterPills) {
      els.goalsFilterPills.querySelectorAll('[data-goal-filter]').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.goalFilter === activeGoalFilter);
      });
    }

    const filtered = (state.goals || []).filter((g) => activeGoalFilter === 'all' || g.scope === activeGoalFilter);
    if (filtered.length === 0) {
      els.goalsList.innerHTML = `
        <div class="glass-card empty-state">
          <h3>${isEn ? 'No goals added yet' : 'مفيش أهداف مضافة هنا لسه'}</h3>
          <p>${isEn ? 'Add your monthly or yearly goals — or ask Plan AI to add one for you!' : 'اكتب أهدافك الشهرية والسنوية وتابع نسبة إنجازها هنا — أو اطلب من Plan AI يضيفلك هدف!'}</p>
          <button type="button" class="btn-glow btn-sm" id="emptyGoalAddBtn">
            <i class="bi bi-plus-lg"></i>
            <span>${isEn ? 'Add First Goal' : 'إضافة أول هدف'}</span>
          </button>
        </div>
      `;
      document.getElementById('emptyGoalAddBtn')?.addEventListener('click', () => openGoalModal(null));
      return;
    }

    els.goalsList.innerHTML = filtered.map((g) => {
      const isDone = g.progress >= 100;
      const scopeText = g.scope === 'yearly' ? (isEn ? 'Yearly Goal' : 'هدف سنوي') : (isEn ? 'Monthly Goal' : 'هدف شهري');
      const deadlinePart = g.deadline ? ` • 📅 ${formatGoalDeadlineDetail(g.deadline)}` : '';
      return `
        <article class="glass-card goal-card ${isDone ? 'is-done' : ''}" data-goal-id="${g.id}">
          <div class="goal-card-top">
            <div class="block-body">
              <div class="block-meta-line">
                <span class="goal-scope-pill ${g.scope === 'yearly' ? 'is-yearly' : ''}">${scopeText}</span>
                ${isDone ? `<span class="done-label">${isEn ? '✓ Achieved' : '✓ تم التحقيق'}</span>` : ''}
                ${deadlinePart ? `<span style="font-size:12px;color:var(--text-muted)">${escapeHtml(deadlinePart)}</span>` : ''}
              </div>
              <h3 class="block-title" style="margin-top:6px"><span class="block-title-text">${escapeHtml(g.title)}</span></h3>
              ${g.notes ? `<p class="block-notes">${escapeHtml(g.notes)}</p>` : ''}
            </div>
            <div class="block-actions" style="opacity:1">
              <button type="button" class="card-action-btn" data-gaction="edit" data-gid="${g.id}" title="${isEn ? 'Edit' : 'تعديل'}">
                <i class="bi bi-pencil"></i>
              </button>
              <button type="button" class="card-action-btn delete-btn" data-gaction="delete" data-gid="${g.id}" title="${isEn ? 'Delete' : 'حذف'}">
                <i class="bi bi-trash3"></i>
              </button>
            </div>
          </div>

          <div class="goal-progress-row">
            <strong class="mono ${isDone ? 'emerald-text' : ''}" style="min-width:42px">${g.progress}%</strong>
            <div class="hero-bar-track">
              <div class="hero-bar-fill ${isDone ? 'is-complete' : ''}" style="width:${g.progress}%"></div>
            </div>
            <div class="goal-step-controls">
              <button type="button" class="goal-step-btn" data-gaction="minus" data-gid="${g.id}">-10%</button>
              <button type="button" class="goal-step-btn" data-gaction="plus" data-gid="${g.id}">+10%</button>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  function formatGoalDeadlineDetail(dateStr) {
    if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return '';
    const isEn = getCurLang() === 'en';
    const fullDate = formatGregDateAr(dateStr);
    const todayKey = getNowParts().dateKey;
    const daysLeft = getDaysUntilEvent({ date: dateStr, repeatYearly: false }, todayKey);
    let cd = '';
    if (daysLeft === 0) cd = isEn ? 'Today' : 'النهاردة';
    else if (daysLeft === 1) cd = isEn ? 'Tomorrow' : 'بكرة';
    else if (daysLeft > 1) cd = isEn ? `in ${daysLeft} days` : `باقي ${daysLeft} يوم`;
    else cd = isEn ? `${Math.abs(daysLeft)}d ago` : `منذ ${Math.abs(daysLeft)} يوم`;
    return isEn ? `${fullDate} • ${cd}` : `يوم ${fullDate} • ${cd}`;
  }

  function updateGoalDatePreview() {
    if (!els.goalDateWeekdayPreview || !els.goalDeadlineInput) return;
    const val = els.goalDeadlineInput.value;
    if (els.goalClearDateBtn) els.goalClearDateBtn.classList.toggle('hidden', !val);
    if (!val) {
      els.goalDateWeekdayPreview.classList.add('hidden');
      els.goalDateWeekdayPreview.textContent = '';
      return;
    }
    els.goalDateWeekdayPreview.classList.remove('hidden');
    els.goalDateWeekdayPreview.innerHTML = `<i class="bi bi-calendar-check"></i><span>${escapeHtml(formatGoalDeadlineDetail(val))}</span>`;
  }

  function applyGoalDatePreset(preset) {
    const now = getNowParts();
    let targetKey = now.dateKey;
    if (preset === '7d') {
      targetKey = dateKeyOffset(now.dateKey, 7);
    } else if (preset === '30d') {
      targetKey = dateKeyOffset(now.dateKey, 30);
    } else if (preset === '90d') {
      targetKey = dateKeyOffset(now.dateKey, 90);
    } else if (preset === 'eom') {
      const lastDay = new Date(now.year, now.month, 0).getDate();
      targetKey = `${now.year}-${String(now.month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
    } else if (preset === 'eoy') {
      targetKey = `${now.year}-12-31`;
    }
    if (els.goalDeadlineInput) {
      els.goalDeadlineInput.value = targetKey;
      updateGoalDatePreview();
    }
  }

  function openGoalModal(editId = null) {
    if (!els.goalModal) return;
    const isEn = getCurLang() === 'en';
    els.goalForm.reset();
    if (editId) {
      const g = (state.goals || []).find((item) => item.id === editId);
      if (!g) return;
      els.goalModalTitle.textContent = isEn ? 'Edit Goal' : 'تعديل الهدف';
      els.goalIdInput.value = g.id;
      els.goalScopeSelect.value = g.scope || 'monthly';
      els.goalDeadlineInput.value = g.deadline || '';
      els.goalTitleInput.value = g.title;
      els.goalProgressInput.value = String(g.progress || 0);
      if (els.goalProgressNum) els.goalProgressNum.textContent = `${g.progress || 0}%`;
      els.goalNotesInput.value = g.notes || '';
    } else {
      els.goalModalTitle.textContent = isEn ? 'Add New Goal' : 'إضافة هدف جديد';
      els.goalIdInput.value = '';
      els.goalScopeSelect.value = activeGoalFilter === 'yearly' ? 'yearly' : 'monthly';
      els.goalProgressInput.value = '0';
      if (els.goalProgressNum) els.goalProgressNum.textContent = '0%';
    }
    updateGoalDatePreview();
    openModal(els.goalModal);
    setTimeout(() => els.goalTitleInput?.focus(), 50);
  }

  function handleGoalFormSubmit(e) {
    e.preventDefault();
    const isEn = getCurLang() === 'en';
    const id = els.goalIdInput.value.trim();
    const scope = els.goalScopeSelect.value === 'yearly' ? 'yearly' : 'monthly';
    const deadline = els.goalDeadlineInput.value || '';
    const title = els.goalTitleInput.value.trim();
    const progress = Math.max(0, Math.min(100, Number(els.goalProgressInput.value) || 0));
    const notes = els.goalNotesInput.value.trim();
    if (!title) return;

    if (!Array.isArray(state.goals)) state.goals = [];
    if (id) {
      const idx = state.goals.findIndex((g) => g.id === id);
      if (idx !== -1) {
        state.goals[idx] = { ...state.goals[idx], scope, deadline, title, progress, notes };
        showToast(isEn ? 'Goal updated ✓' : 'تم تحديث الهدف ✓', { variant: 'emerald' });
      }
    } else {
      state.goals.unshift({
        id: uid('goal'),
        scope,
        deadline,
        title,
        progress,
        notes,
        createdAt: new Date().toISOString()
      });
      showToast(isEn ? 'Goal added ✓' : 'تمت إضافة الهدف بنجاح ✓', { variant: 'emerald' });
    }
    persist();
    closeModal(els.goalModal);
    renderGoalsPage();
  }

  function adjustGoalProgress(goalId, delta) {
    const g = (state.goals || []).find((item) => item.id === goalId);
    if (!g) return;
    const isEn = getCurLang() === 'en';
    const prev = g.progress || 0;
    g.progress = Math.max(0, Math.min(100, prev + delta));
    persist();
    renderGoalsPage();
    if (prev < 100 && g.progress === 100) {
      showToast(isEn ? `Goal achieved: ${g.title} 🎉` : `ألف مبروك! حققت هدف «${g.title}» 🎉`, { variant: 'emerald' });
    }
  }

  function deleteGoal(goalId) {
    const target = (state.goals || []).find((g) => g.id === goalId);
    if (!target) return;
    const isEn = getCurLang() === 'en';
    askConfirmDelete({
      title: isEn ? 'Delete Goal' : 'حذف الهدف',
      message: isEn ? `Delete goal "${target.title}"?` : `هل أنت متأكد من حذف هدف «${target.title}»؟`,
      confirmLabel: isEn ? 'Yes, Delete' : 'نعم، احذف',
      onConfirm: () => {
        const idx = state.goals.findIndex((g) => g.id === goalId);
        if (idx === -1) return;
        const [removed] = state.goals.splice(idx, 1);
        persist();
        renderGoalsPage();
        showToast(isEn ? 'Goal deleted' : 'تم حذف الهدف', {
          undoFn: () => {
            state.goals.splice(idx, 0, removed);
            persist();
            renderGoalsPage();
          }
        });
      }
    });
  }

  function renderAll(animateTitle = false) {
    renderMasterIdentity();
    renderHero(animateTitle);
    renderWeekStrip();
    renderTimeline();
    renderQuickTasks();
    renderWeekAccordion();
    renderGoalsPage();
    if (Study) Study.render();
    renderDietPage();
    renderNutritionChat();
    renderCalendarPage();
    renderNotificationStatus();
    renderSoundSelectors();
    renderAlarmsList();
    applyTimerAppearance();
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

  let pendingConfirmAction = null;

  function askConfirmDelete({
    title = 'تأكيد الحذف',
    message = 'هل أنت متأكد من حذف هذا العنصر؟',
    confirmLabel = 'نعم، احذف',
    variant = 'danger',
    iconClass = 'bi-trash3',
    onConfirm
  }) {
    if (!els.confirmDeleteModal) {
      if (window.confirm(message)) onConfirm?.();
      return;
    }
    const isEmerald = variant === 'emerald';
    if (els.confirmDeleteIcon) {
      els.confirmDeleteIcon.classList.toggle('is-emerald', isEmerald);
      els.confirmDeleteIcon.innerHTML = `<i class="bi ${iconClass}"></i>`;
    }
    els.confirmDeleteTitle.textContent = title;
    els.confirmDeleteMsg.textContent = message;
    els.confirmDeleteOkBtn.textContent = confirmLabel;
    els.confirmDeleteOkBtn.className = isEmerald ? 'btn-emerald-pill' : 'btn-danger-pill';
    if (els.confirmDeleteCancelBtn) {
      els.confirmDeleteCancelBtn.textContent = getCurLang() === 'en' ? 'Cancel' : 'إلغاء';
    }
    pendingConfirmAction = onConfirm;
    openModal(els.confirmDeleteModal);
  }

  function closeConfirmDelete() {
    pendingConfirmAction = null;
    if (els.confirmDeleteModal) closeModal(els.confirmDeleteModal);
  }

  function deleteBlock(dayKey, blockId) {
    const blocks = state.days[dayKey].blocks;
    const idx = blocks.findIndex((b) => b.id === blockId);
    if (idx === -1) return;
    const target = blocks[idx];

    askConfirmDelete({
      title: 'حذف المهمة',
      message: `هل أنت متأكد من حذف «${target.title}» من جدول يوم ${getDayInfo(dayKey).name}؟`,
      onConfirm: () => {
        const currentIdx = state.days[dayKey].blocks.findIndex((b) => b.id === blockId);
        if (currentIdx === -1) return;
        const [removed] = state.days[dayKey].blocks.splice(currentIdx, 1);
        persist();
        renderAll(false);

        showToast('تم حذف الموعد', {
          undoFn: () => {
            state.days[dayKey].blocks.splice(currentIdx, 0, removed);
            persist();
            renderAll(false);
          },
          duration: 4000
        });
      }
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
    const target = tasks[idx];

    askConfirmDelete({
      title: 'حذف المهمة',
      message: `هل أنت متأكد من حذف «${target.text}»؟`,
      onConfirm: () => {
        const currentIdx = state.days[selectedDayKey].quickTasks.findIndex((t) => t.id === qid);
        if (currentIdx === -1) return;
        const [removed] = state.days[selectedDayKey].quickTasks.splice(currentIdx, 1);
        persist();
        renderAll(false);
        showToast('تم حذف المهمة', {
          undoFn: () => {
            state.days[selectedDayKey].quickTasks.splice(currentIdx, 0, removed);
            persist();
            renderAll(false);
          },
          duration: 4000
        });
      }
    });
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
    const target = state.diet.meals[idx];

    askConfirmDelete({
      title: 'حذف الوجبة',
      message: `هل أنت متأكد من حذف «${target.title}» من النظام الغذائي؟`,
      onConfirm: () => {
        const currentIdx = state.diet.meals.findIndex((m) => m.id === mealId);
        if (currentIdx === -1) return;
        const [removed] = state.diet.meals.splice(currentIdx, 1);
        persist();
        renderDietPage();

        showToast('تم حذف الوجبة من النظام الغذائي', {
          undoFn: () => {
            state.diet.meals.splice(currentIdx, 0, removed);
            persist();
            renderDietPage();
          },
          duration: 4000
        });
      }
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
     AI Food Chat Handlers (Text + Camera / Photo Upload)
     ------------------------------------------------------------------------ */
  async function handleChatImageAttach(file) {
    if (!file) return;
    try {
      const prepared = await Vision.prepareImage(file);
      pendingChatImage = prepared;
      if (els.chatAttachThumb) els.chatAttachThumb.src = prepared.thumbUrl || prepared.dataUrl;
      if (els.chatAttachBar) els.chatAttachBar.classList.remove('hidden');
      els.chatInput?.focus();
    } catch (err) {
      showToast(err.message || 'تعذر فتح الصورة');
    }
  }

  function clearChatAttachment() {
    pendingChatImage = null;
    if (els.chatAttachBar) els.chatAttachBar.classList.add('hidden');
    if (els.chatAttachThumb) els.chatAttachThumb.removeAttribute('src');
    if (els.foodCameraInput) els.foodCameraInput.value = '';
    if (els.foodUploadInput) els.foodUploadInput.value = '';
  }

  function updateChatSendButtonState() {
    if (!els.chatSendBtn) return;
    const isEn = getCurLang() === 'en';
    els.chatSendBtn.classList.toggle('is-stopping', chatSending);
    els.chatSendBtn.disabled = false;
    if (chatSending) {
      els.chatSendBtn.type = 'button';
      els.chatSendBtn.title = isEn ? 'Stop thinking' : 'إيقاف التفكير';
      els.chatSendBtn.setAttribute('aria-label', isEn ? 'Stop thinking' : 'إيقاف التفكير');
      els.chatSendBtn.innerHTML = '<i class="bi bi-stop-fill"></i>';
    } else {
      els.chatSendBtn.type = 'submit';
      els.chatSendBtn.title = isEn ? 'Send' : 'إرسال';
      els.chatSendBtn.setAttribute('aria-label', isEn ? 'Send' : 'إرسال');
      els.chatSendBtn.innerHTML = '<i class="bi bi-arrow-up"></i>';
    }
  }

  function stopNutritionChatGeneration() {
    if (!chatSending) return;
    const isEn = getCurLang() === 'en';
    if (chatAbortController) {
      try { chatAbortController.abort(); } catch (_) {}
      chatAbortController = null;
    }
    chatSending = false;
    updateChatSendButtonState();
    renderNutritionChat();
    showToast(isEn ? 'Stopped thinking' : 'تم إيقاف التفكير');
  }

  function toggleChatVoiceInput() {
    const isEn = getCurLang() === 'en';
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      showToast(isEn ? 'Voice input is not supported in this browser' : 'التسجيل الصوتي غير مدعوم في هذا المتصفح — جرّب Chrome أو Safari');
      return;
    }

    if (isVoiceListening && speechRecognition) {
      try { speechRecognition.stop(); } catch (_) {}
      return;
    }

    try {
      speechRecognition = new SR();
      speechRecognition.lang = isEn ? 'en-US' : 'ar-EG';
      speechRecognition.interimResults = true;
      speechRecognition.continuous = false;

      speechRecognition.onstart = () => {
        isVoiceListening = true;
        els.chatVoiceBtn?.classList.add('is-listening');
        showToast(isEn ? 'Listening... speak now 🎤' : 'اسمعك الآن... اتكلم 🎤', { duration: 2200 });
      };

      speechRecognition.onresult = (event) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        if (els.chatInput) els.chatInput.value = transcript.trim();
      };

      speechRecognition.onerror = () => {
        isVoiceListening = false;
        els.chatVoiceBtn?.classList.remove('is-listening');
      };

      speechRecognition.onend = () => {
        isVoiceListening = false;
        els.chatVoiceBtn?.classList.remove('is-listening');
        els.chatInput?.focus();
      };

      speechRecognition.start();
    } catch (_) {
      isVoiceListening = false;
      els.chatVoiceBtn?.classList.remove('is-listening');
    }
  }

  async function sendNutritionChatMessage(overrideText = null) {
    if (chatSending) return;
    const text = (overrideText !== null ? overrideText : (els.chatInput?.value || '')).trim();
    const attached = pendingChatImage;
    if (!text && !attached) return;

    if (els.chatInput && overrideText === null) els.chatInput.value = '';
    clearChatAttachment();

    const userMsg = {
      id: uid('msg'),
      role: 'user',
      text: text || (getCurLang() === 'en' ? 'Analyze this photo' : 'حلل الصورة دي واحسبلي السعرات لو فيها أكل'),
      thumbUrl: attached ? attached.thumbUrl : '',
      meal: null,
      source: 'local',
      createdAt: new Date().toISOString()
    };

    if (!Array.isArray(state.chatThreads)) state.chatThreads = [];
    let thread = getActiveChatThread();
    if (!thread) {
      thread = {
        id: uid('chat'),
        title: (userMsg.text || 'صورة وجبة').slice(0, 44),
        updatedAt: new Date().toISOString(),
        messages: []
      };
      state.chatThreads.unshift(thread);
      state.chatThreads = state.chatThreads.slice(0, 25);
      activeChatId = thread.id;
    }

    thread.messages = [...(thread.messages || []), userMsg].slice(-30);
    thread.updatedAt = new Date().toISOString();
    state.nutritionChat = thread.messages;

    chatAbortController = new AbortController();
    const myController = chatAbortController;
    chatSending = true;
    updateChatSendButtonState();
    persist();
    renderNutritionChat();

    try {
      let response = null;
      if (Cloud && navigator.onLine) {
        try {
          response = await Cloud.chatWithCloudAi({
            text: userMsg.text,
            image: attached,
            history: thread.messages.slice(0, -1),
            todayDate: getNowParts().dateKey,
            signal: myController.signal
          });
          if (myController.signal.aborted) return;
          renderMasterIdentity();
        } catch (err) {
          if (myController.signal.aborted || err?.name === 'AbortError') return;
          response = null;
        }
      }

      if (myController.signal.aborted) return;

      if (!response) {
        await new Promise((r) => setTimeout(r, 420));
        if (myController.signal.aborted) return;
        response = Vision.chatLocally({ text: userMsg.text, image: attached });
      }

      if (myController.signal.aborted) return;

      const aiMsg = {
        id: uid('msg'),
        role: 'assistant',
        text: response.reply,
        thumbUrl: '',
        meal: response.meal || null,
        scheduleItems: response.scheduleItems || null,
        goal: response.goal || null,
        calendarEvent: response.calendarEvent || null,
        source: response.source || 'local',
        createdAt: new Date().toISOString()
      };

      thread.messages = [...thread.messages, aiMsg].slice(-30);
      thread.updatedAt = new Date().toISOString();
      state.nutritionChat = thread.messages;
      persist();
    } catch (err) {
      if (myController.signal.aborted || err?.name === 'AbortError') return;
      const fallback = Vision.chatLocally({ text: userMsg.text, image: attached });
      thread.messages = [
        ...thread.messages,
        {
          id: uid('msg'),
          role: 'assistant',
          text: fallback.reply,
          thumbUrl: '',
          meal: fallback.meal || null,
          source: 'local',
          createdAt: new Date().toISOString()
        }
      ].slice(-30);
      state.nutritionChat = thread.messages;
      persist();
    } finally {
      if (chatAbortController === myController) {
        chatAbortController = null;
        chatSending = false;
        updateChatSendButtonState();
        renderNutritionChat();
      }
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

  function syncNavHeightVar() {
    if (!els.navbar) return;
    const h = Math.ceil(els.navbar.getBoundingClientRect().height);
    if (h > 0) document.documentElement.style.setProperty('--nav-h', `${h}px`);
  }

  function switchView(view) {
    activeView = view;
    const isCalChat = view === 'calories';
    document.documentElement.classList.toggle('view-calories', isCalChat);
    document.body.classList.toggle('view-calories', isCalChat);
    syncNavHeightVar();
    if (isCalChat) window.scrollTo(0, 0);
    els.viewDayBtn.classList.toggle('active', view === 'day');
    els.viewWeekBtn.classList.toggle('active', view === 'week');
    els.viewGoalsBtn?.classList.toggle('active', view === 'goals');
    els.viewStudyBtn?.classList.toggle('active', view === 'study');
    els.viewDietBtn.classList.toggle('active', view === 'diet');
    els.viewCaloriesBtn.classList.toggle('active', view === 'calories');
    els.viewClockBtn.classList.toggle('active', view === 'clock');
    els.viewCalendarBtn?.classList.toggle('active', view === 'calendar');
    els.settingsBtn.classList.toggle('active', view === 'settings');

    els.dayView.classList.toggle('hidden', view !== 'day');
    els.weekView.classList.toggle('hidden', view !== 'week');
    els.goalsView?.classList.toggle('hidden', view !== 'goals');
    els.studyView?.classList.toggle('hidden', view !== 'study');
    els.dietView.classList.toggle('hidden', view !== 'diet');
    els.caloriesView.classList.toggle('hidden', view !== 'calories');
    els.clockView.classList.toggle('hidden', view !== 'clock');
    if (els.calendarView) els.calendarView.classList.toggle('hidden', view !== 'calendar');
    if (els.settingsView) els.settingsView.classList.toggle('hidden', view !== 'settings');

    if (view === 'week') renderWeekAccordion();
    if (view === 'goals') renderGoalsPage();
    if (view === 'study' && Study) Study.render();
    if (view === 'day') renderAll(false);
    if (view === 'diet') renderDietPage();
    if (view === 'calories') renderNutritionChat();
    if (view === 'calendar') renderCalendarPage();
    if (view === 'clock') {
      switchClockSubtab(activeClockTab);
      renderStopwatchUI();
    }
    if (view === 'settings') {
      renderMasterIdentity();
      renderSoundSelectors();
    }
  }

  /* ------------------------------------------------------------------------
     Event Bindings
     ------------------------------------------------------------------------ */
  function bindEvents() {
    window.addEventListener('resize', syncNavHeightVar, { passive: true });
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      els.navbar.classList.toggle('scrolled', y > 20);
      els.backToTopBtn.classList.toggle('visible', y > 260);
    }, { passive: true });

    els.backToTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    // Main Navigation
    els.viewDayBtn.addEventListener('click', () => switchView('day'));
    els.viewWeekBtn.addEventListener('click', () => switchView('week'));
    els.viewGoalsBtn?.addEventListener('click', () => switchView('goals'));
    els.viewStudyBtn?.addEventListener('click', () => switchView('study'));
    els.viewDietBtn.addEventListener('click', () => switchView('diet'));
    els.viewCaloriesBtn.addEventListener('click', () => switchView('calories'));
    els.viewClockBtn.addEventListener('click', () => switchView('clock'));

    // Goals & Consistency Events
    els.goalsFilterPills?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-goal-filter]');
      if (!btn) return;
      activeGoalFilter = btn.dataset.goalFilter || 'all';
      renderGoalsPage();
    });
    els.addGoalBtn?.addEventListener('click', () => openGoalModal(null));
    els.goalForm?.addEventListener('submit', handleGoalFormSubmit);
    els.goalDatePresets?.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-date-preset]');
      if (!chip) return;
      applyGoalDatePreset(chip.dataset.datePreset);
    });
    els.goalDeadlineInput?.addEventListener('change', updateGoalDatePreview);
    els.goalDeadlineInput?.addEventListener('input', updateGoalDatePreview);
    els.goalClearDateBtn?.addEventListener('click', () => {
      if (els.goalDeadlineInput) els.goalDeadlineInput.value = '';
      updateGoalDatePreview();
    });
    els.goalProgressInput?.addEventListener('input', () => {
      if (els.goalProgressNum) els.goalProgressNum.textContent = `${els.goalProgressInput.value}%`;
    });
    els.goalsList?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-gaction]');
      if (!btn) return;
      const { gaction, gid } = btn.dataset;
      if (gaction === 'plus') adjustGoalProgress(gid, 10);
      else if (gaction === 'minus') adjustGoalProgress(gid, -10);
      else if (gaction === 'edit') openGoalModal(gid);
      else if (gaction === 'delete') deleteGoal(gid);
    });
    els.viewCalendarBtn?.addEventListener('click', () => {
      switchView('calendar');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Clock Gear Icon -> Timezone Modal
    els.clockTzGearBtn?.addEventListener('click', () => {
      renderSoundSelectors();
      openModal(els.timezoneModal);
    });

    // Timezone Switcher (Travel Freedom!)
    els.clockTimezoneSelect?.addEventListener('change', () => {
      state.settings.timezone = els.clockTimezoneSelect.value || 'auto';
      persist();
      populateTimezoneSelect();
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

    // Alarms: Notification Permission + iPhone Wheel + Custom Sounds
    els.requestNotifBtn?.addEventListener('click', handleNotificationAction);
    els.testNotifBtn?.addEventListener('click', handleNotificationAction);
    els.settingsRequestNotifBtn?.addEventListener('click', handleNotificationAction);

    document.querySelectorAll('.wheel-step-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        stepWheel(btn.dataset.wheel, Number(btn.dataset.dir) || 1);
      });
    });

    els.alarmDaysPills?.addEventListener('click', (e) => {
      const chip = e.target.closest('.alarm-day-chip');
      if (!chip) return;
      chip.classList.toggle('active');
      const selectedDays = getSelectedAlarmDaysFromForm();
      if (selectedDays.length > 0) {
        if (els.alarmDateInput) els.alarmDateInput.value = '';
        if (els.alarmClearDateBtn) els.alarmClearDateBtn.classList.add('hidden');
        if (els.alarmRepeatInput) els.alarmRepeatInput.checked = false;
      }
    });

    els.alarmDateInput?.addEventListener('change', () => {
      const hasVal = Boolean(els.alarmDateInput.value);
      if (els.alarmClearDateBtn) els.alarmClearDateBtn.classList.toggle('hidden', !hasVal);
      if (hasVal) {
        setAlarmDaysInForm([]);
        if (els.alarmRepeatInput) els.alarmRepeatInput.checked = false;
      }
    });

    els.alarmClearDateBtn?.addEventListener('click', () => {
      if (els.alarmDateInput) els.alarmDateInput.value = '';
      els.alarmClearDateBtn.classList.add('hidden');
    });

    els.alarmRepeatInput?.addEventListener('change', () => {
      if (els.alarmRepeatInput.checked) {
        setAlarmDaysInForm([]);
        if (els.alarmDateInput) els.alarmDateInput.value = '';
        if (els.alarmClearDateBtn) els.alarmClearDateBtn.classList.add('hidden');
      }
    });

    els.alarmCancelEditBtn?.addEventListener('click', resetAlarmForm);

    els.alarmForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const isEn = getCurLang() === 'en';
      const time24 = getWheelTime24();
      const label = els.alarmLabelInput.value.trim() || (isEn ? 'Alarm' : 'منبه');
      const sound = 'default';
      const date = (els.alarmDateInput && els.alarmDateInput.value) || '';
      const days = date ? [] : getSelectedAlarmDaysFromForm();
      const repeatDaily = !date && days.length === 0 && els.alarmRepeatInput.checked;
      const schedObj = { date, days, repeatDaily };
      const schedSummary = formatAlarmScheduleMeta(schedObj);

      if (editingAlarmId) {
        const idx = state.alarms.findIndex((a) => a.id === editingAlarmId);
        if (idx !== -1) {
          state.alarms[idx] = {
            ...state.alarms[idx],
            time: time24,
            label,
            sound,
            date,
            days,
            repeatDaily,
            enabled: true,
            snoozeUntilTime: '',
            lastFiredKey: ''
          };
          showToast(isEn ? `Alarm updated (${formatTime12Ar(time24)} • ${schedSummary}) ✓` : `تم تحديث المنبه (${formatTime12Ar(time24)} • ${schedSummary}) ✓`, { variant: 'emerald' });
        }
      } else {
        state.alarms.push({
          id: uid('alm'),
          time: time24,
          label,
          sound,
          date,
          days,
          repeatDaily,
          enabled: true,
          lastFiredKey: ''
        });
        showToast(isEn ? `Alarm set (${formatTime12Ar(time24)} • ${schedSummary}) ✓` : `تم ضبط المنبه (${formatTime12Ar(time24)} • ${schedSummary}) ✓`, { variant: 'emerald' });
      }

      persist();
      resetAlarmForm();
      updateLiveClocks();
    });

    els.alarmList?.addEventListener('click', (e) => {
      const toggleBtn = e.target.closest('[data-alarm-toggle]');
      if (toggleBtn) {
        const alarm = state.alarms.find((a) => a.id === toggleBtn.dataset.alarmToggle);
        if (alarm) {
          alarm.enabled = !alarm.enabled;
          alarm.snoozeUntilTime = '';
          alarm.lastFiredKey = '';
          persist();
          renderAlarmsList();
          updateLiveClocks();
        }
        return;
      }

      const delBtn = e.target.closest('[data-alarm-del]');
      if (delBtn) {
        const alarmId = delBtn.dataset.alarmDel;
        const target = state.alarms.find((a) => a.id === alarmId);
        if (target) {
          askConfirmDelete({
            title: 'حذف المنبه',
            message: `هل أنت متأكد من حذف منبه ${formatTime12Ar(target.time)} (${target.label || 'منبه'})؟`,
            onConfirm: () => {
              const idx = state.alarms.findIndex((a) => a.id === alarmId);
              if (idx === -1) return;
              const [removed] = state.alarms.splice(idx, 1);
              if (editingAlarmId === removed.id) resetAlarmForm();
              persist();
              renderAlarmsList();
              updateLiveClocks();
              showToast('تم حذف المنبه', {
                undoFn: () => {
                  state.alarms.splice(idx, 0, removed);
                  persist();
                  renderAlarmsList();
                  updateLiveClocks();
                }
              });
            }
          });
        }
        return;
      }

      const editBtn = e.target.closest('[data-alarm-edit]');
      if (editBtn) startEditAlarm(editBtn.dataset.alarmEdit);
    });

    // Sound Selector & Custom Audio Upload (Lives inside Clock Settings Gear Modal)
    els.defaultAlarmSoundSelect?.addEventListener('change', () => {
      state.settings.alarmSound = els.defaultAlarmSoundSelect.value || 'radar';
      persist();
      renderSoundSelectors();
      renderAlarmsList();
      const isEn = getCurLang() === 'en';
      showToast(isEn ? `Ringtone updated ✓` : `تم تغيير النغمة إلى: ${getToneLabel(state.settings.alarmSound)}`, { variant: 'emerald' });
    });

    els.previewDefaultToneBtn?.addEventListener('click', () => toggleTonePreview(state.settings.alarmSound || 'radar'));

    els.customAlarmAudioInput?.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) handleCustomAudioUpload(file);
      e.target.value = '';
    });

    els.removeCustomToneBtn?.addEventListener('click', handleRemoveCustomAudio);

    // Per-Timer Style Running Sound Toggle & Preview (Inside Clock Settings Modal + Quick 1-Click Mute)
    els.clockSoundToggleBtn?.addEventListener('click', toggleTimerSoundQuick);

    els.timerSoundToggle?.addEventListener('change', (e) => {
      const enabled = Boolean(e.target.checked);
      state.settings.timerSoundEnabled = enabled;
      persist();
      renderSoundSelectors();
      if (Study && Study.syncThemeAndTimerStyle) Study.syncThemeAndTimerStyle();
      syncActiveTimerAudio();
      const isEn = getCurLang() === 'en';
      showToast(
        enabled
          ? (isEn ? 'Timer running sounds enabled ✓' : 'تم تشغيل أصوات التايمر أثناء العد ✓')
          : (isEn ? 'Timer running sounds muted' : 'تم كتم أصوات التايمر أثناء العد'),
        { variant: enabled ? 'emerald' : 'default' }
      );
    });

    els.timerSoundVolumeRange?.addEventListener('input', (e) => {
      const volPct = Math.max(15, Math.min(100, Number(e.target.value) || 72));
      state.settings.timerSoundVolume = volPct;
      if (els.timerSoundVolumeVal) els.timerSoundVolumeVal.textContent = `${volPct}%`;
      if (Effects.setTimerSoundVolume) Effects.setTimerSoundVolume(volPct / 100);
    });

    els.timerSoundVolumeRange?.addEventListener('change', () => {
      persist();
      if (Effects.previewTimerStyleSound) {
        Effects.previewTimerStyleSound(state.settings.timerStyle || 'batman');
      }
    });

    els.timerSoundPreviewPills?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-preview-timer]');
      if (!btn) return;
      if (Effects.setTimerSoundVolume) {
        Effects.setTimerSoundVolume((Number(state.settings.timerSoundVolume) || 72) / 100);
      }
      if (Effects.previewTimerStyleSound) {
        Effects.previewTimerStyleSound(btn.dataset.previewTimer);
      }
    });

    els.alarmSnoozeBtn?.addEventListener('click', snoozeActiveAlarm);

    // Timer Curated Themes & Fullscreen Focus Mode
    els.timerStylePills?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-timer-style]');
      if (!btn) return;
      state.settings.timerStyle = btn.dataset.timerStyle;
      persist();
      applyTimerAppearance();
      renderTimerUI();
      if (Study && Study.syncThemeAndTimerStyle) Study.syncThemeAndTimerStyle();
      syncActiveTimerAudio();
    });

    els.timerFocusBtn?.addEventListener('click', () => setTimerFullscreen(true));
    els.timerFocusExitBtn?.addEventListener('click', () => setTimerFullscreen(false));
    els.timerFocusToggleBtn?.addEventListener('click', toggleTimer);
    els.timerFocusResetBtn?.addEventListener('click', resetTimer);

    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement && timerFullscreen) {
        setTimerFullscreen(false);
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        syncWakeLock();
        updateLiveClocks();
      }
    });

    // Timer & Stopwatch
    function applyClockDurationSec(totalSec) {
      const clamped = Math.max(10, Math.min(23 * 3600 + 59 * 60 + 59, Math.round(totalSec)));
      els.timerHoursInput.value = Math.floor(clamped / 3600);
      els.timerMinsInput.value = Math.floor((clamped % 3600) / 60);
      els.timerSecsInput.value = clamped % 60;
      els.timerPresets?.querySelectorAll('[data-sec]').forEach((c) => {
        c.classList.toggle('active', Number(c.dataset.sec) === clamped);
      });
      resetTimer();
    }

    els.timerPresets.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-sec]');
      if (!btn) return;
      applyClockDurationSec(Number(btn.dataset.sec) || 300);
    });

    document.getElementById('timerMinus5Btn')?.addEventListener('click', () => {
      const cur = (Number(els.timerHoursInput.value) || 0) * 3600 + (Number(els.timerMinsInput.value) || 0) * 60 + (Number(els.timerSecsInput.value) || 0);
      applyClockDurationSec(Math.max(60, cur - 300));
    });

    document.getElementById('timerPlus5Btn')?.addEventListener('click', () => {
      const cur = (Number(els.timerHoursInput.value) || 0) * 3600 + (Number(els.timerMinsInput.value) || 0) * 60 + (Number(els.timerSecsInput.value) || 0);
      applyClockDurationSec(cur + 300);
    });

    document.getElementById('timerCustomToggleBtn')?.addEventListener('click', (e) => {
      const drawer = document.getElementById('timerCustomDrawer');
      if (!drawer) return;
      const open = drawer.classList.toggle('hidden') === false;
      e.currentTarget.classList.toggle('active', open);
    });

    document.getElementById('timerCustomDrawer')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-clock-step]');
      if (!btn) return;
      const unit = btn.dataset.clockStep;
      const dir = Number(btn.dataset.dir) || 0;
      const curH = Number(els.timerHoursInput.value) || 0;
      const curM = Number(els.timerMinsInput.value) || 0;
      const curS = Number(els.timerSecsInput.value) || 0;
      let nextH = curH, nextM = curM, nextS = curS;
      if (unit === 'h') nextH = Math.max(0, Math.min(23, curH + dir));
      if (unit === 'm') nextM = (curM + dir + 60) % 60;
      if (unit === 's') nextS = (curS + dir * 5 + 60) % 60;
      applyClockDurationSec(nextH * 3600 + nextM * 60 + nextS);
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

    // AI Food Chat Events
    els.openCameraBtn?.addEventListener('click', () => els.foodCameraInput?.click());
    els.openUploadBtn?.addEventListener('click', () => els.foodUploadInput?.click());
    els.chatVoiceBtn?.addEventListener('click', toggleChatVoiceInput);
    els.chatClearAttachBtn?.addEventListener('click', clearChatAttachment);

    els.foodCameraInput?.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) handleChatImageAttach(e.target.files[0]);
      e.target.value = '';
    });

    els.foodUploadInput?.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) handleChatImageAttach(e.target.files[0]);
      e.target.value = '';
    });

    els.chatForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (chatSending) {
        stopNutritionChatGeneration();
      } else {
        sendNutritionChatMessage();
      }
    });

    els.chatSendBtn?.addEventListener('click', (e) => {
      if (chatSending) {
        e.preventDefault();
        stopNutritionChatGeneration();
      }
    });

    els.chatQuickPrompts?.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-prompt]');
      if (!chip) return;
      sendNutritionChatMessage(chip.dataset.prompt);
    });

    els.chatMessages?.addEventListener('click', (e) => {
      const cur = getActiveChatThread();
      const isEn = getCurLang() === 'en';

      const addMealBtn = e.target.closest('[data-chat-add-meal]');
      if (addMealBtn) {
        const msg = cur ? (cur.messages || []).find((m) => m.id === addMealBtn.dataset.chatAddMeal) : null;
        if (msg && msg.meal) {
          const m = msg.meal;
          askConfirmDelete({
            title: isEn ? 'Add Meal to Diet Plan?' : 'تأكيد إضافة الوجبة',
            message: isEn
              ? `Add "${m.title}" (${m.calories || 0} kcal • ${m.protein || 0}g protein) to your Diet Plan?`
              : `هل تريد إضافة «${m.title}» (${m.calories || 0} سعرة • ${m.protein || 0} جم بروتين) إلى نظامك الغذائي؟`,
            confirmLabel: isEn ? 'Yes, Add Meal' : 'نعم، أضفها',
            variant: 'emerald',
            iconClass: 'bi-plus-circle-fill',
            onConfirm: () => addScannedMealToDiet(m)
          });
        }
        return;
      }

      const addSchedBtn = e.target.closest('[data-chat-add-schedule]');
      if (addSchedBtn) {
        const msg = cur ? (cur.messages || []).find((m) => m.id === addSchedBtn.dataset.chatAddSchedule) : null;
        if (msg && Array.isArray(msg.scheduleItems) && msg.scheduleItems.length) {
          askConfirmDelete({
            title: isEn ? 'Add to Schedule?' : 'تأكيد الإضافة للجدول',
            message: isEn
              ? `Add ${msg.scheduleItems.length} scheduled block(s) directly to your timetable?`
              : `هل تريد إضافة ${msg.scheduleItems.length} موعد/مواعيد مباشرة إلى جدولك؟`,
            confirmLabel: isEn ? 'Yes, Add Blocks' : 'نعم، أضفها للجدول',
            variant: 'emerald',
            iconClass: 'bi-calendar-plus',
            onConfirm: () => {
              const fallbackDay = selectedDayKey || getTodayKey(getActiveTz());
              msg.scheduleItems.forEach((it) => {
                const dk = (it.day && state.days[it.day]) ? it.day : fallbackDay;
                state.days[dk].blocks.push({
                  id: uid('blk'),
                  start: it.start || '09:00',
                  end: it.end || '10:00',
                  title: it.title,
                  notes: it.notes || '',
                  done: false
                });
              });
              persist();
              renderAll(false);
              showToast(isEn ? 'Added to your schedule ✓' : 'تمت إضافة المواعيد لجدولك ✓', { variant: 'emerald' });
            }
          });
        }
        return;
      }

      const addGoalBtn = e.target.closest('[data-chat-add-goal]');
      if (addGoalBtn) {
        const msg = cur ? (cur.messages || []).find((m) => m.id === addGoalBtn.dataset.chatAddGoal) : null;
        if (msg && msg.goal && msg.goal.title) {
          const g = msg.goal;
          askConfirmDelete({
            title: isEn ? 'Add to Goals?' : 'تأكيد إضافة الهدف',
            message: isEn ? `Add "${g.title}" to your Goals page?` : `هل تريد إضافة هدف «${g.title}» إلى صفحة الأهداف؟`,
            confirmLabel: isEn ? 'Yes, Add Goal' : 'نعم، أضفه',
            variant: 'emerald',
            iconClass: 'bi-bullseye',
            onConfirm: () => {
              if (!Array.isArray(state.goals)) state.goals = [];
              state.goals.unshift({
                id: uid('goal'),
                scope: g.scope === 'yearly' ? 'yearly' : 'monthly',
                title: g.title,
                notes: g.notes || '',
                progress: 0,
                deadline: g.deadline || '',
                createdAt: new Date().toISOString()
              });
              persist();
              renderGoalsPage();
              showToast(isEn ? 'Goal added ✓' : 'تمت إضافة الهدف لصفحة الأهداف ✓', { variant: 'emerald' });
            }
          });
        }
        return;
      }

      const addCalBtn = e.target.closest('[data-chat-add-cal]');
      if (addCalBtn) {
        const msg = cur ? (cur.messages || []).find((m) => m.id === addCalBtn.dataset.chatAddCal) : null;
        if (msg && msg.calendarEvent && msg.calendarEvent.title) {
          const ev = msg.calendarEvent;
          askConfirmDelete({
            title: isEn ? 'Add to Calendar?' : 'تأكيد الإضافة للتقويم',
            message: isEn ? `Add "${ev.title}" on ${ev.date} to your Calendar?` : `هل تريد إضافة مناسبة «${ev.title}» بتاريخ ${ev.date} للتقويم؟`,
            confirmLabel: isEn ? 'Yes, Add Event' : 'نعم، أضفها',
            variant: 'emerald',
            iconClass: 'bi-calendar-heart',
            onConfirm: () => {
              if (!Array.isArray(state.calendarEvents)) state.calendarEvents = [];
              state.calendarEvents.push({
                id: uid('cal'),
                title: ev.title,
                date: ev.date,
                type: ev.type || 'occasion',
                repeatYearly: Boolean(ev.repeatYearly),
                time: '',
                notes: ''
              });
              persist();
              renderCalendarPage();
              showToast(isEn ? 'Added to Calendar ✓' : 'تمت إضافة المناسبة للتقويم ✓', { variant: 'emerald' });
            }
          });
        }
      }
    });

    // Gemini-Style Chat History & New Chat Events
    els.newChatBtn?.addEventListener('click', startNewChat);
    els.chatHistoryToggleBtn?.addEventListener('click', () => {
      renderChatHistoryList();
      els.chatHistoryPanel?.classList.toggle('hidden');
    });
    els.closeChatHistoryBtn?.addEventListener('click', () => {
      els.chatHistoryPanel?.classList.add('hidden');
    });
    els.chatThreadsList?.addEventListener('click', (e) => {
      const openBtn = e.target.closest('[data-chat-open]');
      if (openBtn) {
        openChatThread(openBtn.dataset.chatOpen);
        return;
      }
      const delBtn = e.target.closest('[data-chat-del]');
      if (delBtn) deleteChatThread(delBtn.dataset.chatDel);
    });

    // Language & App Theme Switchers in General Settings
    els.langTogglePills?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-lang]');
      if (!btn) return;
      state.settings.language = btn.dataset.lang === 'en' ? 'en' : 'ar';
      persist();
      populateTimezoneSelect();
      updateLiveClocks();
      renderAll(false);
      showToast(state.settings.language === 'en' ? 'Switched to English ✓' : 'تم التحويل إلى العربية ✓', { variant: 'emerald' });
    });

    els.appThemesGrid?.addEventListener('click', (e) => {
      const tile = e.target.closest('[data-app-theme]');
      if (!tile) return;
      state.settings.appTheme = tile.dataset.appTheme;
      persist();
      applyAppTheme();
      const name = tile.querySelector('strong')?.textContent || tile.dataset.appTheme;
      showToast(getCurLang() === 'en' ? `Theme changed to ${name} ✓` : `تم تغيير الثيم إلى: ${name} ✓`, { variant: 'emerald' });
    });

    // iPhone-Style Calendar & Annual Occasions Events
    els.calTodayBtn?.addEventListener('click', () => {
      const now = getNowParts();
      calViewYear = now.year;
      calViewMonth = now.month;
      calSelectedDate = now.dateKey;
      calIsYearView = false;
      renderCalendarPage();
    });

    els.calYearToggleBtn?.addEventListener('click', () => {
      calIsYearView = !calIsYearView;
      renderCalendarPage();
    });

    els.calMonthTitleBtn?.addEventListener('click', () => {
      calIsYearView = true;
      renderCalendarPage();
    });

    els.calPrevMonthBtn?.addEventListener('click', () => {
      calViewMonth -= 1;
      if (calViewMonth < 1) { calViewMonth = 12; calViewYear -= 1; }
      renderCalendarPage();
    });

    els.calNextMonthBtn?.addEventListener('click', () => {
      calViewMonth += 1;
      if (calViewMonth > 12) { calViewMonth = 1; calViewYear += 1; }
      renderCalendarPage();
    });

    els.calPrevYearBtn?.addEventListener('click', () => { calViewYear -= 1; renderCalendarPage(); });
    els.calNextYearBtn?.addEventListener('click', () => { calViewYear += 1; renderCalendarPage(); });

    els.calMonthGrid?.addEventListener('click', (e) => {
      const cell = e.target.closest('[data-cal-date]');
      if (!cell) return;
      calSelectedDate = cell.dataset.calDate;
      renderCalendarPage();
    });

    els.calYearGrid?.addEventListener('click', (e) => {
      const mBtn = e.target.closest('[data-cal-jump-month]');
      if (!mBtn) return;
      calViewMonth = Number(mBtn.dataset.calJumpMonth) || 1;
      calIsYearView = false;
      renderCalendarPage();
    });

    els.calAddEventBtn?.addEventListener('click', () => openCalEventModal(null, calSelectedDate));
    els.calAddForSelectedBtn?.addEventListener('click', () => openCalEventModal(null, calSelectedDate));

    els.calEventForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = els.calEventIdInput.value.trim();
      const title = els.calEventTitleInput.value.trim();
      const date = els.calEventDateInput.value;
      const time = els.calEventTimeInput.value || '';
      const type = els.calEventTypeSelect.value || 'occasion';
      const repeatYearly = els.calEventRepeatInput.checked;
      const notes = els.calEventNotesInput.value.trim();
      if (!title || !date) return;

      if (id) {
        const idx = state.calendarEvents.findIndex((ev) => ev.id === id);
        if (idx !== -1) {
          state.calendarEvents[idx] = { ...state.calendarEvents[idx], title, date, time, type, repeatYearly, notes };
          showToast('تم تحديث المناسبة ✓', { variant: 'emerald' });
        }
      } else {
        state.calendarEvents.push({ id: uid('cal'), title, date, time, type, repeatYearly, notes });
        showToast('تمت إضافة المناسبة للتقويم ✓', { variant: 'emerald' });
      }

      calSelectedDate = date;
      const [y, m] = date.split('-').map(Number);
      calViewYear = y;
      calViewMonth = m;
      calIsYearView = false;
      persist();
      closeModal(els.calEventModal);
      renderCalendarPage();
    });

    els.calDayEventsList?.addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-cal-edit]');
      if (editBtn) {
        openCalEventModal(editBtn.dataset.calEdit);
        return;
      }
      const delBtn = e.target.closest('[data-cal-del]');
      if (delBtn) {
        const evId = delBtn.dataset.calDel;
        const target = state.calendarEvents.find((ev) => ev.id === evId);
        if (!target) return;
        askConfirmDelete({
          title: 'حذف المناسبة',
          message: `هل أنت متأكد من حذف «${target.title}» من التقويم؟`,
          onConfirm: () => {
            const idx = state.calendarEvents.findIndex((ev) => ev.id === evId);
            if (idx === -1) return;
            const [removed] = state.calendarEvents.splice(idx, 1);
            persist();
            renderCalendarPage();
            showToast('تم حذف المناسبة', {
              undoFn: () => {
                state.calendarEvents.splice(idx, 0, removed);
                persist();
                renderCalendarPage();
              }
            });
          }
        });
      }
    });

    els.calUpcomingList?.addEventListener('click', (e) => {
      const goBtn = e.target.closest('[data-cal-goto]');
      if (!goBtn) return;
      const dt = goBtn.dataset.calGoto;
      const [y, m] = dt.split('-').map(Number);
      calViewYear = y;
      calViewMonth = m;
      calSelectedDate = dt;
      calIsYearView = false;
      renderCalendarPage();
    });

    els.calSearchInput?.addEventListener('input', () => {
      const q = els.calSearchInput.value.trim().toLowerCase();
      if (!q) {
        els.calSearchResults?.classList.add('hidden');
        return;
      }
      const matches = (state.calendarEvents || []).filter((ev) =>
        ev.title.toLowerCase().includes(q) || ev.date.includes(q) || (ev.notes || '').toLowerCase().includes(q)
      );
      els.calSearchResults?.classList.remove('hidden');
      if (matches.length === 0) {
        els.calSearchResults.innerHTML = '<p class="quick-empty" style="margin:0">مفيش مناسبات مطابقة للبحث.</p>';
        return;
      }
      els.calSearchResults.innerHTML = `<ul class="cal-events-list">${matches.map((ev) => {
        const meta = CAL_TYPE_META[ev.type] || CAL_TYPE_META.occasion;
        return `
          <li class="cal-event-row">
            <button type="button" class="alarm-info-clickable" data-cal-goto="${ev.date}">
              <strong>${meta.icon} ${escapeHtml(ev.title)}</strong>
              <small style="display:block;color:var(--text-muted)">${formatGregDateAr(ev.date)}</small>
            </button>
          </li>
        `;
      }).join('')}</ul>`;
    });

    els.calSearchResults?.addEventListener('click', (e) => {
      const goBtn = e.target.closest('[data-cal-goto]');
      if (!goBtn) return;
      const dt = goBtn.dataset.calGoto;
      const [y, m] = dt.split('-').map(Number);
      calViewYear = y;
      calViewMonth = m;
      calSelectedDate = dt;
      calIsYearView = false;
      els.calSearchInput.value = '';
      els.calSearchResults.classList.add('hidden');
      renderCalendarPage();
    });

    // Full-Page Settings View Navigation & Forms
    els.settingsBtn.addEventListener('click', () => {
      const next = activeView === 'settings' ? 'day' : 'settings';
      switchView(next);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    els.settingsBackBtn?.addEventListener('click', () => {
      switchView('day');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    els.blockForm.addEventListener('submit', handleBlockFormSubmit);

    els.identityForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = els.masterNameInput.value.trim();
      if (!val) return;
      state.settings.masterName = val;
      persist();
      renderMasterIdentity();
      els.masterNameInput.blur();
      switchView('day');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast(`WELCOME MASTER ${val}`, { variant: 'emerald' });
    });

    els.copySyncKeyBtn?.addEventListener('click', async () => {
      if (!Cloud) return;
      const key = Cloud.getSyncKey();
      try {
        await navigator.clipboard.writeText(key);
        showToast('تم نسخ كود المزامنة — الصقه في جهازك التاني للربط ✓', { variant: 'emerald' });
      } catch (_) {
        els.syncKeyDisplay?.select();
        document.execCommand('copy');
        showToast('تم نسخ كود المزامنة ✓', { variant: 'emerald' });
      }
    });

    els.syncNowBtn?.addEventListener('click', async () => {
      if (!Cloud) return;
      const res = await Cloud.pushToCloudNow(state);
      if (res.ok) showToast('تمت المزامنة مع قاعدة البيانات السحابية ✓', { variant: 'emerald' });
      else showToast('تعذر الاتصال بالسحابة — بياناتك محفوظة محلياً');
    });

    els.linkSyncForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!Cloud) return;
      const raw = els.linkSyncInput.value.trim();
      if (!raw) return;
      try {
        Cloud.setSyncKey(raw);
        renderCloudStatus('syncing');
        const pulled = await Cloud.pullFromCloud();
        if (pulled.ok && pulled.exists && pulled.payload) {
          state = sanitizeData(pulled.payload);
          applyAutoRollover(state);
          persist(true);
          populateTimezoneSelect();
          activeChatId = (state.chatThreads && state.chatThreads[0]) ? state.chatThreads[0].id : null;
          renderAll(true);
          updateLiveClocks();
          els.linkSyncInput.value = '';
          showToast('تم ربط الجهاز واسترجاع بياناتك من السحابة ✓', { variant: 'emerald' });
        } else if (pulled.ok) {
          await Cloud.pushToCloudNow(state);
          els.linkSyncInput.value = '';
          showToast('تم ربط الكود وحفظ بياناتك الحالية في السحابة ✓', { variant: 'emerald' });
        } else {
          showToast('تعذر الاتصال بالسحابة حالياً');
        }
      } catch (err) {
        showToast(err.message || 'كود المزامنة غير صالح');
      }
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
          switchView('day');
          window.scrollTo({ top: 0, behavior: 'smooth' });
          activeChatId = (state.chatThreads && state.chatThreads[0]) ? state.chatThreads[0].id : null;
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
      askConfirmDelete({
        title: 'مسح جميع البيانات',
        message: 'هل أنت متأكد من مسح كل المواعيد والوجبات والمنبهات والبدء من الصفر؟ (سيتم الاحتفاظ باسمك وإعداداتك)',
        confirmLabel: 'نعم، امسح الكل',
        onConfirm: () => {
          const keepSettings = { ...state.settings };
          state = createEmptyWeek();
          state.settings = keepSettings;
          persist();
          switchView('day');
          window.scrollTo({ top: 0, behavior: 'smooth' });
          activeChatId = null;
          renderAll(true);
          showToast('تم مسح الكل — ابدأ من الصفر الآن');
        }
      });
    });

    els.confirmDeleteCancelBtn?.addEventListener('click', closeConfirmDelete);
    els.confirmDeleteOkBtn?.addEventListener('click', () => {
      const fn = pendingConfirmAction;
      closeConfirmDelete();
      if (typeof fn === 'function') fn();
    });

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const modal = document.getElementById(btn.dataset.closeModal);
        if (modal) closeModal(modal);
      });
    });

    [els.blockModal, els.mealModal, els.timezoneModal, els.calEventModal, els.goalModal].forEach((modal) => {
      modal?.addEventListener('click', (e) => {
        if (e.target === modal) closeModal(modal);
      });
    });

    els.confirmDeleteModal?.addEventListener('click', (e) => {
      if (e.target === els.confirmDeleteModal) closeConfirmDelete();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (timerFullscreen) {
          setTimerFullscreen(false);
          return;
        }
        if (els.confirmDeleteModal && !els.confirmDeleteModal.classList.contains('hidden')) {
          closeConfirmDelete();
          return;
        }
        if (!els.alarmRingModal.classList.contains('hidden')) {
          dismissAlarmModal();
          return;
        }
        [els.blockModal, els.mealModal, els.timezoneModal, els.calEventModal, els.goalModal].forEach((m) => {
          if (m && !m.classList.contains('hidden')) closeModal(m);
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
     PWA Registration & Native Install Prompt (Auto First-Visit Banner!)
     ------------------------------------------------------------------------ */
  let deferredInstallPrompt = null;
  const PWA_DISMISS_KEY = 'kareem_pwa_prompt_dismissed_v1';

  function isAppInstalledStandalone() {
    return (
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true
    );
  }

  function hidePwaBanner(rememberDismiss = false) {
    if (els.pwaInstallBanner) els.pwaInstallBanner.classList.add('hidden');
    if (rememberDismiss) {
      try { localStorage.setItem(PWA_DISMISS_KEY, '1'); } catch (_) {}
    }
  }

  function showPwaBannerIfEligible() {
    if (!els.pwaInstallBanner) return;
    if (isAppInstalledStandalone()) return;
    try {
      if (localStorage.getItem(PWA_DISMISS_KEY) === '1') return;
    } catch (_) {}

    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (els.pwaIosSteps) els.pwaIosSteps.classList.toggle('hidden', !isIos);
    if (els.pwaBannerInstallBtn) {
      if (isIos) {
        const isEn = getCurLang() === 'en';
        els.pwaBannerInstallBtn.innerHTML = `<i class="bi bi-check2"></i><span>${isEn ? 'Got it ✓' : 'فهمت، سأثبّته الآن ✓'}</span>`;
      } else {
        const isEn = getCurLang() === 'en';
        els.pwaBannerInstallBtn.innerHTML = `<i class="bi bi-download"></i><span>${isEn ? 'Install App Now' : 'تثبيت التطبيق الآن'}</span>`;
      }
    }
    els.pwaInstallBanner.classList.remove('hidden');
  }

  async function triggerPwaInstallAction() {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      try {
        const choice = await deferredInstallPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') hidePwaBanner(true);
      } catch (_) {}
      deferredInstallPrompt = null;
      return;
    }

    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const isEn = getCurLang() === 'en';
    if (isIos) {
      hidePwaBanner(true);
      showToast(
        isEn
          ? 'On iPhone: tap Share (⬆) in Safari → "Add to Home Screen"'
          : 'للآيفون: اضغط زر المشاركة (⬆) في Safari ثم اختر «إضافة إلى الشاشة الرئيسية»',
        { duration: 5500 }
      );
    } else {
      hidePwaBanner(true);
      showToast(
        isEn
          ? 'Tap the Install icon in your browser address bar or browser menu'
          : 'لتثبيت التطبيق: اضغط أيقونة التثبيت في شريط العنوان أو قائمة المتصفح (⋮ ← تثبيت التطبيق)',
        { duration: 5000 }
      );
    }
  }

  function initPWA() {
    if ('serviceWorker' in navigator && /^https?:$/i.test(window.location.protocol)) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').then((reg) => {
          reg.update().catch(() => {});
        }).catch(() => {});
      });
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      showPwaBannerIfEligible();
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      hidePwaBanner(true);
      showToast(getCurLang() === 'en' ? 'App installed successfully ✓' : 'تم تثبيت التطبيق على جهازك بنجاح ✓', { variant: 'emerald' });
    });

    // Auto-show sleek install guide on first visit (for iPhone Safari & all browsers)
    if (!isAppInstalledStandalone()) {
      setTimeout(() => showPwaBannerIfEligible(), 1100);
    }

    els.pwaBannerCloseBtn?.addEventListener('click', () => hidePwaBanner(true));
    els.pwaBannerLaterBtn?.addEventListener('click', () => hidePwaBanner(true));
    els.pwaBannerInstallBtn?.addEventListener('click', triggerPwaInstallAction);

    if (els.installPwaBtn) {
      els.installPwaBtn.addEventListener('click', triggerPwaInstallAction);
    }
  }

  async function initCloudSync() {
    if (!Cloud) return;
    Cloud.onSyncStatus((status) => renderCloudStatus(status));
    renderCloudStatus('syncing');

    // Check Cloud AI readiness in parallel with DB pull
    Cloud.checkCloudAiStatus().then(() => renderMasterIdentity()).catch(() => {});

    const startSeq = localMutationSeq;
    const pulled = await Cloud.pullFromCloud();
    if (localMutationSeq !== startSeq) {
      // User already changed theme/language/tasks locally before pull finished — push fresh local state instead!
      await Cloud.pushToCloudNow(state);
    } else if (pulled.ok && pulled.exists && pulled.payload) {
      state = sanitizeData(pulled.payload);
      applyAutoRollover(state);
      persist(true);
      populateTimezoneSelect();
      renderAll(false);
      updateLiveClocks();
    } else if (pulled.ok && !pulled.exists) {
      // First time for this vault — seed PostgreSQL immediately
      await Cloud.pushToCloudNow(state);
    }

    window.addEventListener('online', () => {
      Cloud.pushToCloudNow(state);
      Cloud.checkCloudAiStatus().then(() => renderMasterIdentity()).catch(() => {});
    });
  }

  function init() {
    Effects.initAllEffects();
    if (Effects.setTimerSoundVolume) {
      Effects.setTimerSoundVolume((Number(state.settings.timerSoundVolume) || 72) / 100);
    }
    populateTimezoneSelect();
    buildIosWheels();
    buildPixelTomatoSvg();
    bindEvents();
    if (Study) {
      Study.init({
        getState: () => state,
        persist,
        getLang: getCurLang,
        getTodayDateKey: () => getNowParts().dateKey,
        getHeroEmblem: () => HERO_EMBLEMS[(state.settings && state.settings.appTheme) || 'batman'] || HERO_EMBLEMS.batman,
        getCompactDatePill: getCompactEngDatePill,
        buildPixelTomatoInto,
        renderPixelDigitsInto,
        toggleTimerSoundQuick,
        syncActiveTimerAudio,
        onTimerStyleChanged: () => { applyTimerAppearance(); renderTimerUI(); syncActiveTimerAudio(); },
        triggerStudyTimerFinished: (subjectName) => {
          activeRingingAlarm = null;
          const isEn = getCurLang() === 'en';
          const label = subjectName
            ? (isEn ? `Study session complete — ${subjectName}` : `انتهت جلسة مذاكرة ${subjectName}`)
            : (isEn ? 'Study session complete!' : 'انتهت جلسة المذاكرة!');
          els.alarmRingTag.textContent = isEn ? 'Study Timer' : 'مؤقت المذاكرة';
          els.alarmRingTitle.textContent = label;
          els.alarmRingSub.textContent = '00:00';
          if (els.alarmSnoozeBtn) els.alarmSnoozeBtn.classList.add('hidden');
          openModal(els.alarmRingModal);
          const tone = resolveEffectiveTone('default');
          Effects.startAlarmRing(tone, false);
          sendDeviceNotification(`⏳ ${label}`, isEn ? 'Time logged automatically.' : 'تم تسجيل وقت المذاكرة تلقائياً.', 'study-timer-finished');
        },
        showToast,
        openModal,
        closeModal,
        askConfirmDelete,
        onAlarmsChanged: () => { renderAlarmsList(); updateLiveClocks(); },
        onScheduleChanged: () => { renderAll(false); },
        onCalendarChanged: () => { renderCalendarPage(); },
        switchView
      });
    }
    initPWA();
    if (state.chatThreads && state.chatThreads.length > 0 && !activeChatId) {
      activeChatId = state.chatThreads[0].id;
    }
    renderAll(true);
    syncNavHeightVar();
    updateLiveClocks();
    setInterval(updateLiveClocks, 1000);
    initCloudSync();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
