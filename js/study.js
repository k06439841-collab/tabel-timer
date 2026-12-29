/* ==========================================================================
   MASTER PLAN — Student Study Hub Controller (Subjects, Chapters, Pomodoro,
   Linked Study Alarms & Exam Countdowns)
   © 2026 Kareem Hesham
   ========================================================================== */

(function (global) {
  'use strict';

  const RING_CIRC = 2 * Math.PI * 96; // 603.186
  const { WEEK_DAYS, uid } = window.PlannerData;

  let ctx = null;
  let activeSubTab = 'subjects'; // 'subjects' | 'focus' | 'schedule' | 'exams'
  let selectedSubjectColor = '#38bdf8';

  // Study Focus Timer (Pomodoro) state
  let focusTotalSec = 25 * 60;
  let focusRemainingSec = 25 * 60;
  let focusRunning = false;
  let focusEndMs = 0;
  let focusInterval = null;
  let focusSelectedSubjectId = '';

  const $ = (id) => document.getElementById(id);

  function esc(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function ensureStudy(state) {
    if (!state.study || typeof state.study !== 'object') {
      state.study = {
        subjects: [],
        sessions: [],
        exams: [],
        todayStudiedMinutes: 0,
        lastStudyDateKey: ctx ? ctx.getTodayDateKey() : ''
      };
    }
    if (!Array.isArray(state.study.subjects)) state.study.subjects = [];
    if (!Array.isArray(state.study.sessions)) state.study.sessions = [];
    if (!Array.isArray(state.study.exams)) state.study.exams = [];
    return state.study;
  }

  function isEn() {
    return ctx && ctx.getLang() === 'en';
  }

  function formatMinutesShort(mins) {
    const m = Math.max(0, Math.round(Number(mins) || 0));
    if (m < 60) return isEn() ? `${m}m` : `${m} د`;
    const h = Math.floor(m / 60);
    const rem = m % 60;
    if (!rem) return isEn() ? `${h}h` : `${h} س`;
    return isEn() ? `${h}h ${rem}m` : `${h} س ${rem} د`;
  }

  function formatTime12(hhmm) {
    if (!hhmm || !/^\d{2}:\d{2}$/.test(hhmm)) return hhmm || '';
    const [hh, mm] = hhmm.split(':').map(Number);
    const isPm = hh >= 12;
    const h12 = hh % 12 || 12;
    const period = isEn() ? (isPm ? 'PM' : 'AM') : (isPm ? 'م' : 'ص');
    return `${h12}:${String(mm).padStart(2, '0')} ${period}`;
  }

  function addMinutesToTime(hhmm, addMin) {
    const [hh, mm] = (hhmm || '18:00').split(':').map(Number);
    const total = (hh * 60 + mm + (Number(addMin) || 60)) % (24 * 60);
    return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  }

  function daysDiffFromToday(dateStr) {
    if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
    const todayStr = ctx ? ctx.getTodayDateKey() : new Date().toISOString().slice(0, 10);
    const t0 = Date.parse(`${todayStr}T00:00:00Z`);
    const t1 = Date.parse(`${dateStr}T00:00:00Z`);
    if (Number.isNaN(t0) || Number.isNaN(t1)) return null;
    return Math.round((t1 - t0) / 86400000);
  }

  function countdownLabel(diff) {
    if (diff === null) return '';
    if (diff < 0) return isEn() ? 'Passed' : 'انتهى';
    if (diff === 0) return isEn() ? 'Today!' : 'النهاردة!';
    if (diff === 1) return isEn() ? 'Tomorrow' : 'بكرة';
    return isEn() ? `In ${diff}d` : `باقي ${diff} يوم`;
  }

  function getUnifiedExams(study) {
    const items = [];
    (study.exams || []).forEach((ex) => {
      const sub = study.subjects.find((s) => s.id === ex.subjectId);
      items.push({
        id: ex.id,
        isFromSubject: false,
        title: ex.title,
        subjectName: sub ? sub.name : '',
        color: sub ? sub.color : '#f43f5e',
        date: ex.date,
        time: ex.time || '',
        notes: ex.notes || '',
        diff: daysDiffFromToday(ex.date)
      });
    });

    (study.subjects || []).forEach((s) => {
      if (!s.examDate) return;
      const alreadyListed = items.some((x) => x.date === s.examDate && x.subjectName === s.name);
      if (alreadyListed) return;
      items.push({
        id: `sub_exam_${s.id}`,
        subjectId: s.id,
        isFromSubject: true,
        title: isEn() ? `${s.name} Exam` : `امتحان ${s.name}`,
        subjectName: s.name,
        color: s.color || '#38bdf8',
        date: s.examDate,
        time: '',
        notes: s.notes || '',
        diff: daysDiffFromToday(s.examDate)
      });
    });

    return items.sort((a, b) => {
      const da = a.diff === null ? 99999 : (a.diff < 0 ? 50000 - a.diff : a.diff);
      const db = b.diff === null ? 99999 : (b.diff < 0 ? 50000 - b.diff : b.diff);
      return da - db;
    });
  }

  function playStudyChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ac = new AudioCtx();
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const t = ac.currentTime + i * 0.14;
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(t);
        osc.stop(t + 0.3);
      });
      setTimeout(() => { try { ac.close(); } catch {} }, 1000);
    } catch {}
  }

  /* ------------------------------------------------------------------------
     Sync Student Mode Nav Pill (S) & Settings Switch
     ------------------------------------------------------------------------ */
  function syncStudentNav() {
    if (!ctx) return;
    const state = ctx.getState();
    const enabled = Boolean(state.settings && state.settings.studentMode);
    const navBtn = $('viewStudyBtn');
    const toggle = $('studentModeToggle');

    if (navBtn) {
      navBtn.classList.toggle('hidden', !enabled);
      const label = isEn() ? 'Study Hub (Student)' : 'صفحة المذاكرة (طالب)';
      navBtn.setAttribute('title', label);
      navBtn.setAttribute('aria-label', label);
    }
    if (toggle) {
      toggle.checked = enabled;
    }

    // Update weekday chip labels inside Study Session modal when language changes
    const dayPills = $('studySessionDaysPills');
    if (dayPills && window.PlannerI18n) {
      const lang = ctx.getLang();
      const shortNames = window.PlannerI18n.DICT[lang]?.daysShort || window.PlannerI18n.DICT.ar.daysShort;
      dayPills.querySelectorAll('[data-sday]').forEach((chip, idx) => {
        if (shortNames[idx]) chip.textContent = shortNames[idx];
      });
    }
  }

  /* ------------------------------------------------------------------------
     Render Sub-tabs & Complete Study View
     ------------------------------------------------------------------------ */
  function switchSubTab(tab) {
    activeSubTab = tab;
    const subtabs = $('studySubtabs');
    if (subtabs) {
      subtabs.querySelectorAll('[data-study-tab]').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.studyTab === tab);
      });
    }
    $('studySubjectsPanel')?.classList.toggle('hidden', tab !== 'subjects');
    $('studyFocusPanel')?.classList.toggle('hidden', tab !== 'focus');
    $('studySchedulePanel')?.classList.toggle('hidden', tab !== 'schedule');
    $('studyExamsPanel')?.classList.toggle('hidden', tab !== 'exams');
    render();
  }

  function renderStats(study) {
    const subs = study.subjects || [];
    let totalCh = 0;
    let doneCh = 0;
    subs.forEach((s) => {
      totalCh += (s.chapters || []).length;
      doneCh += (s.chapters || []).filter((c) => c.done).length;
    });
    const pct = totalCh > 0 ? Math.round((doneCh / totalCh) * 100) : 0;

    const exams = getUnifiedExams(study).filter((e) => e.diff !== null && e.diff >= 0);
    const nextExam = exams[0];

    if ($('studyStatSubjects')) $('studyStatSubjects').textContent = String(subs.length);
    if ($('studyStatProgress')) $('studyStatProgress').textContent = `${pct}%`;
    if ($('studyStatToday')) $('studyStatToday').textContent = formatMinutesShort(study.todayStudiedMinutes || 0);
    if ($('studyStatExam')) {
      $('studyStatExam').textContent = nextExam
        ? `${nextExam.subjectName || nextExam.title} (${countdownLabel(nextExam.diff)})`
        : '—';
    }
  }

  function renderSubjects(study) {
    const grid = $('studySubjectsGrid');
    if (!grid) return;
    const subs = study.subjects || [];

    if (!subs.length) {
      grid.innerHTML = `
        <div class="glass-card study-empty-card" style="grid-column:1/-1">
          <i class="bi bi-journal-bookmark"></i>
          <strong>${isEn() ? 'No subjects added yet' : 'لسه ما ضفتش أي مادة دراسية'}</strong>
          <p style="margin:0;font-size:.88rem">${isEn() ? 'Add your subjects, split them into chapters, and set study alarms.' : 'ابدأ بإضافة المواد اللي عليك وقسّمها لدروس وشباتر واضبط لها منبهات مذاكرة.'}</p>
          <button type="button" class="btn-glow btn-sm" id="studyEmptyAddSubBtn" style="margin-top:6px">
            <i class="bi bi-plus-lg"></i> ${isEn() ? 'Add First Subject' : 'إضافة أول مادة'}
          </button>
        </div>`;
      $('studyEmptyAddSubBtn')?.addEventListener('click', () => openSubjectModal(null));
      return;
    }

    grid.innerHTML = subs.map((s) => {
      const chapters = s.chapters || [];
      const doneCount = chapters.filter((c) => c.done).length;
      const chPct = chapters.length ? Math.round((doneCount / chapters.length) * 100) : 0;
      const targetMin = (Number(s.targetHours) || 4) * 60;
      const timePct = Math.min(100, Math.round(((s.studiedMinutes || 0) / targetMin) * 100));
      const barPct = chapters.length ? chPct : timePct;
      const examDiff = s.examDate ? daysDiffFromToday(s.examDate) : null;

      return `
        <article class="glass-card study-subject-card" style="--sub-accent:${esc(s.color || '#38bdf8')}">
          <div class="study-sub-head">
            <div class="study-sub-title-wrap">
              <span class="study-sub-dot"></span>
              <h3 class="study-sub-name">${esc(s.name)}</h3>
            </div>
            <div class="d-flex" style="display:flex;gap:6px">
              <button type="button" class="card-action-btn" data-sub-edit="${esc(s.id)}" title="${isEn() ? 'Edit' : 'تعديل'}">
                <i class="bi bi-pencil"></i>
              </button>
              <button type="button" class="card-action-btn delete-btn" data-sub-del="${esc(s.id)}" title="${isEn() ? 'Delete' : 'حذف'}">
                <i class="bi bi-trash3"></i>
              </button>
            </div>
          </div>

          <div class="study-sub-meta-row">
            <span class="study-meta-chip mono">
              <i class="bi bi-clock"></i>
              ${formatMinutesShort(s.studiedMinutes || 0)} / ${s.targetHours}${isEn() ? 'h' : ' س'}
            </span>
            <span class="study-meta-chip mono">
              <i class="bi bi-list-check"></i>
              ${doneCount}/${chapters.length} (${barPct}%)
            </span>
            ${examDiff !== null ? `<span class="study-meta-chip is-exam"><i class="bi bi-mortarboard"></i> ${countdownLabel(examDiff)}</span>` : ''}
          </div>

          <div class="study-bar-track">
            <div class="study-bar-fill" style="width:${barPct}%"></div>
          </div>

          ${s.notes ? `<p style="margin:0;font-size:.82rem;color:var(--text-muted)">${esc(s.notes)}</p>` : ''}

          <ul class="study-chapters-list">
            ${chapters.map((ch) => `
              <li class="study-chapter-item ${ch.done ? 'is-done' : ''}">
                <input type="checkbox" data-ch-toggle="${esc(s.id)}::${esc(ch.id)}" ${ch.done ? 'checked' : ''} aria-label="${esc(ch.title)}" />
                <span class="study-chapter-title">${esc(ch.title)}</span>
                <button type="button" class="card-action-btn delete-btn" data-ch-del="${esc(s.id)}::${esc(ch.id)}" aria-label="${isEn() ? 'Delete chapter' : 'حذف الدرس'}">
                  <i class="bi bi-x"></i>
                </button>
              </li>
            `).join('')}
          </ul>

          <form class="study-chapter-add" data-ch-form="${esc(s.id)}">
            <input type="text" class="glass-input" placeholder="${isEn() ? 'Add chapter / lesson...' : 'أضف درس أو شابتر جديد...'}" maxlength="120" required />
            <button type="submit" class="ghost-pill-btn" aria-label="${isEn() ? 'Add' : 'إضافة'}"><i class="bi bi-plus-lg"></i></button>
          </form>

          <div class="study-sub-actions">
            <button type="button" class="ghost-pill-btn" data-sub-focus="${esc(s.id)}">
              <i class="bi bi-play-circle"></i>
              <span>${isEn() ? 'Focus Timer' : 'ابدأ مذاكرة'}</span>
            </button>
            <button type="button" class="ghost-pill-btn" data-sub-alarm="${esc(s.id)}">
              <i class="bi bi-alarm"></i>
              <span>${isEn() ? 'Set Alarm' : 'منبه للمادة'}</span>
            </button>
          </div>
        </article>`;
    }).join('');
  }

  function renderFocusPanel(study) {
    const sel = $('studyFocusSubjectSelect');
    if (sel) {
      const subs = study.subjects || [];
      if (!focusSelectedSubjectId && subs[0]) focusSelectedSubjectId = subs[0].id;
      const optionsHtml = subs.length
        ? subs.map((s) => `<option value="${esc(s.id)}" ${s.id === focusSelectedSubjectId ? 'selected' : ''}>${esc(s.name)}</option>`).join('')
        : `<option value="">${isEn() ? 'General Study Session' : 'جلسة مذاكرة عامة'}</option>`;
      sel.innerHTML = optionsHtml;
    }
    updateFocusClockDisplay();
  }

  function updateFocusClockDisplay() {
    const state = ctx ? ctx.getState() : null;
    const study = state ? ensureStudy(state) : { subjects: [] };
    const sub = study.subjects.find((s) => s.id === focusSelectedSubjectId);

    const mins = Math.floor(focusRemainingSec / 60);
    const secs = focusRemainingSec % 60;
    if ($('studyFocusTime')) {
      $('studyFocusTime').textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    if ($('studyFocusActiveLabel')) {
      $('studyFocusActiveLabel').textContent = sub
        ? sub.name
        : (isEn() ? 'General Focus' : 'مذاكرة مركزة');
    }
    const ring = $('studyFocusRingFill');
    if (ring) {
      const progress = focusTotalSec > 0 ? (1 - focusRemainingSec / focusTotalSec) : 0;
      ring.style.strokeDashoffset = String(RING_CIRC * (1 - progress));
      ring.style.stroke = sub ? sub.color : '#38bdf8';
    }
    const btn = $('studyFocusToggleBtn');
    if (btn) {
      btn.innerHTML = focusRunning
        ? `<i class="bi bi-pause-fill"></i> <span>${isEn() ? 'Pause' : 'إيقاف مؤقت'}</span>`
        : `<i class="bi bi-play-fill"></i> <span>${isEn() ? 'Start Focus' : 'ابدأ المذاكرة'}</span>`;
    }
  }

  function logStudiedMinutes(minsToAdd) {
    const mins = Math.max(1, Math.round(minsToAdd));
    const state = ctx.getState();
    const study = ensureStudy(state);
    study.todayStudiedMinutes = (study.todayStudiedMinutes || 0) + mins;
    const sub = study.subjects.find((s) => s.id === focusSelectedSubjectId);
    if (sub) {
      sub.studiedMinutes = (sub.studiedMinutes || 0) + mins;
    }
    ctx.persist();
    renderStats(study);
    renderSubjects(study);
    ctx.showToast(
      isEn()
        ? `Logged ${mins}m ${sub ? `to ${sub.name}` : ''} ✓`
        : `تم حفظ ${mins} دقيقة مذاكرة${sub ? ` لمادة ${sub.name}` : ''} ✓`,
      { variant: 'emerald' }
    );
  }

  function startFocusTimer() {
    if (focusRemainingSec <= 0) focusRemainingSec = focusTotalSec;
    focusRunning = true;
    focusEndMs = Date.now() + focusRemainingSec * 1000;
    clearInterval(focusInterval);
    focusInterval = setInterval(() => {
      const left = Math.max(0, Math.ceil((focusEndMs - Date.now()) / 1000));
      focusRemainingSec = left;
      updateFocusClockDisplay();
      if (left <= 0) {
        clearInterval(focusInterval);
        focusInterval = null;
        focusRunning = false;
        playStudyChime();
        const completedMins = Math.max(1, Math.round(focusTotalSec / 60));
        logStudiedMinutes(completedMins);
        focusRemainingSec = focusTotalSec;
        updateFocusClockDisplay();
      }
    }, 300);
    updateFocusClockDisplay();
  }

  function pauseFocusTimer() {
    focusRunning = false;
    clearInterval(focusInterval);
    focusInterval = null;
    updateFocusClockDisplay();
  }

  function resetFocusTimer(newMinutes = null) {
    pauseFocusTimer();
    if (newMinutes !== null) focusTotalSec = Math.max(1, Number(newMinutes)) * 60;
    focusRemainingSec = focusTotalSec;
    updateFocusClockDisplay();
  }

  function renderSessions(study) {
    const list = $('studySessionsList');
    const summary = $('studySessionsSummary');
    if (!list) return;
    const sessions = study.sessions || [];
    if (summary) {
      summary.textContent = isEn()
        ? `${sessions.length} scheduled study sessions`
        : `${sessions.length} جلسة مذاكرة مجدولة`;
    }
    if (!sessions.length) {
      list.innerHTML = `
        <div class="glass-card study-empty-card">
          <i class="bi bi-alarm"></i>
          <strong>${isEn() ? 'No study alarms yet' : 'مفيش جلسات أو منبهات مذاكرة لسه'}</strong>
          <p style="margin:0;font-size:.88rem">${isEn() ? 'Schedule a study time for any subject and auto-enable its alarm.' : 'حدّد أوقات مذاكرة لموادك وفعّل منبه تلقائي يذكّرك في الميعاد.'}</p>
        </div>`;
      return;
    }

    const lang = ctx.getLang();
    const dayLabels = window.PlannerI18n?.DICT[lang]?.days || window.PlannerI18n?.DICT.ar.days || {};

    list.innerHTML = sessions.map((ss) => {
      const sub = study.subjects.find((s) => s.id === ss.subjectId);
      const subName = sub ? sub.name : (isEn() ? 'Study Session' : 'مذاكرة');
      const color = sub ? sub.color : '#38bdf8';
      const daysText = ss.repeatDaily
        ? (isEn() ? 'Every day' : 'يومياً')
        : (ss.days || []).map((k) => dayLabels[k] || k).join(' · ');

      return `
        <div class="glass-card study-row-card" style="--sub-accent:${esc(color)}">
          <div class="study-row-main">
            <div class="study-row-title">
              <span class="mono">${formatTime12(ss.time)}</span>
              <span>— ${esc(subName)}</span>
              ${ss.alarmId ? `<span class="study-meta-chip"><i class="bi bi-bell-fill"></i> ${isEn() ? 'Alarm Linked' : 'منبه مفعّل'}</span>` : ''}
            </div>
            <div class="study-row-sub">
              ${esc(daysText || (isEn() ? 'Once' : 'مرة واحدة'))} · ${ss.durationMin} ${isEn() ? 'min' : 'دقيقة'}${ss.topic ? ` · ${esc(ss.topic)}` : ''}
            </div>
          </div>
          <div class="study-row-right">
            <label class="study-toggle-switch" title="${isEn() ? 'Enable / Disable' : 'تشغيل / إيقاف'}">
              <input type="checkbox" data-ses-toggle="${esc(ss.id)}" ${ss.enabled ? 'checked' : ''} />
              <span class="study-toggle-track"></span>
            </label>
            <button type="button" class="card-action-btn delete-btn" data-ses-del="${esc(ss.id)}" title="${isEn() ? 'Delete' : 'حذف'}">
              <i class="bi bi-trash3"></i>
            </button>
          </div>
        </div>`;
    }).join('');
  }

  function renderExams(study) {
    const list = $('studyExamsList');
    const summary = $('studyExamsSummary');
    if (!list) return;
    const exams = getUnifiedExams(study);
    const upcoming = exams.filter((e) => e.diff !== null && e.diff >= 0).length;
    if (summary) {
      summary.textContent = isEn()
        ? `${upcoming} upcoming exams & deadlines`
        : `${upcoming} امتحان / تسليم قادم`;
    }
    if (!exams.length) {
      list.innerHTML = `
        <div class="glass-card study-empty-card">
          <i class="bi bi-mortarboard"></i>
          <strong>${isEn() ? 'No exams or deadlines yet' : 'مفيش امتحانات أو تسليمات مسجلة'}</strong>
          <p style="margin:0;font-size:.88rem">${isEn() ? 'Add exam dates to track live countdowns and stay ahead.' : 'أضف مواعيد امتحاناتك وتسليماتك عشان تتابع العد التنازلي أول بأول.'}</p>
        </div>`;
      return;
    }

    list.innerHTML = exams.map((ex) => {
      const soon = ex.diff !== null && ex.diff >= 0 && ex.diff <= 7;
      return `
        <div class="glass-card study-row-card" style="--sub-accent:${esc(ex.color)}">
          <div class="study-row-main">
            <div class="study-row-title">
              <span>${esc(ex.title)}</span>
              ${ex.subjectName ? `<span class="study-meta-chip">${esc(ex.subjectName)}</span>` : ''}
            </div>
            <div class="study-row-sub mono">
              ${esc(ex.date)}${ex.time ? ` · ${formatTime12(ex.time)}` : ''}${ex.notes ? ` — ${esc(ex.notes)}` : ''}
            </div>
          </div>
          <div class="study-row-right">
            <span class="study-countdown-pill ${soon ? 'is-soon' : ''}">${countdownLabel(ex.diff)}</span>
            ${!ex.isFromSubject ? `<button type="button" class="card-action-btn delete-btn" data-exam-del="${esc(ex.id)}" title="${isEn() ? 'Delete' : 'حذف'}"><i class="bi bi-trash3"></i></button>` : ''}
          </div>
        </div>`;
    }).join('');
  }

  function render() {
    if (!ctx) return;
    const state = ctx.getState();
    const study = ensureStudy(state);
    syncStudentNav();
    renderStats(study);
    renderSubjects(study);
    renderFocusPanel(study);
    renderSessions(study);
    renderExams(study);
  }

  /* ------------------------------------------------------------------------
     Modals: Add/Edit Subject, Study Session (+ Linked Alarm), Exam
     ------------------------------------------------------------------------ */
  function openSubjectModal(sub = null) {
    $('subjectIdInput').value = sub ? sub.id : '';
    $('subjectNameInput').value = sub ? sub.name : '';
    $('subjectTargetInput').value = sub ? sub.targetHours : 4;
    $('subjectExamInput').value = sub ? (sub.examDate || '') : '';
    $('subjectNotesInput').value = sub ? (sub.notes || '') : '';
    selectedSubjectColor = sub ? (sub.color || '#38bdf8') : '#38bdf8';
    $('subjectColorPicker')?.querySelectorAll('[data-sub-color]').forEach((dot) => {
      dot.classList.toggle('active', dot.dataset.subColor === selectedSubjectColor);
    });
    if ($('subjectModalTitle')) {
      $('subjectModalTitle').textContent = sub
        ? (isEn() ? 'Edit Subject' : 'تعديل المادة')
        : (isEn() ? 'Add Subject' : 'إضافة مادة دراسية');
    }
    ctx.openModal($('subjectModal'));
    setTimeout(() => $('subjectNameInput')?.focus(), 60);
  }

  function openSessionModal(preselectSubjectId = '') {
    const study = ensureStudy(ctx.getState());
    const sel = $('studySessionSubjectSelect');
    if (sel) {
      const subs = study.subjects || [];
      sel.innerHTML = subs.length
        ? subs.map((s) => `<option value="${esc(s.id)}" ${s.id === preselectSubjectId ? 'selected' : ''}>${esc(s.name)}</option>`).join('')
        : `<option value="">${isEn() ? 'General Study' : 'مذاكرة عامة'}</option>`;
    }
    $('studySessionTopicInput').value = '';
    ctx.openModal($('studySessionModal'));
  }

  function openExamModal() {
    const study = ensureStudy(ctx.getState());
    const sel = $('studyExamSubjectSelect');
    if (sel) {
      const subs = study.subjects || [];
      sel.innerHTML = `<option value="">${isEn() ? '— No specific subject —' : '— بدون ربط بمادة —'}</option>` +
        subs.map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('');
    }
    $('studyExamTitleInput').value = '';
    $('studyExamDateInput').value = ctx.getTodayDateKey();
    $('studyExamTimeInput').value = '';
    $('studyExamNotesInput').value = '';
    ctx.openModal($('studyExamModal'));
  }

  function bindEvents() {
    // Student Mode Toggle in Settings
    $('studentModeToggle')?.addEventListener('change', (e) => {
      const state = ctx.getState();
      const enabled = Boolean(e.target.checked);
      state.settings.studentMode = enabled;
      ctx.persist();
      syncStudentNav();
      if (!enabled && document.getElementById('studyView') && !document.getElementById('studyView').classList.contains('hidden')) {
        ctx.switchView('day');
      }
      ctx.showToast(
        enabled
          ? (isEn() ? 'Student mode enabled — Study (S) tab is now active ✓' : 'تم تفعيل وضع الطالب — ظهرت صفحة المذاكرة (S) في الهيدر ✓')
          : (isEn() ? 'Student mode turned off — Study tab hidden' : 'تم إخفاء صفحة المذاكرة من الهيدر'),
        { variant: enabled ? 'emerald' : 'default' }
      );
    });

    // Sub-tabs switching
    $('studySubtabs')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-study-tab]');
      if (!btn) return;
      switchSubTab(btn.dataset.studyTab);
    });

    // Add buttons
    $('studyAddSubjectBtn')?.addEventListener('click', () => openSubjectModal(null));
    $('studyAddSessionBtn')?.addEventListener('click', () => openSessionModal(''));
    $('studyAddExamBtn')?.addEventListener('click', openExamModal);

    // Subject Color Picker
    $('subjectColorPicker')?.addEventListener('click', (e) => {
      const dot = e.target.closest('[data-sub-color]');
      if (!dot) return;
      selectedSubjectColor = dot.dataset.subColor;
      $('subjectColorPicker').querySelectorAll('[data-sub-color]').forEach((d) => {
        d.classList.toggle('active', d === dot);
      });
    });

    // Subject Form Submit
    $('subjectForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const state = ctx.getState();
      const study = ensureStudy(state);
      const editId = $('subjectIdInput').value.trim();
      const name = $('subjectNameInput').value.trim();
      const targetHours = Math.max(0.5, Number($('subjectTargetInput').value) || 4);
      const examDate = $('subjectExamInput').value.trim();
      const notes = $('subjectNotesInput').value.trim();
      if (!name) return;

      if (editId) {
        const sub = study.subjects.find((s) => s.id === editId);
        if (sub) {
          sub.name = name;
          sub.targetHours = targetHours;
          sub.examDate = examDate;
          sub.notes = notes;
          sub.color = selectedSubjectColor;
        }
      } else {
        study.subjects.unshift({
          id: uid('sub'),
          name,
          color: selectedSubjectColor,
          targetHours,
          studiedMinutes: 0,
          examDate,
          notes,
          chapters: []
        });
      }
      ctx.persist();
      ctx.closeModal($('subjectModal'));
      render();
      ctx.showToast(isEn() ? 'Subject saved ✓' : 'تم حفظ المادة بنجاح ✓', { variant: 'emerald' });
    });

    // Subjects Grid Delegated Events (chapters, focus, alarm, edit, delete)
    $('studySubjectsGrid')?.addEventListener('submit', (e) => {
      const form = e.target.closest('[data-ch-form]');
      if (!form) return;
      e.preventDefault();
      const subId = form.dataset.chForm;
      const input = form.querySelector('input');
      const title = (input?.value || '').trim();
      if (!title) return;
      const study = ensureStudy(ctx.getState());
      const sub = study.subjects.find((s) => s.id === subId);
      if (!sub) return;
      sub.chapters.push({ id: uid('ch'), title: title.slice(0, 120), done: false });
      ctx.persist();
      render();
    });

    $('studySubjectsGrid')?.addEventListener('change', (e) => {
      const chk = e.target.closest('[data-ch-toggle]');
      if (!chk) return;
      const [subId, chId] = chk.dataset.chToggle.split('::');
      const study = ensureStudy(ctx.getState());
      const sub = study.subjects.find((s) => s.id === subId);
      const ch = sub && sub.chapters.find((c) => c.id === chId);
      if (!ch) return;
      ch.done = chk.checked;
      ctx.persist();
      render();
    });

    $('studySubjectsGrid')?.addEventListener('click', (e) => {
      const delCh = e.target.closest('[data-ch-del]');
      if (delCh) {
        const [subId, chId] = delCh.dataset.chDel.split('::');
        const study = ensureStudy(ctx.getState());
        const sub = study.subjects.find((s) => s.id === subId);
        if (sub) {
          sub.chapters = sub.chapters.filter((c) => c.id !== chId);
          ctx.persist();
          render();
        }
        return;
      }

      const editSub = e.target.closest('[data-sub-edit]');
      if (editSub) {
        const study = ensureStudy(ctx.getState());
        const sub = study.subjects.find((s) => s.id === editSub.dataset.subEdit);
        if (sub) openSubjectModal(sub);
        return;
      }

      const delSub = e.target.closest('[data-sub-del]');
      if (delSub) {
        const study = ensureStudy(ctx.getState());
        const sub = study.subjects.find((s) => s.id === delSub.dataset.subDel);
        if (!sub) return;
        ctx.askConfirmDelete({
          title: isEn() ? 'Delete Subject' : 'حذف المادة',
          message: isEn() ? `Delete "${sub.name}" and its chapters?` : `هل أنت متأكد من حذف مادة «${sub.name}» ودروسها؟`,
          onConfirm: () => {
            study.subjects = study.subjects.filter((s) => s.id !== sub.id);
            ctx.persist();
            render();
            ctx.showToast(isEn() ? 'Subject deleted' : 'تم حذف المادة');
          }
        });
        return;
      }

      const focusBtn = e.target.closest('[data-sub-focus]');
      if (focusBtn) {
        focusSelectedSubjectId = focusBtn.dataset.subFocus;
        switchSubTab('focus');
        return;
      }

      const alarmBtn = e.target.closest('[data-sub-alarm]');
      if (alarmBtn) {
        openSessionModal(alarmBtn.dataset.subAlarm);
      }
    });

    // Focus Timer Events
    $('studyFocusSubjectSelect')?.addEventListener('change', (e) => {
      focusSelectedSubjectId = e.target.value;
      updateFocusClockDisplay();
    });

    $('studyFocusPresets')?.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-study-min]');
      if (!chip) return;
      $('studyFocusPresets').querySelectorAll('[data-study-min]').forEach((c) => c.classList.toggle('active', c === chip));
      resetFocusTimer(Number(chip.dataset.studyMin) || 25);
    });

    $('studyFocusToggleBtn')?.addEventListener('click', () => {
      if (focusRunning) pauseFocusTimer();
      else startFocusTimer();
    });

    $('studyFocusResetBtn')?.addEventListener('click', () => resetFocusTimer());

    $('studyFocusLogBtn')?.addEventListener('click', () => {
      const elapsedSec = focusTotalSec - focusRemainingSec;
      const mins = elapsedSec >= 60 ? Math.round(elapsedSec / 60) : Math.max(1, Math.round(focusTotalSec / 60));
      pauseFocusTimer();
      logStudiedMinutes(mins);
      resetFocusTimer();
    });

    // Study Session Modal Day Pills
    $('studySessionDaysPills')?.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-sday]');
      if (!chip) return;
      chip.classList.toggle('active');
      if ($('studySessionDailyChk')) $('studySessionDailyChk').checked = false;
    });

    // Study Session Form Submit (Creates session + Linked Alarm + Optional Daily Schedule block!)
    $('studySessionForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const state = ctx.getState();
      const study = ensureStudy(state);
      const subjectId = $('studySessionSubjectSelect').value;
      const sub = study.subjects.find((s) => s.id === subjectId);
      const subName = sub ? sub.name : (isEn() ? 'Study' : 'مذاكرة');
      const time = $('studySessionTimeInput').value || '18:00';
      const durationMin = Math.max(15, Number($('studySessionDurInput').value) || 60);
      const repeatDaily = Boolean($('studySessionDailyChk')?.checked);
      const topic = ($('studySessionTopicInput')?.value || '').trim();
      const createAlarm = Boolean($('studySessionAlarmChk')?.checked);
      const addToSchedule = Boolean($('studySessionAddDayChk')?.checked);

      const pickedDays = [];
      $('studySessionDaysPills')?.querySelectorAll('[data-sday].active').forEach((c) => pickedDays.push(c.dataset.sday));
      const days = repeatDaily ? [] : (pickedDays.length ? pickedDays : [WEEK_DAYS[0].key]);

      let alarmId = '';
      if (createAlarm) {
        alarmId = uid('alm');
        state.alarms.push({
          id: alarmId,
          time,
          label: isEn() ? `📚 Study: ${subName}${topic ? ' — ' + topic : ''}` : `📚 مذاكرة: ${subName}${topic ? ' — ' + topic : ''}`,
          enabled: true,
          repeatDaily,
          date: '',
          days,
          sound: 'default',
          snoozeUntilTime: '',
          lastFiredKey: ''
        });
      }

      study.sessions.unshift({
        id: uid('sts'),
        subjectId,
        time,
        durationMin,
        repeatDaily,
        days,
        topic,
        alarmId,
        enabled: true
      });

      if (addToSchedule) {
        const endTime = addMinutesToTime(time, durationMin);
        const targetDays = repeatDaily ? WEEK_DAYS.map((d) => d.key) : days;
        const blockTitle = `📚 ${subName}${topic ? ' — ' + topic : ''}`.slice(0, 120);
        targetDays.forEach((dk) => {
          if (state.days && state.days[dk]) {
            state.days[dk].blocks.push({
              id: uid('blk'),
              start: time,
              end: endTime,
              title: blockTitle,
              notes: isEn() ? 'Added from Study Hub' : 'مضافة من صفحة المذاكرة',
              done: false
            });
          }
        });
      }

      ctx.persist();
      if (createAlarm && ctx.onAlarmsChanged) ctx.onAlarmsChanged();
      if (addToSchedule && ctx.onScheduleChanged) ctx.onScheduleChanged();
      ctx.closeModal($('studySessionModal'));
      render();
      ctx.showToast(
        createAlarm
          ? (isEn() ? 'Study session & alarm saved ✓' : 'تم حفظ جلسة المذاكرة وتفعيل المنبه تلقائياً ✓')
          : (isEn() ? 'Study session saved ✓' : 'تم حفظ جلسة المذاكرة ✓'),
        { variant: 'emerald' }
      );
    });

    // Sessions list Toggle / Delete
    $('studySessionsList')?.addEventListener('change', (e) => {
      const toggle = e.target.closest('[data-ses-toggle]');
      if (!toggle) return;
      const state = ctx.getState();
      const study = ensureStudy(state);
      const ss = study.sessions.find((x) => x.id === toggle.dataset.sesToggle);
      if (!ss) return;
      ss.enabled = toggle.checked;
      if (ss.alarmId) {
        const alm = state.alarms.find((a) => a.id === ss.alarmId);
        if (alm) alm.enabled = ss.enabled;
      }
      ctx.persist();
      if (ctx.onAlarmsChanged) ctx.onAlarmsChanged();
    });

    $('studySessionsList')?.addEventListener('click', (e) => {
      const del = e.target.closest('[data-ses-del]');
      if (!del) return;
      const state = ctx.getState();
      const study = ensureStudy(state);
      const idx = study.sessions.findIndex((x) => x.id === del.dataset.sesDel);
      if (idx === -1) return;
      const [removed] = study.sessions.splice(idx, 1);
      if (removed.alarmId) {
        state.alarms = state.alarms.filter((a) => a.id !== removed.alarmId);
      }
      ctx.persist();
      if (ctx.onAlarmsChanged) ctx.onAlarmsChanged();
      render();
      ctx.showToast(isEn() ? 'Study session deleted' : 'تم حذف جلسة المذاكرة ومنبهها');
    });

    // Exam Form Submit
    $('studyExamForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const state = ctx.getState();
      const study = ensureStudy(state);
      const title = $('studyExamTitleInput').value.trim();
      const subjectId = $('studyExamSubjectSelect').value;
      const date = $('studyExamDateInput').value;
      const time = $('studyExamTimeInput').value || '';
      const notes = $('studyExamNotesInput').value.trim();
      const addToCal = Boolean($('studyExamCalChk')?.checked);
      if (!title || !date) return;

      study.exams.push({ id: uid('exm'), subjectId, title, date, time, notes });

      if (addToCal) {
        state.calendarEvents.push({
          id: uid('cal'),
          date,
          title,
          type: 'exam',
          repeatYearly: false,
          time,
          notes
        });
      }

      ctx.persist();
      if (addToCal && ctx.onCalendarChanged) ctx.onCalendarChanged();
      ctx.closeModal($('studyExamModal'));
      render();
      ctx.showToast(isEn() ? 'Exam added ✓' : 'تم حفظ الامتحان وإضافته للعد التنازلي ✓', { variant: 'emerald' });
    });

    $('studyExamsList')?.addEventListener('click', (e) => {
      const del = e.target.closest('[data-exam-del]');
      if (!del) return;
      const state = ctx.getState();
      const study = ensureStudy(state);
      study.exams = study.exams.filter((x) => x.id !== del.dataset.examDel);
      ctx.persist();
      render();
      ctx.showToast(isEn() ? 'Exam removed' : 'تم حذف الامتحان');
    });
  }

  function init(context) {
    ctx = context;
    bindEvents();
    syncStudentNav();
  }

  global.PlannerStudy = {
    init,
    render,
    syncStudentNav
  };
})(window);
