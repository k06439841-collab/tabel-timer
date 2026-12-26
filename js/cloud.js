/* ==========================================================================
   BATCOMPUTER CLOUD — Supabase Backend Integration (Web PWA + Future Mobile App)
   - Automatic zero-login Cloud Sync via PostgreSQL + Edge Function `planner-sync`
   - Cross-device Sync Code to link iPhone, PC, and future iOS/Android App
   - Server-side Gemini AI via Edge Function `nutrition-ai` (zero exposed keys!)
   © 2026 Kareem Hesham
   ========================================================================== */

(function (global) {
  'use strict';

  const SUPABASE_URL = 'https://awuknpdrkmdbrcvwnldj.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_PHNHSRaY_tDpPFEMEjTI4w_LGI_pmL9';
  const SYNC_KEY_STORAGE = 'kareem_planner_sync_key_v1';
  const LAST_SYNC_STORAGE = 'kareem_planner_last_sync_v1';

  const SYNC_ENDPOINT = `${SUPABASE_URL}/functions/v1/planner-sync`;
  const AI_ENDPOINT = `${SUPABASE_URL}/functions/v1/nutrition-ai`;

  let pushTimer = null;
  let aiConfigured = false;
  let syncStatusListener = null;

  function generateSyncKey() {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const bytes = new Uint8Array(16);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    const chars = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
    return `MP-${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}-${chars.slice(12, 16)}`;
  }

  function getSyncKey() {
    let key = '';
    try {
      key = (localStorage.getItem(SYNC_KEY_STORAGE) || '').trim();
    } catch (_) {}
    if (key.length < 16) {
      key = generateSyncKey();
      try {
        localStorage.setItem(SYNC_KEY_STORAGE, key);
      } catch (_) {}
    }
    return key;
  }

  function setSyncKey(newKey) {
    const clean = String(newKey || '').trim().toUpperCase();
    if (clean.length < 16 || clean.length > 128) {
      throw new Error('كود المزامنة غير صالح (يجب أن يكون 16 حرفاً على الأقل)');
    }
    try {
      localStorage.setItem(SYNC_KEY_STORAGE, clean);
    } catch (_) {}
    return clean;
  }

  function getLastSyncAt() {
    try {
      return localStorage.getItem(LAST_SYNC_STORAGE) || '';
    } catch (_) {
      return '';
    }
  }

  function setLastSyncAt(iso) {
    try {
      if (iso) localStorage.setItem(LAST_SYNC_STORAGE, iso);
    } catch (_) {}
  }

  function emitStatus(status, detail = '') {
    if (typeof syncStatusListener === 'function') {
      syncStatusListener(status, detail);
    }
  }

  function onSyncStatus(fn) {
    syncStatusListener = fn;
  }

  function buildHeaders(includeSyncKey = true) {
    const headers = {
      'Content-Type': 'application/json',
      apikey: SUPABASE_PUBLISHABLE_KEY
    };
    if (includeSyncKey) {
      headers['X-Sync-Key'] = getSyncKey();
    }
    return headers;
  }

  async function pullFromCloud() {
    if (!navigator.onLine) {
      emitStatus('offline');
      return { ok: false, offline: true };
    }
    emitStatus('syncing');
    try {
      const res = await fetch(SYNC_ENDPOINT, {
        method: 'GET',
        headers: buildHeaders(true)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
      if (data.updatedAt) setLastSyncAt(data.updatedAt);
      emitStatus('synced', data.updatedAt || new Date().toISOString());
      return { ok: true, exists: Boolean(data.exists), payload: data.payload || null, updatedAt: data.updatedAt || null };
    } catch (err) {
      emitStatus('offline', err.message);
      return { ok: false, error: err.message };
    }
  }

  async function pushToCloudNow(stateSnapshot) {
    if (!navigator.onLine) {
      emitStatus('offline');
      return { ok: false, offline: true };
    }
    emitStatus('syncing');
    try {
      const res = await fetch(SYNC_ENDPOINT, {
        method: 'POST',
        headers: buildHeaders(true),
        body: JSON.stringify({ payload: stateSnapshot })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
      const stamp = data.updatedAt || new Date().toISOString();
      setLastSyncAt(stamp);
      emitStatus('synced', stamp);
      return { ok: true, updatedAt: stamp, counts: data.counts || null };
    } catch (err) {
      emitStatus('offline', err.message);
      return { ok: false, error: err.message };
    }
  }

  function schedulePush(stateSnapshot) {
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(() => {
      pushTimer = null;
      pushToCloudNow(stateSnapshot);
    }, 850);
  }

  async function checkCloudAiStatus() {
    try {
      const res = await fetch(AI_ENDPOINT, {
        method: 'GET',
        headers: buildHeaders(false)
      });
      if (!res.ok) return false;
      const data = await res.json();
      aiConfigured = Boolean(data && data.configured);
      return aiConfigured;
    } catch (_) {
      return false;
    }
  }

  function isCloudAiReady() {
    return aiConfigured;
  }

  async function chatWithCloudAi({ text, image, history = [], signal = undefined, todayDate = '' }) {
    const res = await fetch(AI_ENDPOINT, {
      method: 'POST',
      headers: buildHeaders(true),
      signal,
      body: JSON.stringify({
        text: text || '',
        imageBase64: image && image.base64 ? image.base64 : '',
        mimeType: image && image.mimeType ? image.mimeType : 'image/jpeg',
        todayDate: todayDate || new Date().toISOString().slice(0, 10),
        history: (history || []).slice(-10).map((m) => ({ role: m.role, text: m.text || '' }))
      })
    });

    const data = await res.json();
    if (res.status === 429 && data?.rateLimited) {
      aiConfigured = true;
      return {
        reply: data.error || 'وصلت للحد اليومي للرسائل — جرب تاني بكرة!',
        meal: null,
        scheduleItems: null,
        goal: null,
        calendarEvent: null,
        rateLimited: true,
        source: 'ai'
      };
    }
    if (!res.ok) {
      const err = new Error(data?.error || `HTTP ${res.status}`);
      err.notConfigured = data?.configured === false;
      throw err;
    }
    aiConfigured = true;
    return data;
  }

  global.PlannerCloud = {
    SUPABASE_URL,
    getSyncKey,
    setSyncKey,
    getLastSyncAt,
    onSyncStatus,
    pullFromCloud,
    pushToCloudNow,
    schedulePush,
    checkCloudAiStatus,
    isCloudAiReady,
    chatWithCloudAi
  };
})(window);
