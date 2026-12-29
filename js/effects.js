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

  let pinkNoiseBufferCache = null;

  function getPinkNoiseBuffer(ctx) {
    if (pinkNoiseBufferCache && pinkNoiseBufferCache.sampleRate === ctx.sampleRate) return pinkNoiseBufferCache;
    const len = Math.floor(ctx.sampleRate * 2.2);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.055;
        b6 = white * 0.115926;
      }
    }
    pinkNoiseBufferCache = buf;
    return buf;
  }

  // 1. Batman / Hero Chrono: Quiet, velvety luxury analog wristwatch tick-tock
  // Ultra-refined, short muted wooden-steel tick (never sharp or metallic-piercing)
  function playBatmanTick(tickCount, minuteAccent = false) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const bus = getTimerAudioBus(ctx);
      const now = ctx.currentTime;
      const isTick = (tickCount % 2) === 0;

      // Crisp muted tactile click (warm bandpass 1750 / 1380 Hz — zero ear fatigue)
      const nSrc = ctx.createBufferSource();
      nSrc.buffer = getNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(isTick ? 1780 : 1380, now);
      bp.Q.value = 2.8;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(isTick ? 0.085 : 0.058, now + 0.0012);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.011);
      nSrc.connect(bp);
      bp.connect(nGain);
      connectToBus(nGain, bus, true);
      nSrc.start(now);
      nSrc.stop(now + 0.015);

      // Soft warm wood/watch-case body pulse underneath
      const body = ctx.createOscillator();
      const bGain = ctx.createGain();
      body.type = 'sine';
      body.frequency.setValueAtTime(isTick ? 420 : 340, now + 0.001);
      body.frequency.exponentialRampToValueAtTime(isTick ? 185 : 155, now + 0.016);
      bGain.gain.setValueAtTime(0.0001, now + 0.001);
      bGain.gain.linearRampToValueAtTime(isTick ? 0.052 : 0.036, now + 0.003);
      bGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);
      body.connect(bGain);
      connectToBus(bGain, bus, false);
      body.start(now + 0.001);
      body.stop(now + 0.024);

      if (minuteAccent) {
        const bell = ctx.createOscillator();
        const bellGain = ctx.createGain();
        bell.type = 'sine';
        bell.frequency.setValueAtTime(523.25, now + 0.018);
        bellGain.gain.setValueAtTime(0.0001, now + 0.018);
        bellGain.gain.linearRampToValueAtTime(0.032, now + 0.035);
        bellGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
        bell.connect(bellGain);
        connectToBus(bellGain, bus, true);
        bell.start(now + 0.018);
        bell.stop(now + 0.45);
      }
    } catch (_) {}
  }

  // 2. Pixel Tomato: Satisfying soft tactile retro pocket-gadget / muted wooden bubble tap
  function playPixelTick(tickCount, minuteAccent = false) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const bus = getTimerAudioBus(ctx);
      const now = ctx.currentTime;
      const isEven = (tickCount % 2) === 0;

      // Soft woody-keycap "thock/pop" that feels cozy & playful without beeping
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(isEven ? 520 : 440, now);
      osc.frequency.exponentialRampToValueAtTime(isEven ? 290 : 250, now + 0.026);

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1200, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(isEven ? 0.07 : 0.052, now + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.034);

      osc.connect(lp);
      lp.connect(gain);
      connectToBus(gain, bus, true);
      osc.start(now);
      osc.stop(now + 0.04);

      if (minuteAccent) {
        [523.25, 659.25].forEach((f, idx) => {
          const t = now + 0.045 + idx * 0.085;
          const mOsc = ctx.createOscillator();
          const mGain = ctx.createGain();
          mOsc.type = 'sine';
          mOsc.frequency.setValueAtTime(f, t);
          mGain.gain.setValueAtTime(0.0001, t);
          mGain.gain.linearRampToValueAtTime(0.042, t + 0.012);
          mGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
          mOsc.connect(mGain);
          connectToBus(mGain, bus, true);
          mOsc.start(t);
          mOsc.stop(t + 0.25);
        });
      }
    } catch (_) {}
  }

  // 3. Vertical Flip Clock: Soothing matte paper/cardboard flip settle (library desk feel)
  function playFlipFlap(doubleClack = false) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const bus = getTimerAudioBus(ctx);
      const cards = doubleClack
        ? [{ off: 0, pitch: 1.0, amp: 0.9 }, { off: 0.085, pitch: 0.86, amp: 1.05 }]
        : [{ off: 0, pitch: 1.0, amp: 0.82 }];

      cards.forEach(({ off, pitch, amp }) => {
        const t = ctx.currentTime + off;

        // Soft matte paper-card brush & flip (warm low-mid filtered pink noise — ZERO harsh hiss)
        const src = ctx.createBufferSource();
        src.buffer = getPinkNoiseBuffer(ctx);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(920 * pitch, t);
        bp.Q.value = 1.25;
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.0001, t);
        nGain.gain.linearRampToValueAtTime(0.24 * amp, t + 0.006);
        nGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.044);
        src.connect(bp);
        bp.connect(nGain);
        connectToBus(nGain, bus, true);
        src.start(t, Math.random() * 0.6, 0.055);

        // Soft muted desk-cardboard settle tap
        const tTap = t + 0.014;
        const tap = ctx.createOscillator();
        const tGain = ctx.createGain();
        tap.type = 'sine';
        tap.frequency.setValueAtTime(195 * pitch, tTap);
        tap.frequency.exponentialRampToValueAtTime(78 * pitch, tTap + 0.032);
        tGain.gain.setValueAtTime(0.0001, tTap);
        tGain.gain.linearRampToValueAtTime(0.075 * amp, tTap + 0.004);
        tGain.gain.exponentialRampToValueAtTime(0.0001, tTap + 0.042);
        tap.connect(tGain);
        connectToBus(tGain, bus, true);
        tap.start(tTap);
        tap.stop(tTap + 0.048);
      });
    } catch (_) {}
  }

  // 4. Minimal Breathing Pulse: Deep-peace Zen Ocean Breath + Delicate Warm Kalimba Drop
  // Zero loud droning chords! Soft pink-noise coastal breeze swell + whisper-gentle serene pentatonic drop
  const ZEN_PENTATONIC = [392.0, 440.0, 523.25, 587.33, 493.88, 392.0]; // G4 A4 C5 D5 B4 G4 (pure calm harmony)

  function playMinimalPulse(tickCount, forcePlay = false) {
    if (!forcePlay && (tickCount % 3) !== 0) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const bus = getTimerAudioBus(ctx);
      const now = ctx.currentTime;

      // Layer A: Silky warm ocean-breeze / soft breathing air swell (pink noise through low-pass 460Hz)
      const air = ctx.createBufferSource();
      air.buffer = getPinkNoiseBuffer(ctx);
      const airLp = ctx.createBiquadFilter();
      airLp.type = 'lowpass';
      airLp.frequency.setValueAtTime(260, now);
      airLp.frequency.linearRampToValueAtTime(480, now + 0.85);
      airLp.frequency.exponentialRampToValueAtTime(220, now + 2.05);
      const airGain = ctx.createGain();
      airGain.gain.setValueAtTime(0.0001, now);
      airGain.gain.linearRampToValueAtTime(0.14, now + 0.78);
      airGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);
      air.connect(airLp);
      airLp.connect(airGain);
      connectToBus(airGain, bus, true);
      air.start(now, Math.random() * 0.1, 2.15);

      // Layer B: Delicate single whisper-warm Zen water-drop / soft harp harmonic (pure harmony, zero drone)
      const noteFreq = ZEN_PENTATONIC[Math.floor(tickCount / 3) % ZEN_PENTATONIC.length];
      const drop = ctx.createOscillator();
      const dropLp = ctx.createBiquadFilter();
      const dropGain = ctx.createGain();

      drop.type = 'sine';
      drop.frequency.setValueAtTime(noteFreq, now + 0.12);

      dropLp.type = 'lowpass';
      dropLp.frequency.value = 950;

      dropGain.gain.setValueAtTime(0.0001, now + 0.12);
      dropGain.gain.linearRampToValueAtTime(0.042, now + 0.22);
      dropGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);

      drop.connect(dropLp);
      dropLp.connect(dropGain);
      connectToBus(dropGain, bus, true);
      drop.start(now + 0.12);
      drop.stop(now + 1.9);

      // Subtle warm octave pillow underneath (-1 octave, ultra-faint)
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(noteFreq * 0.5, now + 0.12);
      subGain.gain.setValueAtTime(0.0001, now + 0.12);
      subGain.gain.linearRampToValueAtTime(0.022, now + 0.35);
      subGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.95);
      sub.connect(subGain);
      connectToBus(subGain, bus, true);
      sub.start(now + 0.12);
      sub.stop(now + 2.0);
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
      setTimeout(() => playMinimalPulse(6, true), 1150);
      return;
    }
    if (style === 'flip') {
      playFlipFlap(false);
      setTimeout(() => playFlipFlap(true), 480);
      return;
    }
    if (style === 'pixel') {
      playPixelTick(0, false);
      setTimeout(() => playPixelTick(1, false), 340);
      setTimeout(() => playPixelTick(2, true), 680);
      return;
    }
    playBatmanTick(0, false);
    setTimeout(() => playBatmanTick(1, false), 460);
    setTimeout(() => playBatmanTick(2, false), 920);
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
