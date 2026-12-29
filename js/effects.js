/* ==========================================================================
   BATCOMPUTER PLANNER — Clean Visual Helpers & Multi-Tone Alarm Audio Engine
   - Zero welcome voice, zero bubbles, zero task-check sound
   - Built-in selectable alarm tones (iPhone Radar, Classic Bell, Soft Chime, Dark Pulse)
   - Custom user-uploaded audio ringtone saved locally in IndexedDB
   © 2026 Kareem Hesham
   ========================================================================== */

(function (global) {
  'use strict';

  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const BUILTIN_TONES = [
    { id: 'radar', label: 'رادار الآيفون (Radar)' },
    { id: 'classic', label: 'جرس كلاسيك (Classic)' },
    { id: 'chime', label: 'نغمة هادية (Chime)' },
    { id: 'batman', label: 'إنذار باتمان (Dark Pulse)' }
  ];

  const IDB_NAME = 'batplanner_audio_db';
  const IDB_STORE = 'tones';
  const CUSTOM_KEY = 'custom_alarm';

  let audioCtx = null;
  let alarmLoopTimer = null;
  let customAudioEl = null;
  let customObjectUrl = null;
  let customRecordCache = null;

  function getAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  /* ------------------------------------------------------------------------
     1. IndexedDB Storage for Custom User Audio Ringtone
     ------------------------------------------------------------------------ */
  function openAudioDb() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error('IndexedDB not supported'));
        return;
      }
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveCustomAlarmAudio(file) {
    if (!file) throw new Error('لم يتم اختيار ملف صوت أو فيديو');
    const blob = file instanceof Blob ? file : new Blob([file]);
    const record = {
      blob,
      name: file.name || 'نغمة مخصصة',
      type: file.type || blob.type || ''
    };
    const db = await openAudioDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(record, CUSTOM_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    customRecordCache = record;
    if (customObjectUrl) {
      URL.revokeObjectURL(customObjectUrl);
      customObjectUrl = null;
    }
    return record.name;
  }

  async function loadCustomAlarmRecord() {
    if (customRecordCache && customRecordCache.blob) return customRecordCache;
    try {
      const db = await openAudioDb();
      const record = await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get(CUSTOM_KEY);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
      if (record && record.blob) {
        customRecordCache = {
          blob: record.blob,
          name: record.name || 'نغمة مخصصة',
          type: record.type || record.blob.type || ''
        };
        return customRecordCache;
      }
    } catch (_) {}
    return null;
  }

  async function deleteCustomAlarmAudio() {
    stopAlarmRing();
    customRecordCache = null;
    if (customObjectUrl) {
      URL.revokeObjectURL(customObjectUrl);
      customObjectUrl = null;
    }
    try {
      const db = await openAudioDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).delete(CUSTOM_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (_) {}
  }

  /* ------------------------------------------------------------------------
     2. Built-in Synthesized Alarm Bursts
     ------------------------------------------------------------------------ */
  function playRadarBurst() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      [0, 0.16, 0.32, 0.48].forEach((offset) => {
        const t = now + offset;
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(1760, t);
        gain1.gain.setValueAtTime(0.0001, t);
        gain1.gain.linearRampToValueAtTime(0.18, t + 0.008);
        gain1.gain.exponentialRampToValueAtTime(0.0001, t + 0.135);
        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc1.start(t);
        osc1.stop(t + 0.145);

        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(2637, t);
        gain2.gain.setValueAtTime(0.0001, t);
        gain2.gain.linearRampToValueAtTime(0.06, t + 0.006);
        gain2.gain.exponentialRampToValueAtTime(0.0001, t + 0.095);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start(t);
        osc2.stop(t + 0.105);
      });
    } catch (_) {}
  }

  function playClassicBurst() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      [0, 0.28, 0.56].forEach((offset, idx) => {
        const t = now + offset;
        const freq = idx === 1 ? 1046.5 : 880;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.2, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.25);
      });
    } catch (_) {}
  }

  function playChimeBurst() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const t = now + i * 0.14;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.14, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.58);
      });
    } catch (_) {}
  }

  function playBatmanBurst() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      [0, 0.24].forEach((offset, i) => {
        const t = now + offset;
        const osc = ctx.createOscillator();
        const sub = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        sub.type = 'sine';
        osc.frequency.setValueAtTime(i === 0 ? 220 : 196, t);
        sub.frequency.setValueAtTime(i === 0 ? 110 : 98, t);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(720, t);

        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.16, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);

        osc.connect(filter);
        sub.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start(t);
        sub.start(t);
        osc.stop(t + 0.38);
        sub.stop(t + 0.38);
      });
    } catch (_) {}
  }

  function playBuiltinBurst(toneId) {
    if (toneId === 'classic') playClassicBurst();
    else if (toneId === 'chime') playChimeBurst();
    else if (toneId === 'batman') playBatmanBurst();
    else playRadarBurst();
  }

  function createHiddenMediaPlayer(url, isVideo, loop) {
    const el = document.createElement(isVideo ? 'video' : 'audio');
    el.src = url;
    el.loop = loop;
    el.volume = 1;
    el.muted = false;
    el.preload = 'auto';
    if (isVideo) {
      el.playsInline = true;
      el.setAttribute('playsinline', '');
      el.setAttribute('webkit-playsinline', '');
      el.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:-9999px;top:-9999px;';
      document.body.appendChild(el);
    }
    return el;
  }

  async function startAlarmRing(toneId = 'radar', isPreview = false) {
    stopAlarmRing();

    if (toneId === 'custom') {
      const record = await loadCustomAlarmRecord();
      if (record && record.blob) {
        if (!customObjectUrl) customObjectUrl = URL.createObjectURL(record.blob);
        const isVideo = Boolean(
          (record.type && record.type.startsWith('video/')) ||
          /\.(mp4|mov|m4v|webm|mkv|3gp|avi)$/i.test(record.name || '')
        );
        const tryOrder = isVideo ? [true, false] : [false, true];
        for (const useVideoEl of tryOrder) {
          try {
            customAudioEl = createHiddenMediaPlayer(customObjectUrl, useVideoEl, !isPreview);
            await customAudioEl.play();
            if (isPreview) {
              alarmLoopTimer = setTimeout(() => stopAlarmRing(), 4500);
            }
            return;
          } catch (_) {
            if (customAudioEl) {
              try {
                customAudioEl.pause();
                if (customAudioEl.parentNode) customAudioEl.parentNode.removeChild(customAudioEl);
              } catch (__) {}
              customAudioEl = null;
            }
          }
        }
      }
      toneId = 'radar';
    }

    const intervalMs = toneId === 'chime' ? 1400 : toneId === 'batman' ? 1200 : 1050;
    playBuiltinBurst(toneId);
    if (isPreview) {
      alarmLoopTimer = setTimeout(() => stopAlarmRing(), 2400);
    } else {
      alarmLoopTimer = setInterval(() => playBuiltinBurst(toneId), intervalMs);
    }
  }

  function stopAlarmRing() {
    if (alarmLoopTimer) {
      clearInterval(alarmLoopTimer);
      clearTimeout(alarmLoopTimer);
      alarmLoopTimer = null;
    }
    if (customAudioEl) {
      try {
        customAudioEl.pause();
        customAudioEl.currentTime = 0;
        if (customAudioEl.parentNode) customAudioEl.parentNode.removeChild(customAudioEl);
      } catch (_) {}
      customAudioEl = null;
    }
  }

  /* ------------------------------------------------------------------------
     2B. Signature Per-Timer Running Sounds (Batman, Pixel, Flip, Minimal)
     ------------------------------------------------------------------------ */
  let noiseBufferCache = null;

  function getNoiseBuffer(ctx) {
    if (noiseBufferCache && noiseBufferCache.sampleRate === ctx.sampleRate) return noiseBufferCache;
    const len = Math.floor(ctx.sampleRate * 0.12);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.018));
    }
    noiseBufferCache = buf;
    return buf;
  }

  // 1. Batman / Hero Chrono: Crisp deep tactical mechanical watch tick-tock
  function playBatmanTick(tickCount) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const isEven = (tickCount % 2) === 0;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(isEven ? 1480 : 1180, now);
      osc.frequency.exponentialRampToValueAtTime(isEven ? 420 : 340, now + 0.022);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(isEven ? 1350 : 1020, now);
      filter.Q.value = 2.6;

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(isEven ? 0.075 : 0.055, now + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.032);
    } catch (_) {}
  }

  // 2. Pixel Tomato: Retro 8-bit subtle digital micro-blip
  function playPixelTick(tickCount) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const isEven = (tickCount % 2) === 0;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(isEven ? 987.77 : 783.99, now); // B5 / G5 subtle 8-bit alternation

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.026, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.042);
    } catch (_) {}
  }

  // 3. Vertical Flip Clock: Realistic split-flap mechanical card clack
  function playFlipFlap(doubleClack = false) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const offsets = doubleClack ? [0, 0.065] : [0];
      offsets.forEach((off, i) => {
        const t = ctx.currentTime + off;
        // Filtered noise burst (card sliding & snapping)
        const src = ctx.createBufferSource();
        src.buffer = getNoiseBuffer(ctx);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(i === 0 ? 1100 : 880, t);
        bp.Q.value = 1.4;
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.0001, t);
        nGain.gain.linearRampToValueAtTime(doubleClack ? 0.14 : 0.09, t + 0.004);
        nGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.048);
        src.connect(bp);
        bp.connect(nGain);
        nGain.connect(ctx.destination);
        src.start(t);
        src.stop(t + 0.055);

        // Low woody thud of flap hitting stop
        const thud = ctx.createOscillator();
        const tGain = ctx.createGain();
        thud.type = 'sine';
        thud.frequency.setValueAtTime(i === 0 ? 210 : 175, t);
        thud.frequency.exponentialRampToValueAtTime(72, t + 0.035);
        tGain.gain.setValueAtTime(0.0001, t);
        tGain.gain.linearRampToValueAtTime(doubleClack ? 0.09 : 0.055, t + 0.003);
        tGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
        thud.connect(tGain);
        tGain.connect(ctx.destination);
        thud.start(t);
        thud.stop(t + 0.045);
      });
    } catch (_) {}
  }

  // 4. Minimal Breathing Pulse: Warm soft meditative harmonic pulse (every 3s)
  function playMinimalPulse(tickCount, forcePlay = false) {
    if (!forcePlay && (tickCount % 3) !== 0) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const harm = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      harm.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      harm.frequency.setValueAtTime(330, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.048, now + 0.14);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

      const hGain = ctx.createGain();
      hGain.gain.value = 0.25;

      osc.connect(gain);
      harm.connect(hGain);
      hGain.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      harm.start(now);
      osc.stop(now + 0.9);
      harm.stop(now + 0.9);
    } catch (_) {}
  }

  function playTimerTick(style = 'batman', tickCount = 0, minuteFlipped = false) {
    if (style === 'pixel') playPixelTick(tickCount);
    else if (style === 'flip') playFlipFlap(minuteFlipped);
    else if (style === 'minimal') playMinimalPulse(tickCount, false);
    else playBatmanTick(tickCount);
  }

  function previewTimerStyleSound(style = 'batman') {
    if (style === 'minimal') {
      playMinimalPulse(0, true);
      return;
    }
    if (style === 'flip') {
      playFlipFlap(false);
      setTimeout(() => playFlipFlap(true), 420);
      return;
    }
    if (style === 'pixel') {
      playPixelTick(0);
      setTimeout(() => playPixelTick(1), 320);
      setTimeout(() => playPixelTick(2), 640);
      return;
    }
    playBatmanTick(0);
    setTimeout(() => playBatmanTick(1), 380);
    setTimeout(() => playBatmanTick(2), 760);
  }

  /* ------------------------------------------------------------------------
     3. TextScramble & Soft Custom Cursor
     ------------------------------------------------------------------------ */
  function scrambleText(el, finalText) {
    if (!el) return;
    if (prefersReducedMotion) {
      el.textContent = finalText;
      return;
    }
    const glyphs = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي01';
    let frame = 0;
    const totalFrames = 10;
    if (el._scrambleTimer) cancelAnimationFrame(el._scrambleTimer);

    function step() {
      frame++;
      const revealCount = Math.floor(finalText.length * (frame / totalFrames));
      let out = '';
      for (let i = 0; i < finalText.length; i++) {
        if (finalText[i] === ' ' || i < revealCount) out += finalText[i];
        else out += glyphs[Math.floor(Math.random() * glyphs.length)];
      }
      el.textContent = out;
      if (frame < totalFrames) el._scrambleTimer = requestAnimationFrame(step);
      else el.textContent = finalText;
    }

    el._scrambleTimer = requestAnimationFrame(step);
  }

  function initCustomCursor() {
    if (prefersReducedMotion) return;
    const isFinePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer) return;

    const dot = document.getElementById('cursorDot');
    const ring = document.getElementById('cursorRing');
    if (!dot || !ring) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let activated = false;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.left = `${mouseX}px`;
      dot.style.top = `${mouseY}px`;
      if (!activated) {
        activated = true;
        document.body.classList.add('custom-cursor-active');
      }
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      document.body.classList.remove('custom-cursor-active');
      activated = false;
    });

    document.addEventListener('mouseover', (e) => {
      if (e.target.closest('button, a, input, select, textarea, label')) {
        ring.classList.add('expanded');
      } else {
        ring.classList.remove('expanded');
      }
    });

    function follow() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      ring.style.left = `${ringX}px`;
      ring.style.top = `${ringY}px`;
      requestAnimationFrame(follow);
    }
    requestAnimationFrame(follow);
  }

  function initAllEffects() {
    initCustomCursor();
  }

  global.PlannerEffects = {
    BUILTIN_TONES,
    initAllEffects,
    saveCustomAlarmAudio,
    loadCustomAlarmAudio: loadCustomAlarmRecord,
    deleteCustomAlarmAudio,
    startAlarmRing,
    stopAlarmRing,
    playTimerTick,
    previewTimerStyleSound,
    scrambleText
  };
})(window);
