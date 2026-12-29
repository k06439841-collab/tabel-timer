/* ==========================================================================
   BATCOMPUTER PLANNER — Data Layer & LocalStorage Persistence
   - Separate Diet Plan (meals + water) away from Daily Tasks
   - Zero hardcoded/forced categories or tags
   - Saved Timezone support (travel anywhere & switch country clock!)
   © 2026 Kareem Hesham
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'kareem_weekly_planner_v1';

  const WEEK_DAYS = [
    { key: 'sat', name: 'السبت', short: 'سبت', jsDay: 6 },
    { key: 'sun', name: 'الأحد', short: 'أحد', jsDay: 0 },
    { key: 'mon', name: 'الاثنين', short: 'اثنين', jsDay: 1 },
    { key: 'tue', name: 'الثلاثاء', short: 'ثلاثاء', jsDay: 2 },
    { key: 'wed', name: 'الأربعاء', short: 'أربعاء', jsDay: 3 },
    { key: 'thu', name: 'الخميس', short: 'خميس', jsDay: 4 },
    { key: 'fri', name: 'الجمعة', short: 'جمعة', jsDay: 5 }
  ];

  const TIMEZONES = [
    { value: 'auto', label: 'تلقائي — توقيت الجهاز الحالي' },
    { value: 'Africa/Cairo', label: 'مصر — القاهرة' },
    { value: 'Asia/Riyadh', label: 'السعودية — الرياض' },
    { value: 'Asia/Dubai', label: 'الإمارات — دبي' },
    { value: 'Asia/Kuwait', label: 'الكويت' },
    { value: 'Asia/Qatar', label: 'قطر — الدوحة' },
    { value: 'Asia/Amman', label: 'الأردن — عمّان' },
    { value: 'Africa/Casablanca', label: 'المغرب — الدار البيضاء' },
    { value: 'America/New_York', label: 'أمريكا — نيويورك (الساحل الشرقي)' },
    { value: 'America/Chicago', label: 'أمريكا — شيكاغو (الوسط)' },
    { value: 'America/Los_Angeles', label: 'أمريكا — لوس أنجلوس (الساحل الغربي)' },
    { value: 'America/Toronto', label: 'كندا — تورونتو' },
    { value: 'Europe/London', label: 'بريطانيا — لندن' },
    { value: 'Europe/Berlin', label: 'ألمانيا — برلين' },
    { value: 'Europe/Paris', label: 'فرنسا — باريس' },
    { value: 'Europe/Istanbul', label: 'تركيا — إسطنبول' },
    { value: 'Asia/Tokyo', label: 'اليابان — طوكيو' },
    { value: 'Australia/Sydney', label: 'أستراليا — سيدني' }
  ];

  function uid(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function getNowPartsInTimezone(tz) {
    const now = new Date();
    const useTz = tz && tz !== 'auto' ? tz : undefined;
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: useTz,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).formatToParts(now);

      const map = {};
      parts.forEach((p) => { map[p.type] = p.value; });
      const weekdayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      const year = Number(map.year) || now.getFullYear();
      const month = Number(map.month) || (now.getMonth() + 1);
      const day = Number(map.day) || now.getDate();
      const hour24 = Number(map.hour) === 24 ? 0 : Number(map.hour);
      const minute = Number(map.minute) || 0;
      const second = Number(map.second) || 0;
      const jsDay = weekdayMap[map.weekday] !== undefined ? weekdayMap[map.weekday] : now.getDay();
      const dateKey = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

      // Saturday-anchored Egyptian week key (YYYY-MM-DD of the most recent Saturday)
      const daysSinceSat = (jsDay + 1) % 7; // Sat=0, Sun=1, ..., Fri=6
      const satDate = new Date(Date.UTC(year, month - 1, day - daysSinceSat));
      const weekKey = `${satDate.getUTCFullYear()}-${String(satDate.getUTCMonth() + 1).padStart(2, '0')}-${String(satDate.getUTCDate()).padStart(2, '0')}`;

      const dateStrAr = new Intl.DateTimeFormat('ar-EG', {
        timeZone: useTz,
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(now);

      return { year, month, day, hour24, minute, second, jsDay, dateKey, weekKey, dateStrAr };
    } catch (_) {
      const year = now.getFullYear();
      const month = now.getMonth() + 1;
      const day = now.getDate();
      const jsDay = now.getDay();
      const daysSinceSat = (jsDay + 1) % 7;
      const satDate = new Date(Date.UTC(year, month - 1, day - daysSinceSat));
      return {
        year,
        month,
        day,
        hour24: now.getHours(),
        minute: now.getMinutes(),
        second: now.getSeconds(),
        jsDay,
        dateKey: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        weekKey: `${satDate.getUTCFullYear()}-${String(satDate.getUTCMonth() + 1).padStart(2, '0')}-${String(satDate.getUTCDate()).padStart(2, '0')}`,
        dateStrAr: now.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
      };
    }
  }

  function getTodayKey(tz = 'auto') {
    const { jsDay } = getNowPartsInTimezone(tz);
    const found = WEEK_DAYS.find((d) => d.jsDay === jsDay);
    return found ? found.key : 'sat';
  }

  function createEmptyWeek() {
    const days = {};
    WEEK_DAYS.forEach((d) => {
      days[d.key] = {
        blocks: [],
        quickTasks: []
      };
    });
    const nowParts = getNowPartsInTimezone('auto');
    return {
      version: 9,
      meta: {
        lastWeekKey: nowParts.weekKey,
        lastDietDateKey: nowParts.dateKey
      },
      settings: {
        masterName: 'Kareem',
        geminiApiKey: '',
        timezone: 'auto',
        timerStyle: 'batman',
        timerSoundEnabled: true,
        timerSoundVolume: 72,
        alarmSound: 'radar',
        customSoundName: '',
        appTheme: 'batman',
        language: 'ar',
        studentMode: false
      },
      alarms: [],
      calendarEvents: [],
      goals: [],
      consistencyLog: {},
      study: {
        subjects: [],
        sessions: [],
        exams: [],
        todayStudiedMinutes: 0,
        lastStudyDateKey: nowParts.dateKey
      },
      chatThreads: [],
      nutritionChat: [],
      diet: {
        water: 0,
        meals: []
      },
      scannedMeals: [],
      days
    };
  }

  function buildStarterMeals() {
    return [
      {
        id: uid('meal'),
        time: '08:00',
        title: 'الوجبة الأولى — الفطار',
        details: '3 بيضات + 70 جم شوفان باللبن + موزة + قهوة سادة',
        protein: 36,
        calories: 540,
        done: false
      },
      {
        id: uid('meal'),
        time: '13:30',
        title: 'الوجبة الثانية — الغداء',
        details: '200 جم صدور فراخ مشوية + 180 جم رز بسمتي + طبق سلطة',
        protein: 52,
        calories: 680,
        done: false
      },
      {
        id: uid('meal'),
        time: '19:30',
        title: 'الوجبة الثالثة — بعد التمرين',
        details: 'علبة تونة مصفاة أو 180 جم فراخ + بطاطس مشوية + زبادي يوناني',
        protein: 48,
        calories: 590,
        done: false
      },
      {
        id: uid('meal'),
        time: '22:30',
        title: 'الوجبة الرابعة — قبل النوم',
        details: '150 جم جبنة قريش بزيت زيتون + خيار',
        protein: 24,
        calories: 240,
        done: false
      }
    ];
  }

  function buildStarterDay(morningTask, afternoonTask, eveningTask) {
    return [
      {
        id: uid('blk'),
        start: '09:00',
        end: '13:00',
        title: morningTask,
        notes: 'التركيز على أهم مهام اليوم بدون مشتتات',
        done: false
      },
      {
        id: uid('blk'),
        start: '14:30',
        end: '17:00',
        title: afternoonTask,
        notes: 'متابعة التعديلات وتقفيل المطلوب',
        done: false
      },
      {
        id: uid('blk'),
        start: '17:30',
        end: '19:00',
        title: eveningTask,
        notes: 'الالتزام بالتركيز والأداء العالي',
        done: false
      }
    ];
  }

  function createStarterData(existingSettings = null) {
    const data = createEmptyWeek();
    if (existingSettings) {
      data.settings.masterName = existingSettings.masterName || 'Kareem';
      data.settings.geminiApiKey = existingSettings.geminiApiKey || '';
      data.settings.timezone = existingSettings.timezone || 'auto';
      data.settings.timerStyle = existingSettings.timerStyle || 'batman';
      data.settings.timerSoundEnabled = existingSettings.timerSoundEnabled !== false;
      data.settings.timerSoundVolume = Math.max(10, Math.min(100, Number(existingSettings.timerSoundVolume) || 72));
      data.settings.alarmSound = existingSettings.alarmSound || 'radar';
      data.settings.customSoundName = existingSettings.customSoundName || '';
      data.settings.appTheme = existingSettings.appTheme || 'batman';
      data.settings.language = existingSettings.language || 'ar';
    }

    data.diet = {
      water: 0,
      meals: buildStarterMeals()
    };

    data.days.sat = { blocks: buildStarterDay('بداية شغل ومشاريع الأسبوع', 'جلسة مذاكرة وتطبيق عملي', 'تمرين دفع (صدر وكتف وتراي)'), quickTasks: [] };
    data.days.sun = { blocks: buildStarterDay('فترة العمل الأساسية', 'مذاكرة وحل مسائل', 'تمرين سحب (ضهر وباي)'), quickTasks: [] };
    data.days.mon = { blocks: buildStarterDay('العمل على المهام الأساسية', 'تطوير المشروع الشخصي', 'تمرين رجل كامل'), quickTasks: [] };
    data.days.tue = { blocks: buildStarterDay('تقفيل مهام منتصف الأسبوع', 'جلسة مذاكرة مركزة', 'مشي خفيف واستشفاء'), quickTasks: [] };
    data.days.wed = { blocks: buildStarterDay('فترة عمل بتركيز عالي', 'تطوير المهارات والمشاريع', 'تمرين علوي شامل'), quickTasks: [] };
    data.days.thu = { blocks: buildStarterDay('تقفيل مهام الأسبوع', 'مراجعة ما تم إنجازه', 'تمرين سفلي + كارديو'), quickTasks: [] };
    data.days.fri = { blocks: buildStarterDay('راحة ووقت مع العيلة', 'قراءة أو تعلم خفيف', 'تخطيط للأسبوع الجديد'), quickTasks: [] };

    return data;
  }

  function sanitizeData(raw) {
    const base = createEmptyWeek();
    if (!raw || typeof raw !== 'object') return base;

    if (raw.meta && typeof raw.meta === 'object') {
      if (typeof raw.meta.lastWeekKey === 'string' && raw.meta.lastWeekKey) {
        base.meta.lastWeekKey = raw.meta.lastWeekKey;
      }
      if (typeof raw.meta.lastDietDateKey === 'string' && raw.meta.lastDietDateKey) {
        base.meta.lastDietDateKey = raw.meta.lastDietDateKey;
      }
    }

    if (raw.settings && typeof raw.settings === 'object') {
      const name = typeof raw.settings.masterName === 'string' ? raw.settings.masterName.trim().slice(0, 40) : '';
      base.settings.masterName = name || 'Kareem';
      base.settings.geminiApiKey = typeof raw.settings.geminiApiKey === 'string'
        ? raw.settings.geminiApiKey.trim().slice(0, 120)
        : '';
      base.settings.timezone = typeof raw.settings.timezone === 'string' && raw.settings.timezone
        ? raw.settings.timezone
        : 'auto';
      const validStyles = ['batman', 'pixel', 'flip', 'minimal'];
      base.settings.timerStyle = validStyles.includes(raw.settings.timerStyle)
        ? raw.settings.timerStyle
        : (raw.settings.timerStyle === 'ring' ? 'minimal' : 'batman');
      base.settings.timerSoundEnabled = raw.settings.timerSoundEnabled !== false;
      base.settings.timerSoundVolume = Math.max(10, Math.min(100, Number(raw.settings.timerSoundVolume) || 72));
      const validSounds = ['radar', 'classic', 'chime', 'batman', 'custom'];
      base.settings.alarmSound = validSounds.includes(raw.settings.alarmSound) ? raw.settings.alarmSound : 'radar';
      base.settings.customSoundName = typeof raw.settings.customSoundName === 'string'
        ? raw.settings.customSoundName.slice(0, 120)
        : '';
      const validThemes = ['batman', 'light', 'spiderman', 'ironman', 'wonderwoman', 'emerald', 'royal'];
      base.settings.appTheme = validThemes.includes(raw.settings.appTheme) ? raw.settings.appTheme : 'batman';
      base.settings.language = raw.settings.language === 'en' ? 'en' : 'ar';
      base.settings.studentMode = Boolean(raw.settings.studentMode);
    }

    if (Array.isArray(raw.alarms)) {
      const validAlarmSounds = ['default', 'radar', 'classic', 'chime', 'batman', 'custom'];
      const validDayKeys = WEEK_DAYS.map((d) => d.key);
      base.alarms = raw.alarms
        .filter((a) => a && typeof a === 'object' && typeof a.time === 'string' && /^\d{2}:\d{2}$/.test(a.time))
        .slice(0, 30)
        .map((a) => ({
          id: typeof a.id === 'string' && a.id ? a.id : uid('alm'),
          time: a.time,
          label: a.label ? String(a.label).slice(0, 80) : 'منبه',
          enabled: a.enabled !== false,
          repeatDaily: Boolean(a.repeatDaily),
          date: typeof a.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(a.date) ? a.date : '',
          days: Array.isArray(a.days) ? [...new Set(a.days.filter((k) => validDayKeys.includes(k)))] : [],
          sound: validAlarmSounds.includes(a.sound) ? a.sound : 'default',
          snoozeUntilTime: typeof a.snoozeUntilTime === 'string' && /^\d{2}:\d{2}$/.test(a.snoozeUntilTime) ? a.snoozeUntilTime : '',
          lastFiredKey: typeof a.lastFiredKey === 'string' ? a.lastFiredKey : ''
        }));
    }

    if (Array.isArray(raw.calendarEvents)) {
      const validTypes = ['occasion', 'birthday', 'exam', 'travel', 'work'];
      base.calendarEvents = raw.calendarEvents
        .filter((ev) => ev && typeof ev === 'object' && typeof ev.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(ev.date) && ev.title)
        .slice(0, 200)
        .map((ev) => ({
          id: typeof ev.id === 'string' && ev.id ? ev.id : uid('cal'),
          date: ev.date,
          title: String(ev.title).slice(0, 100),
          type: validTypes.includes(ev.type) ? ev.type : 'occasion',
          repeatYearly: Boolean(ev.repeatYearly),
          time: typeof ev.time === 'string' && /^\d{2}:\d{2}$/.test(ev.time) ? ev.time : '',
          notes: ev.notes ? String(ev.notes).slice(0, 300) : ''
        }));
    }

    if (Array.isArray(raw.goals)) {
      base.goals = raw.goals
        .filter((g) => g && typeof g === 'object' && g.title)
        .slice(0, 80)
        .map((g) => ({
          id: typeof g.id === 'string' && g.id ? g.id : uid('goal'),
          scope: g.scope === 'yearly' ? 'yearly' : 'monthly',
          title: String(g.title).slice(0, 120),
          notes: g.notes ? String(g.notes).slice(0, 320) : '',
          progress: Math.max(0, Math.min(100, Math.round(Number(g.progress) || 0))),
          deadline: typeof g.deadline === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(g.deadline) ? g.deadline : '',
          createdAt: g.createdAt || new Date().toISOString()
        }));
    }

    if (raw.study && typeof raw.study === 'object') {
      const validDayKeys = WEEK_DAYS.map((d) => d.key);
      const validColors = ['#38bdf8', '#a855f7', '#22c55e', '#f59e0b', '#f43f5e', '#14b8a6'];
      base.study.todayStudiedMinutes = Math.max(0, Math.round(Number(raw.study.todayStudiedMinutes) || 0));
      base.study.lastStudyDateKey = typeof raw.study.lastStudyDateKey === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.study.lastStudyDateKey)
        ? raw.study.lastStudyDateKey
        : base.meta.lastDietDateKey;

      base.study.subjects = Array.isArray(raw.study.subjects)
        ? raw.study.subjects
            .filter((s) => s && typeof s === 'object' && s.name)
            .slice(0, 40)
            .map((s) => ({
              id: typeof s.id === 'string' && s.id ? s.id : uid('sub'),
              name: String(s.name).trim().slice(0, 80),
              targetHours: Math.max(0.5, Math.min(60, Number(s.targetHours) || 4)),
              studiedMinutes: Math.max(0, Math.round(Number(s.studiedMinutes) || 0)),
              examDate: typeof s.examDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.examDate) ? s.examDate : '',
              notes: s.notes ? String(s.notes).slice(0, 260) : '',
              done: Boolean(s.done),
              chapters: Array.isArray(s.chapters)
                ? s.chapters
                    .filter((ch) => ch && typeof ch === 'object' && ch.title)
                    .slice(0, 80)
                    .map((ch) => ({
                      id: typeof ch.id === 'string' && ch.id ? ch.id : uid('ch'),
                      title: String(ch.title).trim().slice(0, 120),
                      done: Boolean(ch.done)
                    }))
                : []
            }))
        : [];

      base.study.sessions = Array.isArray(raw.study.sessions)
        ? raw.study.sessions
            .filter((ss) => ss && typeof ss === 'object' && typeof ss.time === 'string' && /^\d{2}:\d{2}$/.test(ss.time))
            .slice(0, 60)
            .map((ss) => ({
              id: typeof ss.id === 'string' && ss.id ? ss.id : uid('sts'),
              subjectId: typeof ss.subjectId === 'string' ? ss.subjectId : '',
              time: ss.time,
              durationMin: Math.max(10, Math.min(360, Math.round(Number(ss.durationMin) || 45))),
              repeatDaily: Boolean(ss.repeatDaily),
              days: Array.isArray(ss.days) ? [...new Set(ss.days.filter((k) => validDayKeys.includes(k)))] : [],
              topic: ss.topic ? String(ss.topic).slice(0, 120) : '',
              alarmId: typeof ss.alarmId === 'string' ? ss.alarmId : '',
              enabled: ss.enabled !== false
            }))
        : [];

      base.study.exams = Array.isArray(raw.study.exams)
        ? raw.study.exams
            .filter((ex) => ex && typeof ex === 'object' && ex.title && typeof ex.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(ex.date))
            .slice(0, 60)
            .map((ex) => ({
              id: typeof ex.id === 'string' && ex.id ? ex.id : uid('exm'),
              subjectId: typeof ex.subjectId === 'string' ? ex.subjectId : '',
              title: String(ex.title).trim().slice(0, 100),
              date: ex.date,
              time: typeof ex.time === 'string' && /^\d{2}:\d{2}$/.test(ex.time) ? ex.time : '',
              notes: ex.notes ? String(ex.notes).slice(0, 240) : ''
            }))
        : [];
    }

    if (raw.consistencyLog && typeof raw.consistencyLog === 'object') {
      const entries = Object.entries(raw.consistencyLog)
        .filter(([k, v]) => /^\d{4}-\d{2}-\d{2}$/.test(k) && v && typeof v === 'object')
        .sort(([a], [b]) => b.localeCompare(a))
        .slice(0, 120);
      entries.forEach(([k, v]) => {
        base.consistencyLog[k] = {
          pct: Math.max(0, Math.min(100, Math.round(Number(v.pct) || 0))),
          done: Math.max(0, Math.round(Number(v.done) || 0)),
          total: Math.max(0, Math.round(Number(v.total) || 0))
        };
      });
    }

    if (Array.isArray(raw.nutritionChat)) {
      base.nutritionChat = raw.nutritionChat
        .filter((m) => m && typeof m === 'object' && (m.role === 'user' || m.role === 'assistant'))
        .slice(-30)
        .map((m) => ({
          id: typeof m.id === 'string' && m.id ? m.id : uid('msg'),
          role: m.role,
          text: String(m.text || '').slice(0, 1800),
          thumbUrl: typeof m.thumbUrl === 'string' && m.thumbUrl.startsWith('data:image/') && m.thumbUrl.length < 45000 ? m.thumbUrl : '',
          meal: m.meal && typeof m.meal === 'object' && m.meal.title ? {
            title: String(m.meal.title).slice(0, 120),
            calories: Math.max(0, Math.round(Number(m.meal.calories) || 0)),
            protein: Math.max(0, Math.round(Number(m.meal.protein) || 0)),
            carbs: Math.max(0, Math.round(Number(m.meal.carbs) || 0)),
            fat: Math.max(0, Math.round(Number(m.meal.fat) || 0)),
            items: Array.isArray(m.meal.items) ? m.meal.items.slice(0, 8) : [],
            note: m.meal.note ? String(m.meal.note).slice(0, 260) : '',
            source: m.meal.source === 'ai' ? 'ai' : 'local'
          } : null,
          source: m.source === 'ai' ? 'ai' : 'local',
          createdAt: m.createdAt || new Date().toISOString()
        }));
    }

    if (Array.isArray(raw.chatThreads)) {
      base.chatThreads = raw.chatThreads
        .filter((th) => th && typeof th === 'object' && Array.isArray(th.messages))
        .slice(0, 25)
        .map((th) => ({
          id: typeof th.id === 'string' && th.id ? th.id : uid('chat'),
          title: String(th.title || 'محادثة جديدة').slice(0, 80),
          updatedAt: th.updatedAt || new Date().toISOString(),
          messages: th.messages
            .filter((m) => m && typeof m === 'object' && (m.role === 'user' || m.role === 'assistant'))
            .slice(-30)
            .map((m) => ({
              id: typeof m.id === 'string' && m.id ? m.id : uid('msg'),
              role: m.role,
              text: String(m.text || '').slice(0, 1800),
              thumbUrl: typeof m.thumbUrl === 'string' && m.thumbUrl.startsWith('data:image/') && m.thumbUrl.length < 45000 ? m.thumbUrl : '',
              meal: m.meal && typeof m.meal === 'object' && m.meal.title ? {
                title: String(m.meal.title).slice(0, 120),
                calories: Math.max(0, Math.round(Number(m.meal.calories) || 0)),
                protein: Math.max(0, Math.round(Number(m.meal.protein) || 0)),
                carbs: Math.max(0, Math.round(Number(m.meal.carbs) || 0)),
                fat: Math.max(0, Math.round(Number(m.meal.fat) || 0)),
                items: Array.isArray(m.meal.items) ? m.meal.items.slice(0, 8) : [],
                note: m.meal.note ? String(m.meal.note).slice(0, 260) : '',
                source: m.meal.source === 'ai' ? 'ai' : 'local'
              } : null,
              scheduleItems: Array.isArray(m.scheduleItems) && m.scheduleItems.length ? m.scheduleItems.slice(0, 8) : null,
              goal: m.goal && typeof m.goal === 'object' && m.goal.title ? m.goal : null,
              calendarEvent: m.calendarEvent && typeof m.calendarEvent === 'object' && m.calendarEvent.title ? m.calendarEvent : null,
              source: m.source === 'ai' ? 'ai' : 'local',
              createdAt: m.createdAt || new Date().toISOString()
            }))
        }));
    }

    // Migrate legacy single nutritionChat array into first chatThread automatically
    if (base.chatThreads.length === 0 && base.nutritionChat.length > 0) {
      const firstUser = base.nutritionChat.find((m) => m.role === 'user');
      base.chatThreads.push({
        id: uid('chat'),
        title: firstUser && firstUser.text ? firstUser.text.slice(0, 42) : 'المحادثة السابقة',
        updatedAt: new Date().toISOString(),
        messages: base.nutritionChat
      });
    }

    // Diet plan (if migrating from older version without diet, seed starter meals cleanly!)
    if (raw.diet && typeof raw.diet === 'object') {
      base.diet.water = Number.isFinite(Number(raw.diet.water))
        ? Math.max(0, Math.min(8, Math.round(Number(raw.diet.water))))
        : 0;
      base.diet.meals = Array.isArray(raw.diet.meals)
        ? raw.diet.meals
            .filter((m) => m && typeof m === 'object' && m.title)
            .map((m) => ({
              id: typeof m.id === 'string' && m.id ? m.id : uid('meal'),
              time: typeof m.time === 'string' && /^\d{2}:\d{2}$/.test(m.time) ? m.time : '',
              title: String(m.title).slice(0, 120),
              details: m.details ? String(m.details).slice(0, 400) : '',
              protein: Number.isFinite(Number(m.protein)) && m.protein !== null && m.protein !== '' ? Math.max(0, Number(m.protein)) : null,
              calories: Number.isFinite(Number(m.calories)) && m.calories !== null && m.calories !== '' ? Math.max(0, Number(m.calories)) : null,
              done: Boolean(m.done)
            }))
        : [];
    } else {
      base.diet.meals = buildStarterMeals();
    }

    if (Array.isArray(raw.scannedMeals)) {
      base.scannedMeals = raw.scannedMeals
        .filter((m) => m && typeof m === 'object' && m.title)
        .slice(0, 12)
        .map((m) => ({
          id: typeof m.id === 'string' ? m.id : uid('scan'),
          title: String(m.title).slice(0, 120),
          calories: Math.max(0, Number(m.calories) || 0),
          protein: Math.max(0, Number(m.protein) || 0),
          carbs: Math.max(0, Number(m.carbs) || 0),
          fat: Math.max(0, Number(m.fat) || 0),
          items: Array.isArray(m.items) ? m.items.slice(0, 8) : [],
          note: m.note ? String(m.note).slice(0, 260) : '',
          source: m.source === 'ai' ? 'ai' : 'local',
          createdAt: m.createdAt || new Date().toISOString()
        }));
    }

    if (raw.days && typeof raw.days === 'object') {
      WEEK_DAYS.forEach((d) => {
        const src = raw.days[d.key];
        if (!src || typeof src !== 'object') return;

        const blocks = Array.isArray(src.blocks)
          ? src.blocks
              .filter((b) => b && typeof b === 'object' && b.title)
              // When migrating from v1-v4, keep meals separated in Diet page instead of Day tasks
              .filter((b) => raw.version >= 5 || (b.category !== 'meal' && b.tag !== 'وجبة'))
              .map((b) => ({
                id: typeof b.id === 'string' && b.id ? b.id : uid('blk'),
                start: typeof b.start === 'string' && /^\d{2}:\d{2}$/.test(b.start) ? b.start : '09:00',
                end: typeof b.end === 'string' && /^\d{2}:\d{2}$/.test(b.end) ? b.end : '10:00',
                title: String(b.title).slice(0, 120),
                notes: b.notes ? String(b.notes).slice(0, 400) : '',
                done: Boolean(b.done)
              }))
          : [];

        const quickTasks = Array.isArray(src.quickTasks)
          ? src.quickTasks
              .filter((t) => t && typeof t === 'object' && t.text)
              .map((t) => ({
                id: typeof t.id === 'string' && t.id ? t.id : uid('qt'),
                text: String(t.text).slice(0, 140),
                done: Boolean(t.done)
              }))
          : [];

        base.days[d.key] = { blocks, quickTasks };
      });
    }

    return base;
  }

  /* Automatic Rollover: resets weekly checks when a new Saturday week starts,
     and resets Diet checks/water automatically when a new day starts! */
  function applyAutoRollover(data) {
    const tz = (data.settings && data.settings.timezone) || 'auto';
    const { weekKey, dateKey } = getNowPartsInTimezone(tz);
    let changed = false;

    if (!data.meta) data.meta = { lastWeekKey: weekKey, lastDietDateKey: dateKey };

    if (data.meta.lastWeekKey && data.meta.lastWeekKey !== weekKey) {
      WEEK_DAYS.forEach((d) => {
        (data.days[d.key].blocks || []).forEach((b) => (b.done = false));
        (data.days[d.key].quickTasks || []).forEach((t) => (t.done = false));
      });
      data.meta.lastWeekKey = weekKey;
      changed = true;
    } else if (!data.meta.lastWeekKey) {
      data.meta.lastWeekKey = weekKey;
      changed = true;
    }

    if (data.meta.lastDietDateKey && data.meta.lastDietDateKey !== dateKey) {
      (data.diet.meals || []).forEach((m) => (m.done = false));
      data.diet.water = 0;
      if (data.study) {
        data.study.todayStudiedMinutes = 0;
        data.study.lastStudyDateKey = dateKey;
      }
      data.meta.lastDietDateKey = dateKey;
      changed = true;
    } else if (!data.meta.lastDietDateKey) {
      data.meta.lastDietDateKey = dateKey;
      changed = true;
    }

    if (changed) saveData(data);
    return changed;
  }

  function loadData() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        const starter = createStarterData();
        saveData(starter);
        return starter;
      }
      const data = sanitizeData(JSON.parse(saved));
      applyAutoRollover(data);
      return data;
    } catch (err) {
      return createStarterData();
    }
  }

  function saveData(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (err) {
      return false;
    }
  }

  global.PlannerData = {
    STORAGE_KEY,
    WEEK_DAYS,
    TIMEZONES,
    uid,
    getNowPartsInTimezone,
    getTodayKey,
    applyAutoRollover,
    createEmptyWeek,
    createStarterData,
    sanitizeData,
    loadData,
    saveData
  };
})(window);
