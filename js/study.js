/* ==========================================================================
   MASTER PLAN — Student Study Hub Controller
   - Calm, decluttered, theme-native UI (Normal theme color -> Emerald Green when done)
   - Same 4 Curated Timers & Fullscreen Focus Mode as Clock Page (Batman/Hero, Pixel, Flip, Minimal)
   - Per-timer running sounds controlled via Clock Settings toggle
   - Linked Study Alarms & Unified Exam Countdowns
   © 2026 Kareem Hesham
   ========================================================================== */

(function (global) {
  'use strict';

  const BAT_RING_CIRC = 2 * Math.PI * 102; // 640.885
  const { WEEK_DAYS, uid } = window.PlannerData;

  let ctx = null;
  let activeSubTab = 'subjects'; // 'subjects' | 'focus' | 'schedule' | 'exams'

  // Study Focus Timer state (shared styles with Clock Timer!)
  let focusTotalSec = 25 * 60;
  let focusRemainingSec = 25 * 60;
  let focusRunning = false;
  let focusEndMs = 0;
  let focusInterval = null;
  let focusSelectedSubjectId = '';
  let studyFullscreen = false;
  let lastFocusTickSec = -1;
  let focusTickCount = 0;
  let lastStudyPixelKey = '';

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

  function formatTimerSeconds(totalSec) {
    const sec = Math.max(0, Math.ceil(totalSec));
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const secs = sec % 60;
    if (hrs > 0) {
      return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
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
    if (diff === 0) return isEn() ? 'Today' : 'النهاردة';
    if (diff === 1) return isEn() ? 'Tomorrow' : 'بكرة';
    return isEn() ? `${diff}d left` : `باقي ${diff} يوم`;
  }

  function isSubjectComplete(sub) {
    const chapters = sub.chapters || [];
    if (chapters.length > 0) {
      return chapters.every((c) => c.done);
    }
    const targetMin = (Number(sub.targetHours) || 4) * 60;
    return Boolean(sub.done) || (sub.studiedMinutes || 0) >= targetMin;
  }

  function getSubjectPct(sub) {
    const chapters = sub.chapters || [];
    if (chapters.length > 0) {
      const done = chapters.filter((c) => c.done).length;
      return Math.round((done / chapters.length) * 100);
    }
    if (sub.done) return 100;
    const targetMin = (Number(sub.targetHours) || 4) * 60;
    return Math.min(100, Math.round(((sub.studiedMinutes || 0) / targetMin) * 100));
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

  /* ------------------------------------------------------------------------
     Sync Student Mode Nav Pill (S), Theme Emblem, & Timer Sound Icon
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
    if (toggle) toggle.checked = enabled;

    // Update weekday chip labels inside Study Session modal
    const dayPills = $('studySessionDaysPills');
    if (dayPills && window.PlannerI18n) {
      const lang = ctx.getLang();
      const shortNames = window.PlannerI18n.DICT[lang]?.daysShort || window.PlannerI18n.DICT.ar.daysShort;
      dayPills.querySelectorAll('[data-sday]').forEach((chip, idx) => {
        if (shortNames[idx]) chip.textContent = shortNames[idx];
      });
    }

    syncThemeAndTimerStyle();
  }

  function syncThemeAndTimerStyle() {
    if (!ctx) return;
    const state = ctx.getState();
    const style = (state.settings && state.settings.timerStyle) || 'batman';
    const soundOn = !state.settings || state.settings.timerSoundEnabled !== false;

    const emblemEl = $('studyBatmanTimerEmblem');
    if (emblemEl && ctx.getHeroEmblem) {
      emblemEl.innerHTML = ctx.getHeroEmblem();
    }

    const card = $('studyTimerCard');
    if (card) card.className = `glass-card timer-card timer-style-${style}`;

    const shell = $('studyTimerStageShell');
    if (shell) {
      shell.className = `timer-stage-shell timer-style-${style}${studyFullscreen ? ' is-fullscreen' : ''}`;
    }

    const pills = $('studyTimerStylePills');
    if (pills) {
      pills.querySelectorAll('[data-study-timer-style]').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.studyTimerStyle === style);
      });
    }

    const soundIcon = $('studySoundIcon');
    if (soundIcon) {
      soundIcon.className = soundOn ? 'bi bi-volume-up' : 'bi bi-volume-mute';
    }
    $('studySoundToggleBtn')?.classList.toggle('is-muted', !soundOn);
  }

  function setStudyFullscreen(active) {
    studyFullscreen = Boolean(active);
    const shell = $('studyTimerStageShell');
    if (!shell || !ctx) return;
    const style = (ctx.getState().settings && ctx.getState().settings.timerStyle) || 'batman';

    if (studyFullscreen) {
      document.body.appendChild(shell);
      shell.className = `timer-stage-shell timer-style-${style} is-fullscreen`;
      $('studyTimerFocusExitBtn')?.classList.remove('hidden');
      $('studyTimerFocusControls')?.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
      try {
        if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => {});
        }
      } catch (_) {}
    } else {
      shell.className = `timer-stage-shell timer-style-${style}`;
      $('studyTimerFocusExitBtn')?.classList.add('hidden');
      $('studyTimerFocusControls')?.classList.add('hidden');
      const slot = $('studyTimerStageSlot');
      if (slot) slot.appendChild(shell);
      document.body.style.overflow = '';
      try {
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
      } catch (_) {}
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
    let totalUnits = 0;
    let doneUnits = 0;
    subs.forEach((s) => {
      const ch = s.chapters || [];
      if (ch.length > 0) {
        totalUnits += ch.length;
        doneUnits += ch.filter((c) => c.done).length;
      } else {
        totalUnits += 1;
        if (isSubjectComplete(s)) doneUnits += 1;
      }
    });
    const pct = totalUnits > 0 ? Math.round((doneUnits / totalUnits) * 100) : 0;

    const exams = getUnifiedExams(study).filter((e) => e.diff !== null && e.diff >= 0);
    const nextExam = exams[0];

    const pctEl = $('studyStatProgress');
    if (pctEl) {
      pctEl.textContent = `${pct}%`;
      pctEl.classList.toggle('emerald-text', pct === 100 && totalUnits > 0);
    }
    const heroCount = $('studyHeroCount');
    if (heroCount) {
      heroCount.textContent = isEn()
        ? `${doneUnits} of ${totalUnits} completed`
        : `${doneUnits} من ${totalUnits} مكتمل`;
    }
    const barFill = $('studyHeroBarFill');
    if (barFill) {
      barFill.style.width = `${pct}%`;
      barFill.classList.toggle('is-complete', pct === 100 && totalUnits > 0);
    }
    if ($('studyStatSubjects')) $('studyStatSubjects').textContent = String(subs.length);
    if ($('studyStatToday')) $('studyStatToday').textContent = formatMinutesShort(study.todayStudiedMinutes || 0);
    if ($('studyStatExam')) {
      $('studyStatExam').textContent = nextExam
        ? `${nextExam.subjectName || nextExam.title} · ${countdownLabel(nextExam.diff)}`
        : '—';
    }
  }

  function renderSubjects(study) {
    const grid = $('studySubjectsGrid');
    const summary = $('studySubjectsSummary');
    if (!grid) return;
    const subs = study.subjects || [];
    const completedSubs = subs.filter(isSubjectComplete).length;

    if (summary) {
      summary.textContent = subs.length
        ? (isEn() ? `${completedSubs} of ${subs.length} subjects finished` : `${completedSubs} من ${subs.length} مادة مكتملة`)
        : (isEn() ? 'Add your subjects to get started' : 'أضف موادك وقسّم دروسك بهدوء');
    }

    if (!subs.length) {
      grid.innerHTML = `
        <div class="glass-card study-empty-card">
          <i class="bi bi-journal-bookmark"></i>
          <strong>${isEn() ? 'No subjects added yet' : 'لسه ما ضفتش أي مادة'}</strong>
          <p style="margin:0;font-size:.86rem">${isEn() ? 'Add your subjects, split chapters, and start your focus timer.' : 'أضف موادك الدراسية وقسّمها لدروس واضبط لها مؤقت أو منبه.'}</p>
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
      const barPct = getSubjectPct(s);
      const isDone = isSubjectComplete(s);
      const examDiff = s.examDate ? daysDiffFromToday(s.examDate) : null;

      const metaParts = [
        `${formatMinutesShort(s.studiedMinutes || 0)} / ${s.targetHours}${isEn() ? 'h' : ' س'}`
      ];
      if (chapters.length > 0) {
        metaParts.push(`${doneCount}/${chapters.length} ${isEn() ? 'lessons' : 'درس'}`);
      }
      if (examDiff !== null) {
        metaParts.push(`${isEn() ? 'Exam:' : 'امتحان:'} ${countdownLabel(examDiff)}`);
      }

      return `
        <article class="glass-card study-subject-card ${isDone ? 'is-done' : ''}">
          <div class="study-sub-head">
            <div class="study-sub-title-wrap">
              <button type="button" class="study-sub-check" data-sub-toggle-done="${esc(s.id)}" title="${isEn() ? 'Toggle complete' : 'تحديد كمكتمل'}" aria-label="${isEn() ? 'Toggle complete' : 'تحديد كمكتمل'}">
                <i class="bi bi-check-lg"></i>
              </button>
              <h3 class="study-sub-name">${esc(s.name)}</h3>
            </div>
            <div class="study-sub-right">
              <span class="study-sub-pct mono">${barPct}%</span>
              <button type="button" class="card-action-btn" data-sub-edit="${esc(s.id)}" title="${isEn() ? 'Edit' : 'تعديل'}">
                <i class="bi bi-pencil"></i>
              </button>
              <button type="button" class="card-action-btn delete-btn" data-sub-del="${esc(s.id)}" title="${isEn() ? 'Delete' : 'حذف'}">
                <i class="bi bi-trash3"></i>
              </button>
            </div>
          </div>

          <div class="study-bar-track">
            <div class="study-bar-fill" style="width:${barPct}%"></div>
          </div>

          <div class="study-sub-meta-line mono">${metaParts.join(' · ')}</div>

          ${s.notes ? `<p class="study-sub-notes">${esc(s.notes)}</p>` : ''}

          ${chapters.length ? `
            <ul class="study-chapters-list">
              ${chapters.map((ch) => `
                <li class="study-chapter-item ${ch.done ? 'is-done' : ''}">
                  <input type="checkbox" data-ch-toggle="${esc(s.id)}::${esc(ch.id)}" ${ch.done ? 'checked' : ''} aria-label="${esc(ch.title)}" />
                  <span class="study-chapter-title">${esc(ch.title)}</span>
                  <button type="button" class="card-action-btn delete-btn study-chapter-del" data-ch-del="${esc(s.id)}::${esc(ch.id)}" aria-label="${isEn() ? 'Delete chapter' : 'حذف الدرس'}">
                    <i class="bi bi-x"></i>
                  </button>
                </li>
              `).join('')}
            </ul>
          ` : ''}

          <form class="study-chapter-add hidden" data-ch-form="${esc(s.id)}">
            <input type="text" class="glass-input" placeholder="${isEn() ? 'Chapter or lesson title...' : 'اكتب اسم الدرس أو الشابتر...'}" maxlength="120" required />
            <button type="submit" class="btn-glow btn-sm" aria-label="${isEn() ? 'Save' : 'حفظ'}"><i class="bi bi-check-lg"></i></button>
            <button type="button" class="nav-icon-btn" data-ch-cancel="${esc(s.id)}" aria-label="${isEn() ? 'Cancel' : 'إلغاء'}"><i class="bi bi-x-lg"></i></button>
          </form>

          <div class="study-sub-footer">
            <button type="button" class="study-add-ch-btn" data-ch-open="${esc(s.id)}" title="${isEn() ? 'Add lesson / chapter' : 'إضافة درس أو شابتر'}" aria-label="${isEn() ? 'Add lesson / chapter' : 'إضافة درس أو شابتر'}">
              <i class="bi bi-plus-lg"></i>
            </button>
            <div class="study-sub-footer-group">
              <button type="button" class="study-link-btn" data-sub-focus="${esc(s.id)}">
                <i class="bi bi-hourglass-split"></i>
                <span>${isEn() ? 'Start Timer' : 'تشغيل المؤقت'}</span>
              </button>
              <button type="button" class="study-link-btn" data-sub-alarm="${esc(s.id)}">
                <i class="bi bi-alarm"></i>
                <span>${isEn() ? 'Set Alarm' : 'ضبط منبه'}</span>
              </button>
            </div>
          </div>
        </article>`;
    }).join('');
  }

  function renderFocusPanel(study) {
    const sel = $('studyFocusSubjectSelect');
    if (sel) {
      const subs = study.subjects || [];
      if (!focusSelectedSubjectId && subs[0]) focusSelectedSubjectId = subs[0].id;
      if (focusSelectedSubjectId && !subs.some((s) => s.id === focusSelectedSubjectId)) {
        focusSelectedSubjectId = subs[0] ? subs[0].id : '';
      }
      const optionsHtml = subs.length
        ? subs.map((s) => `<option value="${esc(s.id)}" ${s.id === focusSelectedSubjectId ? 'selected' : ''}>${esc(s.name)}</option>`).join('')
        : `<option value="">${isEn() ? 'General Study Session' : 'جلسة مذاكرة عامة'}</option>`;
      sel.innerHTML = optionsHtml;
    }
    syncThemeAndTimerStyle();
    updateFocusClockDisplay();
  }

  function updateFocusClockDisplay() {
    if (!ctx) return;
    const state = ctx.getState();
    const study = ensureStudy(state);
    const sub = study.subjects.find((s) => s.id === focusSelectedSubjectId);
    const labelText = sub
      ? sub.name
      : (focusRunning
        ? (isEn() ? 'Focusing...' : 'جاري التركيز...')
        : (isEn() ? 'Ready to Study' : 'جاهز للمذاكرة'));

    const ratio = focusTotalSec > 0 ? Math.max(0, Math.min(1, focusRemainingSec / focusTotalSec)) : 0;
    const formatted = formatTimerSeconds(focusRemainingSec);
    const datePill = ctx.getCompactDatePill ? ctx.getCompactDatePill() : '';

    const totalCeil = Math.max(0, Math.ceil(focusRemainingSec));
    const hrs = Math.floor(totalCeil / 3600);
    const minsTotal = Math.floor(totalCeil / 60);
    const mins = Math.floor((totalCeil % 3600) / 60);
    const secs = totalCeil % 60;

    // Visual 1: Hero / Batman Ring
    const ring = $('studyBatmanRingFill');
    if (ring) ring.style.strokeDashoffset = (BAT_RING_CIRC * (1 - ratio)).toFixed(2);
    $('studyBatmanTimerFrame')?.classList.toggle('running', focusRunning);
    if ($('studyBatmanDisplay')) {
      $('studyBatmanDisplay').textContent = formatted;
      $('studyBatmanDisplay').classList.toggle('has-hours', hrs > 0);
    }
    if ($('studyBatmanDate')) $('studyBatmanDate').textContent = datePill;
    if ($('studyBatmanStatus')) $('studyBatmanStatus').textContent = labelText;

    // Visual 2: Pixel Tomato Dot-Matrix
    const pixSvg = $('studyPixelDigitsSvg');
    if (pixSvg && ctx.renderPixelDigitsInto) {
      const pixTop = String(Math.min(99, minsTotal)).padStart(2, '0');
      const pixBot = String(secs).padStart(2, '0');
      const blinkOff = focusRunning && (Math.floor(Date.now() / 500) % 2 === 1);
      const key = `${pixTop}_${pixBot}_${blinkOff ? 1 : 0}`;
      if (key !== lastStudyPixelKey) {
        lastStudyPixelKey = key;
        ctx.renderPixelDigitsInto(pixSvg, pixTop, pixBot, blinkOff);
      }
    }
    $('studyPixelTimerStage')?.classList.toggle('running', focusRunning);
    if ($('studyPixelDatePill')) $('studyPixelDatePill').textContent = datePill;
    if ($('studyPixelStatus')) $('studyPixelStatus').textContent = labelText;

    // Visual 3: Vertical / Landscape Matte Flip Clock
    const hrsBadge = $('studyFlipHoursBadge');
    if (hrsBadge) {
      hrsBadge.classList.toggle('hidden', hrs === 0);
      hrsBadge.textContent = isEn() ? `${String(hrs).padStart(2, '0')} hr` : `${String(hrs).padStart(2, '0')} ساعة`;
    }
    if ($('studyFlipMins')) $('studyFlipMins').textContent = String(mins).padStart(2, '0');
    if ($('studyFlipSecs')) $('studyFlipSecs').textContent = String(secs).padStart(2, '0');
    if ($('studyFlipLabel')) $('studyFlipLabel').textContent = labelText;

    // Visual 4: Minimal Breathing Pulse Orb
    $('studyOrbShell')?.classList.toggle('running', focusRunning);
    if ($('studyOrbDisplay')) {
      $('studyOrbDisplay').textContent = formatted;
      $('studyOrbDisplay').classList.toggle('has-hours', hrs > 0);
    }
    if ($('studyOrbLabel')) $('studyOrbLabel').textContent = labelText;

    // Sync Start / Pause buttons (inline + fullscreen)
    const btnHtml = focusRunning
      ? `<i class="bi bi-pause-fill"></i> <span>${isEn() ? 'Pause' : 'إيقاف مؤقت'}</span>`
      : `<i class="bi bi-play-fill"></i> <span>${isEn() ? 'Start Focus' : 'ابدأ المذاكرة'}</span>`;
    if ($('studyFocusToggleBtn')) $('studyFocusToggleBtn').innerHTML = btnHtml;
    if ($('studyFocusFsToggleBtn')) $('studyFocusFsToggleBtn').innerHTML = btnHtml;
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
    lastFocusTickSec = Math.ceil(focusRemainingSec);
    focusTickCount = 0;

    // Start real studio timer audio (continuous loop or per-second sample)
    if (ctx.syncActiveTimerAudio) ctx.syncActiveTimerAudio();
    const st = ctx.getState().settings || {};
    if (st.timerSoundEnabled !== false && window.PlannerEffects?.playTimerTick) {
      window.PlannerEffects.playTimerTick(st.timerStyle || 'batman', 0, false);
    }

    clearInterval(focusInterval);
    focusInterval = setInterval(() => {
      const rem = (focusEndMs - Date.now()) / 1000;
      const leftCeil = Math.max(0, Math.ceil(rem));

      if (leftCeil !== lastFocusTickSec && leftCeil > 0) {
        const prevMin = Math.floor(lastFocusTickSec / 60);
        const curMin = Math.floor(leftCeil / 60);
        const minuteFlipped = curMin !== prevMin;
        lastFocusTickSec = leftCeil;
        focusTickCount++;

        const curSettings = ctx.getState().settings || {};
        if (curSettings.timerSoundEnabled !== false && window.PlannerEffects?.playTimerTick) {
          window.PlannerEffects.playTimerTick(curSettings.timerStyle || 'batman', focusTickCount, minuteFlipped);
        }
      }

      if (rem <= 0) {
        focusRemainingSec = 0;
        clearInterval(focusInterval);
        focusInterval = null;
        focusRunning = false;
        if (ctx.syncActiveTimerAudio) ctx.syncActiveTimerAudio();
        updateFocusClockDisplay();

        const completedMins = Math.max(1, Math.round(focusTotalSec / 60));
        logStudiedMinutes(completedMins);
        if (ctx.triggerStudyTimerFinished) {
          const study = ensureStudy(ctx.getState());
          const sub = study.subjects.find((s) => s.id === focusSelectedSubjectId);
          ctx.triggerStudyTimerFinished(sub ? sub.name : '');
        }
        focusRemainingSec = focusTotalSec;
        updateFocusClockDisplay();
      } else {
        focusRemainingSec = rem;
        updateFocusClockDisplay();
      }
    }, 200);
    updateFocusClockDisplay();
  }

  function pauseFocusTimer() {
    focusRunning = false;
    clearInterval(focusInterval);
    focusInterval = null;
    if (ctx && ctx.syncActiveTimerAudio) ctx.syncActiveTimerAudio();
    updateFocusClockDisplay();
  }

  function syncStudyCustomStepperDisplay() {
    const totalMins = Math.max(1, Math.round(focusTotalSec / 60));
    const h = Math.floor(totalMins / 60);
    const m = totalMins % 60;
    if ($('studyCustomHVal')) $('studyCustomHVal').textContent = String(h).padStart(2, '0');
    if ($('studyCustomMVal')) $('studyCustomMVal').textContent = String(m).padStart(2, '0');
    $('studyFocusPresets')?.querySelectorAll('[data-study-min]').forEach((c) => {
      c.classList.toggle('active', Number(c.dataset.studyMin) === totalMins);
    });
  }

  function resetFocusTimer(newMinutes = null) {
    pauseFocusTimer();
    if (newMinutes !== null) focusTotalSec = Math.max(1, Math.min(23 * 60 + 59, Number(newMinutes))) * 60;
    focusRemainingSec = focusTotalSec;
    syncStudyCustomStepperDisplay();
    updateFocusClockDisplay();
  }

  function renderSessions(study) {
    const list = $('studySessionsList');
    const summary = $('studySessionsSummary');
    if (!list) return;
    const sessions = study.sessions || [];
    if (summary) {
      summary.textContent = isEn()
        ? `${sessions.length} study alarms`
        : `${sessions.length} جلسة مذاكرة مجدولة`;
    }
    if (!sessions.length) {
      list.innerHTML = `
        <div class="glass-card study-empty-card">
          <i class="bi bi-alarm"></i>
          <strong>${isEn() ? 'No study alarms yet' : 'مفيش منبهات مذاكرة لسه'}</strong>
          <p style="margin:0;font-size:.86rem">${isEn() ? 'Schedule a study time for any subject and auto-enable its alarm.' : 'حدّد وقت مذاكرة لأي مادة وفعّل منبه تلقائي يذكّرك.'}</p>
        </div>`;
      return;
    }

    const lang = ctx.getLang();
    const dayLabels = window.PlannerI18n?.DICT[lang]?.days || window.PlannerI18n?.DICT.ar.days || {};

    list.innerHTML = sessions.map((ss) => {
      const sub = study.subjects.find((s) => s.id === ss.subjectId);
      const subName = sub ? sub.name : (isEn() ? 'Study Session' : 'مذاكرة');
      const daysText = ss.repeatDaily
        ? (isEn() ? 'Every day' : 'يومياً')
        : (ss.days || []).map((k) => dayLabels[k] || k).join(' · ');

      return `
        <div class="glass-card study-row-card ${ss.enabled ? '' : 'is-off'}">
          <div class="study-row-main">
            <div class="study-row-title">
              <span class="mono">${formatTime12(ss.time)}</span>
              <span>— ${esc(subName)}</span>
            </div>
            <div class="study-row-sub">
              ${esc(daysText || (isEn() ? 'Once' : 'مرة واحدة'))} · ${ss.durationMin} ${isEn() ? 'min' : 'دقيقة'}${ss.topic ? ` · ${esc(ss.topic)}` : ''}${ss.alarmId ? (isEn() ? ' · Alarm on' : ' · منبه مربوط') : ''}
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
        ? `${upcoming} upcoming exams`
        : `${upcoming} امتحان / تسليم قادم`;
    }
    if (!exams.length) {
      list.innerHTML = `
        <div class="glass-card study-empty-card">
          <i class="bi bi-mortarboard"></i>
          <strong>${isEn() ? 'No exams scheduled yet' : 'مفيش امتحانات مسجلة'}</strong>
          <p style="margin:0;font-size:.86rem">${isEn() ? 'Add exam dates to track live countdowns.' : 'أضف مواعيد امتحاناتك عشان تتابع العد التنازلي.'}</p>
        </div>`;
      return;
    }

    list.innerHTML = exams.map((ex) => {
      const soon = ex.diff !== null && ex.diff >= 0 && ex.diff <= 7;
      const passed = ex.diff !== null && ex.diff < 0;
      return `
        <div class="glass-card study-row-card ${passed ? 'is-done' : ''}">
          <div class="study-row-main">
            <div class="study-row-title">
              <span>${esc(ex.title)}</span>
            </div>
            <div class="study-row-sub mono">
              ${esc(ex.date)}${ex.time ? ` · ${formatTime12(ex.time)}` : ''}${ex.subjectName && ex.subjectName !== ex.title ? ` · ${esc(ex.subjectName)}` : ''}${ex.notes ? ` — ${esc(ex.notes)}` : ''}
            </div>
          </div>
          <div class="study-row-right">
            <span class="study-countdown-pill ${passed ? 'is-done' : (soon ? 'is-soon' : '')}">${countdownLabel(ex.diff)}</span>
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
        }
      } else {
        study.subjects.unshift({
          id: uid('sub'),
          name,
          targetHours,
          studiedMinutes: 0,
          examDate,
          notes,
          done: false,
          chapters: []
        });
      }
      ctx.persist();
      ctx.closeModal($('subjectModal'));
      render();
      ctx.showToast(isEn() ? 'Subject saved ✓' : 'تم حفظ المادة بنجاح ✓', { variant: 'emerald' });
    });

    // Subjects Grid Delegated Events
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
      sub.done = false;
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
      sub.done = sub.chapters.length > 0 && sub.chapters.every((c) => c.done);
      ctx.persist();
      render();
    });

    $('studySubjectsGrid')?.addEventListener('click', (e) => {
      const toggleSub = e.target.closest('[data-sub-toggle-done]');
      if (toggleSub) {
        const study = ensureStudy(ctx.getState());
        const sub = study.subjects.find((s) => s.id === toggleSub.dataset.subToggleDone);
        if (!sub) return;
        const nextDone = !isSubjectComplete(sub);
        sub.done = nextDone;
        if (sub.chapters && sub.chapters.length) {
          sub.chapters.forEach((c) => { c.done = nextDone; });
        }
        ctx.persist();
        render();
        return;
      }

      const openCh = e.target.closest('[data-ch-open]');
      if (openCh) {
        const subId = openCh.dataset.chOpen;
        const form = $('studySubjectsGrid')?.querySelector(`[data-ch-form="${CSS.escape(subId)}"]`);
        if (form) {
          form.classList.toggle('hidden');
          if (!form.classList.contains('hidden')) {
            const inp = form.querySelector('input');
            setTimeout(() => inp?.focus(), 30);
          }
        }
        return;
      }

      const cancelCh = e.target.closest('[data-ch-cancel]');
      if (cancelCh) {
        const subId = cancelCh.dataset.chCancel;
        const form = $('studySubjectsGrid')?.querySelector(`[data-ch-form="${CSS.escape(subId)}"]`);
        if (form) {
          const inp = form.querySelector('input');
          if (inp) inp.value = '';
          form.classList.add('hidden');
        }
        return;
      }

      const delCh = e.target.closest('[data-ch-del]');
      if (delCh) {
        const [subId, chId] = delCh.dataset.chDel.split('::');
        const study = ensureStudy(ctx.getState());
        const sub = study.subjects.find((s) => s.id === subId);
        const ch = sub && sub.chapters.find((c) => c.id === chId);
        if (!sub || !ch) return;
        ctx.askConfirmDelete({
          title: isEn() ? 'Delete Lesson' : 'حذف الدرس',
          message: isEn() ? `Are you sure you want to delete "${ch.title}"?` : `هل أنت متأكد من حذف الدرس «${ch.title}»؟`,
          onConfirm: () => {
            sub.chapters = sub.chapters.filter((c) => c.id !== chId);
            ctx.persist();
            render();
            ctx.showToast(isEn() ? 'Lesson deleted' : 'تم حذف الدرس');
          }
        });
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

    // Study Focus Timer Style Switcher (Synced with Clock Timer!)
    $('studyTimerStylePills')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-study-timer-style]');
      if (!btn) return;
      const state = ctx.getState();
      state.settings.timerStyle = btn.dataset.studyTimerStyle;
      ctx.persist();
      syncThemeAndTimerStyle();
      updateFocusClockDisplay();
      if (ctx.onTimerStyleChanged) ctx.onTimerStyleChanged();
    });

    // Direct 1-Click Mute / Unmute Timer Sound button inside Study Timer
    $('studySoundToggleBtn')?.addEventListener('click', () => {
      if (ctx.toggleTimerSoundQuick) ctx.toggleTimerSoundQuick();
    });

    // Fullscreen Focus Mode for Study Timer
    $('studyTimerFocusBtn')?.addEventListener('click', () => setStudyFullscreen(true));
    $('studyTimerFocusExitBtn')?.addEventListener('click', () => setStudyFullscreen(false));
    $('studyFocusFsToggleBtn')?.addEventListener('click', () => {
      if (focusRunning) pauseFocusTimer();
      else startFocusTimer();
    });
    $('studyFocusFsResetBtn')?.addEventListener('click', () => resetFocusTimer());

    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement && studyFullscreen) {
        setStudyFullscreen(false);
      }
    });

    // Focus Timer Subject & Presets
    $('studyFocusSubjectSelect')?.addEventListener('change', (e) => {
      focusSelectedSubjectId = e.target.value;
      updateFocusClockDisplay();
    });

    $('studyFocusPresets')?.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-study-min]');
      if (!chip) return;
      resetFocusTimer(Number(chip.dataset.studyMin) || 25);
    });

    $('studyMinus5Btn')?.addEventListener('click', () => {
      const curMin = Math.round(focusTotalSec / 60);
      resetFocusTimer(Math.max(5, curMin - 5));
    });

    $('studyPlus5Btn')?.addEventListener('click', () => {
      const curMin = Math.round(focusTotalSec / 60);
      resetFocusTimer(Math.min(180, curMin + 5));
    });

    $('studyCustomToggleBtn')?.addEventListener('click', (e) => {
      const drawer = $('studyCustomDrawer');
      if (!drawer) return;
      const open = drawer.classList.toggle('hidden') === false;
      e.currentTarget.classList.toggle('active', open);
      syncStudyCustomStepperDisplay();
    });

    $('studyCustomDrawer')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-study-step]');
      if (!btn) return;
      const curMin = Math.round(focusTotalSec / 60);
      let h = Math.floor(curMin / 60);
      let m = curMin % 60;
      const dir = Number(btn.dataset.dir) || 0;
      if (btn.dataset.studyStep === 'h') h = Math.max(0, Math.min(12, h + dir));
      if (btn.dataset.studyStep === 'm') m = (m + dir * 5 + 60) % 60;
      resetFocusTimer(Math.max(5, h * 60 + m));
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

    // Study Session Form Submit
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
          label: isEn() ? `Study: ${subName}${topic ? ' — ' + topic : ''}` : `مذاكرة: ${subName}${topic ? ' — ' + topic : ''}`,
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
        const blockTitle = `${subName}${topic ? ' — ' + topic : ''}`.slice(0, 120);
        targetDays.forEach((dk) => {
          if (state.days && state.days[dk]) {
            state.days[dk].blocks.push({
              id: uid('blk'),
              start: time,
              end: endTime,
              title: blockTitle,
              notes: isEn() ? 'Study session' : 'جلسة مذاكرة',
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
          ? (isEn() ? 'Study session & alarm saved ✓' : 'تم حفظ جلسة المذاكرة وتفعيل المنبه ✓')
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
      renderSessions(study);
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
      ctx.showToast(isEn() ? 'Exam added ✓' : 'تم حفظ الامتحان ✓', { variant: 'emerald' });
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
    const pixTomato = $('studyPixelTomatoSvg');
    if (pixTomato && ctx.buildPixelTomatoInto) {
      ctx.buildPixelTomatoInto(pixTomato);
    }
    bindEvents();
    syncStudentNav();
  }

  global.PlannerStudy = {
    init,
    render,
    syncStudentNav,
    syncThemeAndTimerStyle,
    isRunning: () => focusRunning
  };
})(window);
