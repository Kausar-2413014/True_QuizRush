'use client';

export type QuizSoundKey = 'correct' | 'wrong' | 'spinningWheel';

const SOUND_PATHS: Record<QuizSoundKey, string> = {
  correct: '/sounds/correct.mp3',
  wrong: '/sounds/wrong.mp3',
  spinningWheel: '/sounds/spinning-wheel.mp3',
};

// Fallback offset (detik) jika Web Audio API belum selesai decode saat klik pertama
const FALLBACK_START_OFFSET: Record<QuizSoundKey, number> = {
  correct: 0,
  wrong: 1.6,
  spinningWheel: 0,
};

const MUTE_STORAGE_KEY = 'quizrush_sfx_muted';

const audioCache: Partial<Record<QuizSoundKey, HTMLAudioElement>> = {};

interface DecodedSfxEntry {
  buffer: AudioBuffer;
  startOffset: number;
}

let sharedAudioCtx: AudioContext | null = null;
let unlockListenersAttached = false;
const decodedSfxCache: Partial<Record<QuizSoundKey, DecodedSfxEntry>> = {};
const decodingPromises: Partial<Record<QuizSoundKey, Promise<void>>> = {};
const activeBufferSources: Partial<Record<QuizSoundKey, AudioBufferSourceNode>> =
  {};

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (sharedAudioCtx && sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = null;
  }
  if (!sharedAudioCtx) {
    const AudioCtxCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtxCtor) return null;
    try {
      sharedAudioCtx = new AudioCtxCtor();
    } catch {
      return null;
    }
  }
  return sharedAudioCtx;
}

function unlockAudioOnGesture(): void {
  const ctx = getAudioContext();
  if (ctx && ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }
}

function ensureAudioUnlockListeners(): void {
  if (typeof window === 'undefined' || unlockListenersAttached) return;
  unlockListenersAttached = true;

  const events: Array<keyof WindowEventMap> = [
    'pointerdown',
    'touchstart',
    'keydown',
    'click',
  ];
  events.forEach((evt) => {
    window.addEventListener(evt, unlockAudioOnGesture, {
      capture: true,
      passive: true,
    });
  });
}

/**
 * Memindai sample PCM untuk menemukan titik bunyi pertama agar keheningan awal
 * (leading silence) pada file audio otomatis dilewati tanpa jeda.
 */
function detectFirstAudibleOffset(
  buffer: AudioBuffer,
  threshold = 0.012,
): number {
  const numChannels = buffer.numberOfChannels;
  const length = buffer.length;
  const channels: Float32Array[] = [];
  for (let c = 0; c < numChannels; c++) {
    channels.push(buffer.getChannelData(c));
  }

  for (let i = 0; i < length; i++) {
    for (let c = 0; c < numChannels; c++) {
      if (Math.abs(channels[c][i]) >= threshold) {
        const rawSec = i / buffer.sampleRate;
        const maxSafeOffset = Math.max(0, buffer.duration - 0.25);
        // Beri pre-roll sangat kecil (5 ms) agar awal suara tetap mulus
        return Math.min(maxSafeOffset, Math.max(0, rawSec - 0.005));
      }
    }
  }
  return 0;
}

function ensureDecodedSfx(key: QuizSoundKey): Promise<void> {
  if (decodedSfxCache[key]) return Promise.resolve();
  if (decodingPromises[key]) return decodingPromises[key]!;

  const ctx = getAudioContext();
  if (!ctx) return Promise.resolve();

  const task = fetch(SOUND_PATHS[key])
    .then((res) =>
      res.ok ? res.arrayBuffer() : Promise.reject(new Error('HTTP')),
    )
    .then((arrayBuf) => ctx.decodeAudioData(arrayBuf.slice(0)))
    .then((decoded) => {
      decodedSfxCache[key] = {
        buffer: decoded,
        startOffset:
          key === 'spinningWheel' ? 0 : detectFirstAudibleOffset(decoded),
      };
    })
    .catch(() => {
      // Gunakan fallback HTMLAudioElement jika decode gagal
    })
    .finally(() => {
      delete decodingPromises[key];
    });

  decodingPromises[key] = task;
  return task;
}

function getAudioElement(key: QuizSoundKey): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (!audioCache[key]) {
    const audio = new Audio(SOUND_PATHS[key]);
    audio.preload = 'auto';
    audio.volume = key === 'spinningWheel' ? 0.8 : 0.9;
    audioCache[key] = audio;
  }
  return audioCache[key] ?? null;
}

export function isQuizSoundMuted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setQuizSoundMuted(muted: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MUTE_STORAGE_KEY, muted ? 'true' : 'false');
  } catch {
    // Abaikan jika storage tidak tersedia
  }
  if (muted) {
    stopAllQuizSounds();
  }
}

export function preloadQuizSounds(): void {
  if (typeof window === 'undefined') return;
  ensureAudioUnlockListeners();

  const ctx = getAudioContext();
  if (ctx && ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }

  (['correct', 'wrong', 'spinningWheel'] as QuizSoundKey[]).forEach((key) => {
    const el = getAudioElement(key);
    // Jangan panggil load() jika metadata sudah termuat agar tidak me-reset buffer
    if (el && el.readyState === 0) {
      el.load();
    }
    void ensureDecodedSfx(key);
  });
}

function stopBufferSource(key: QuizSoundKey): void {
  const src = activeBufferSources[key];
  if (!src) return;
  try {
    src.stop();
    src.disconnect();
  } catch {
    // Abaikan jika sudah berhenti
  }
  delete activeBufferSources[key];
}

function stopSound(key: QuizSoundKey): void {
  stopBufferSource(key);
  const el = audioCache[key];
  if (!el) return;
  try {
    el.pause();
    if (el.readyState >= 1) {
      el.currentTime = 0;
    }
  } catch {
    // Abaikan jika audio belum siap
  }
}

export function stopSpinningWheelSound(): void {
  stopSound('spinningWheel');
}

export function stopAllQuizSounds(): void {
  stopSound('correct');
  stopSound('wrong');
  stopSound('spinningWheel');
}

function playViaBuffer(
  ctx: AudioContext,
  key: QuizSoundKey,
  decoded: DecodedSfxEntry,
  playbackRate = 1,
  gainLevel = 0.9,
): boolean {
  stopBufferSource(key);
  try {
    const source = ctx.createBufferSource();
    source.buffer = decoded.buffer;
    source.playbackRate.value = playbackRate;
    const gain = ctx.createGain();
    gain.gain.value = gainLevel;
    source.connect(gain);
    gain.connect(ctx.destination);
    source.onended = () => {
      if (activeBufferSources[key] === source) {
        delete activeBufferSources[key];
      }
    };
    activeBufferSources[key] = source;
    source.start(0, decoded.startOffset);
    return true;
  } catch {
    return false;
  }
}

function safeSeekAndPlayHtmlAudio(
  key: QuizSoundKey,
  desiredOffset: number,
  onBlockedFallback?: () => void,
): HTMLAudioElement | null {
  const el = getAudioElement(key);
  if (!el) return null;

  try {
    el.pause();
  } catch {
    // Abaikan
  }

  const applyOffset = () => {
    try {
      if (Number.isFinite(el.duration) && el.duration > 0.3) {
        const clamped = Math.min(
          Math.max(0, desiredOffset),
          Math.max(0, el.duration - 0.2),
        );
        el.currentTime = clamped;
      } else if (desiredOffset === 0) {
        el.currentTime = 0;
      }
    } catch {
      // Tetap lanjutkan play meski seek gagal
    }
  };

  if (el.readyState >= 1) {
    applyOffset();
  } else {
    el.addEventListener('loadedmetadata', applyOffset, { once: true });
  }

  try {
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        onBlockedFallback?.();
      });
    }
  } catch {
    onBlockedFallback?.();
  }

  return el;
}

function playInstantSfx(key: 'correct' | 'wrong'): void {
  if (isQuizSoundMuted()) return;
  ensureAudioUnlockListeners();

  const ctx = getAudioContext();
  const decoded = decodedSfxCache[key];

  // Jalur 1 (Tercepat & bebas jeda): Web Audio API ketika AudioContext sudah running
  if (ctx && decoded && ctx.state === 'running') {
    if (playViaBuffer(ctx, key, decoded, 1, 0.9)) {
      return;
    }
  }

  // Pastikan AudioContext & decode disiapkan untuk bunyi berikutnya
  if (ctx && ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }
  if (!decoded) {
    void ensureDecodedSfx(key);
  }

  // Jalur 2 (Selalu berbunyi meski AudioContext masih suspended / belum decode):
  // HTMLAudioElement langsung diputar dalam gesture klik pengguna
  const desiredOffset = decoded?.startOffset ?? FALLBACK_START_OFFSET[key];
  safeSeekAndPlayHtmlAudio(key, desiredOffset, () => {
    if (ctx && decoded) {
      void ctx
        .resume()
        .then(() => {
          if (ctx.state === 'running') {
            playViaBuffer(ctx, key, decoded, 1, 0.9);
          }
        })
        .catch(() => {});
    }
  });
}

export function playCorrectSound(): void {
  stopSound('wrong');
  playInstantSfx('correct');
}

export function playWrongSound(): void {
  stopSound('correct');
  playInstantSfx('wrong');
}

export function playSpinningWheelSound(
  targetSelectSeconds = 5,
): HTMLAudioElement | null {
  stopSound('correct');
  stopSound('wrong');
  stopSound('spinningWheel');
  if (isQuizSoundMuted()) return null;
  ensureAudioUnlockListeners();

  const ctx = getAudioContext();
  if (ctx && ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }
  if (!decodedSfxCache.spinningWheel) {
    void ensureDecodedSfx('spinningWheel');
  }

  const el = getAudioElement('spinningWheel');
  if (!el) return null;

  // Puncak bunyi "ding" kemenangan pada spinning-wheel.mp3 berada di ~9,0 detik
  // dari total ~11 detik, sehingga playbackRate disesuaikan agar tepat mendarat di 5 detik.
  const computeSyncedRate = (durationSec?: number): number => {
    const dingMarkSec =
      durationSec && Number.isFinite(durationSec) && durationSec > 1
        ? durationSec * 0.815
        : 9.0;
    return Math.min(
      2.5,
      Math.max(0.75, dingMarkSec / Math.max(1, targetSelectSeconds)),
    );
  };

  const applySyncedRate = () => {
    el.playbackRate = computeSyncedRate(el.duration);
    if ('preservesPitch' in el) {
      el.preservesPitch = true;
    }
  };

  const fallbackToWebAudio = () => {
    const decoded = decodedSfxCache.spinningWheel;
    if (!ctx || !decoded) return;
    const rate = computeSyncedRate(decoded.buffer.duration);
    if (ctx.state === 'running') {
      playViaBuffer(ctx, 'spinningWheel', decoded, rate, 0.82);
    } else {
      void ctx
        .resume()
        .then(() => {
          if (ctx.state === 'running') {
            playViaBuffer(ctx, 'spinningWheel', decoded, rate, 0.82);
          }
        })
        .catch(() => {});
    }
  };

  applySyncedRate();
  if (!Number.isFinite(el.duration) || el.duration <= 0) {
    el.addEventListener('loadedmetadata', applySyncedRate, { once: true });
  }

  return safeSeekAndPlayHtmlAudio('spinningWheel', 0, fallbackToWebAudio);
}
