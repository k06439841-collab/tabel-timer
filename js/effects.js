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
     2B. Studio-Grade Per-Timer Running Acoustics (Batman, Pixel, Flip, Minimal)
     - Crafted with micro-room stereo convolution, multi-layer physical transients,
       warm resonance bodies, and user-adjustable volume
     ------------------------------------------------------------------------ */
  let noiseBufferCache = null;
  let studioRoomConvolver = null;
  let studioDryGain = null;
  let studioWetGain = null;
  let timerMasterGain = null;
  let timerSoundVolume = 0.72; // 0.1 .. 1.0

  function setTimerSoundVolume(vol) {
    const v = Math.max(0.05, Math.min(1, Number(vol) || 0.72));
    timerSoundVolume = v;
    if (timerMasterGain && audioCtx) {
      try {
        timerMasterGain.gain.setTargetAtTime(v, audioCtx.currentTime, 0.02);
      } catch (_) {
        timerMasterGain.gain.value = v;
      }
    }
  }

  function getTimerAudioBus(ctx) {
    if (!timerMasterGain || timerMasterGain.context !== ctx) {
      timerMasterGain = ctx.createGain();
      timerMasterGain.gain.value = timerSoundVolume;

      // Subtle warm wooden-room impulse response (140ms stereo tail) for natural acoustic depth
      studioDryGain = ctx.createGain();
      studioDryGain.gain.value = 0.88;

      studioWetGain = ctx.createGain();
      studioWetGain.gain.value = 0.24;

      try {
        const len = Math.floor(ctx.sampleRate * 0.22);
        const ir = ctx.createBuffer(2, len, ctx.sampleRate);
        for (let ch = 0; ch < 2; ch++) {
          const data = ir.getChannelData(ch);
          for (let i = 0; i < len; i++) {
            const env = Math.pow(1 - i / len, 3.2);
            // Smooth filtered room reflection tail
            data[i] = (Math.random() * 2 - 1) * env * 0.45;
          }
        }
        studioRoomConvolver = ctx.createConvolver();
        studioRoomConvolver.buffer = ir;

        const wetLp = ctx.createBiquadFilter();
        wetLp.type = 'lowpass';
        wetLp.frequency.value = 2200;

        studioDryGain.connect(timerMasterGain);
        studioRoomConvolver.connect(wetLp);
        wetLp.connect(studioWetGain);
        studioWetGain.connect(timerMasterGain);
      } catch (_) {
        studioRoomConvolver = null;
        studioDryGain.connect(timerMasterGain);
      }

      timerMasterGain.connect(ctx.destination);
    }
    return { dry: studioDryGain, wet: studioRoomConvolver };
  }

  function connectToBus(node, bus, sendWet = true) {
    node.connect(bus.dry);
    if (sendWet && bus.wet) node.connect(bus.wet);
  }

  function getNoiseBuffer(ctx) {
    if (noiseBufferCache && noiseBufferCache.sampleRate === ctx.sampleRate) return noiseBufferCache;
    const len = Math.floor(ctx.sampleRate * 0.14);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBufferCache = buf;
    return buf;
  }

  // 1. Batman / Hero Chrono: Authentic Luxury Mechanical Watch Escapement (Swiss Tick-Tock)
  // 3 micro-events: crisp steel escapement release + warm wooden watch-case resonance + damped lock
  function playBatmanTick(tickCount, minuteAccent = false) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const bus = getTimerAudioBus(ctx);
      const now = ctx.currentTime;
      const isTick = (tickCount % 2) === 0;

      // Layer A: Precision steel pin micro-click (crisp 6ms air transient)
      const nSrc = ctx.createBufferSource();
      nSrc.buffer = getNoiseBuffer(ctx);
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(isTick ? 4200 : 3500, now);
      hp.Q.value = 3.2;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(isTick ? 0.14 : 0.1, now + 0.0012);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.009);
      nSrc.connect(hp);
      hp.connect(nGain);
      connectToBus(nGain, bus, true);
      nSrc.start(now);
      nSrc.stop(now + 0.012);

      // Layer B: Warm mahogany/brass case resonance (gives luxury bedside clock richness)
      const body = ctx.createOscillator();
      const bodyGain = ctx.createGain();
      body.type = 'sine';
      body.frequency.setValueAtTime(isTick ? 820 : 660, now + 0.002);
      body.frequency.exponentialRampToValueAtTime(isTick ? 390 : 310, now + 0.022);
      bodyGain.gain.setValueAtTime(0.0001, now + 0.002);
      bodyGain.gain.linearRampToValueAtTime(isTick ? 0.11 : 0.085, now + 0.004);
      bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
      body.connect(bodyGain);
      connectToBus(bodyGain, bus, true);
      body.start(now + 0.002);
      body.stop(now + 0.032);

      // Layer C: Subtle secondary escapement pallet lock (8ms later — hallmark of real watches!)
      const lock = ctx.createOscillator();
      const lockGain = ctx.createGain();
      lock.type = 'triangle';
      lock.frequency.setValueAtTime(isTick ? 2100 : 1780, now + 0.0075);
      lockGain.gain.setValueAtTime(0.0001, now + 0.0075);
      lockGain.gain.linearRampToValueAtTime(0.032, now + 0.009);
      lockGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.016);
      lock.connect(lockGain);
      connectToBus(lockGain, bus, false);
      lock.start(now + 0.0075);
      lock.stop(now + 0.019);

      // Soft brass harmonic chime accent when a full minute rolls over
      if (minuteAccent) {
        const bell = ctx.createOscillator();
        const bGain = ctx.createGain();
        bell.type = 'sine';
        bell.frequency.setValueAtTime(1046.5, now + 0.015);
        bGain.gain.setValueAtTime(0.0001, now + 0.015);
        bGain.gain.linearRampToValueAtTime(0.055, now + 0.025);
        bGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
        bell.connect(bGain);
        connectToBus(bGain, bus, true);
        bell.start(now + 0.015);
        bell.stop(now + 0.4);
      }
    } catch (_) {}
  }

  // 2. Pixel Tomato: Cozy Warm Lo-Fi Retro Desk Pomodoro (soft kalimba/woodblock chip pluck)
  function playPixelTick(tickCount, minuteAccent = false) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const bus = getTimerAudioBus(ctx);
      const now = ctx.currentTime;
      const isEven = (tickCount % 2) === 0;

      // Soft low-passed triangle/pulse retro pluck (warm & cozy, zero harsh buzz)
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      const baseFreq = isEven ? 587.33 : 440.0; // Warm D5 / A4 lo-fi pendulum
      osc.frequency.setValueAtTime(baseFreq * 1.03, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.018);

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1850, now);
      lp.frequency.exponentialRampToValueAtTime(680, now + 0.065);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(isEven ? 0.11 : 0.08, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.072);

      osc.connect(lp);
      lp.connect(gain);
      connectToBus(gain, bus, true);
      osc.start(now);
      osc.stop(now + 0.08);

      // Tiny crisp 8-bit sparkle overtone
      const over = ctx.createOscillator();
      const oGain = ctx.createGain();
      over.type = 'sine';
      over.frequency.setValueAtTime(baseFreq * 2, now);
      oGain.gain.setValueAtTime(0.0001, now);
      oGain.gain.linearRampToValueAtTime(0.025, now + 0.003);
      oGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
      over.connect(oGain);
      connectToBus(oGain, bus, false);
      over.start(now);
      over.stop(now + 0.038);

      // Cute cozy 2-note retro chime on minute change!
      if (minuteAccent) {
        [659.25, 880].forEach((f, idx) => {
          const t = now + 0.06 + idx * 0.075;
          const mOsc = ctx.createOscillator();
          const mGain = ctx.createGain();
          mOsc.type = 'triangle';
          mOsc.frequency.setValueAtTime(f, t);
          mGain.gain.setValueAtTime(0.0001, t);
          mGain.gain.linearRampToValueAtTime(0.075, t + 0.008);
          mGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
          mOsc.connect(mGain);
          connectToBus(mGain, bus, true);
          mOsc.start(t);
          mOsc.stop(t + 0.18);
        });
      }
    } catch (_) {}
  }

  // 3. Vertical Flip Clock: Ultra-Realistic Mechanical Split-Flap Clack (Braun / Airport Board)
  // Physical 3-stage flip: gear release -> matte card snap -> hollow cabinet landing thump
  function playFlipFlap(doubleClack = false) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const bus = getTimerAudioBus(ctx);
      const cards = doubleClack ? [{ off: 0, pitch: 1.0, amp: 1.0 }, { off: 0.078, pitch: 0.84, amp: 1.15 }] : [{ off: 0, pitch: 1.0, amp: 0.88 }];

      cards.forEach(({ off, pitch, amp }) => {
        const t = ctx.currentTime + off;

        // Stage 1 (0ms): Tiny gear tooth slip
        const gear = ctx.createOscillator();
        const gGain = ctx.createGain();
        gear.type = 'triangle';
        gear.frequency.setValueAtTime(2400 * pitch, t);
        gGain.gain.setValueAtTime(0.0001, t);
        gGain.gain.linearRampToValueAtTime(0.032 * amp, t + 0.0015);
        gGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.007);
        gear.connect(gGain);
        connectToBus(gGain, bus, false);
        gear.start(t);
        gear.stop(t + 0.009);

        // Stage 2 (9ms): Matte plastic card snap (dual-band shaped noise burst)
        const tSnap = t + 0.009;
        const src = ctx.createBufferSource();
        src.buffer = getNoiseBuffer(ctx);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1650 * pitch, tSnap);
        bp.Q.value = 1.65;
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.0001, tSnap);
        nGain.gain.linearRampToValueAtTime(0.16 * amp, tSnap + 0.0025);
        nGain.gain.exponentialRampToValueAtTime(0.0001, tSnap + 0.036);
        src.connect(bp);
        bp.connect(nGain);
        connectToBus(nGain, bus, true);
        src.start(tSnap);
        src.stop(tSnap + 0.042);

        // Stage 3 (14ms): Warm damped hollow plastic cabinet thud
        const tThud = t + 0.013;
        const thud = ctx.createOscillator();
        const tGain = ctx.createGain();
        thud.type = 'sine';
        thud.frequency.setValueAtTime(265 * pitch, tThud);
        thud.frequency.exponentialRampToValueAtTime(86 * pitch, tThud + 0.038);
        tGain.gain.setValueAtTime(0.0001, tThud);
        tGain.gain.linearRampToValueAtTime(0.13 * amp, tThud + 0.003);
        tGain.gain.exponentialRampToValueAtTime(0.0001, tThud + 0.048);
        thud.connect(tGain);
        connectToBus(tGain, bus, true);
        thud.start(tThud);
        thud.stop(tThud + 0.055);
      });
    } catch (_) {}
  }

  // 4. Minimal Breathing Pulse: Lush Warm Singing-Bowl / Deep Focus Harmonic Swell (every 3s)
  function playMinimalPulse(tickCount, forcePlay = false) {
    if (!forcePlay && (tickCount % 3) !== 0) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const bus = getTimerAudioBus(ctx);
      const now = ctx.currentTime;
      const chordCycle = Math.floor(tickCount / 3) % 2;
      // Alternates gently between warm Cmaj9 bowl and Fmaj7 bowl for lush meditative calm
      const freqs = chordCycle === 0
        ? [174.61, 261.63, 392.0, 523.25]   // F3 + C4 + G4 + C5 (open warm fifths)
        : [196.0, 293.66, 392.0, 587.33];   // G3 + D4 + G4 + D5
      const weights = [0.065, 0.055, 0.035, 0.02];

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(620, now);
      lp.frequency.linearRampToValueAtTime(1150, now + 0.52);
      lp.frequency.exponentialRampToValueAtTime(480, now + 2.1);

      const envGain = ctx.createGain();
      envGain.gain.setValueAtTime(0.0001, now);
      envGain.gain.linearRampToValueAtTime(0.9, now + 0.48);
      envGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.15);

      lp.connect(envGain);
      connectToBus(envGain, bus, true);

      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const voiceGain = ctx.createGain();
        osc.type = 'sine';
        // Subtle organic detuning on top shimmer voice like a real crystal bowl
        osc.frequency.setValueAtTime(idx === 3 ? f + 1.4 : f, now);
        voiceGain.gain.value = weights[idx];
        osc.connect(voiceGain);
        voiceGain.connect(lp);
        osc.start(now);
        osc.stop(now + 2.25);
      });
    } catch (_) {}
  }

  function playTimerTick(style = 'batman', tickCount = 0, minuteFlipped = false) {
    if (style === 'pixel') playPixelTick(tickCount, minuteFlipped);
    else if (style === 'flip') playFlipFlap(minuteFlipped);
    else if (style === 'minimal') playMinimalPulse(tickCount, false);
    else playBatmanTick(tickCount, minuteFlipped);
  }

  function previewTimerStyleSound(style = 'batman') {
    if (style === 'minimal') {
      playMinimalPulse(0, true);
      return;
    }
    if (style === 'flip') {
      playFlipFlap(false);
      setTimeout(() => playFlipFlap(true), 460);
      return;
    }
    if (style === 'pixel') {
      playPixelTick(0, false);
      setTimeout(() => playPixelTick(1, false), 340);
      setTimeout(() => playPixelTick(2, true), 680);
      return;
    }
    playBatmanTick(0, false);
    setTimeout(() => playBatmanTick(1, false), 420);
    setTimeout(() => playBatmanTick(2, false), 840);
    setTimeout(() => playBatmanTick(3, true), 1260);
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
    setTimerSoundVolume,
    scrambleText
  };
})(window);
