'use client';

export type QuizSoundKey = 'correct' | 'wrong' | 'spinningWheel';

const SOUND_PATHS: Record<QuizSoundKey, string> = {
  correct: '/sounds/correct.mp3',
  wrong: '/sounds/wrong.mp3',
  spinningWheel: '/sounds/spinning-wheel.mp3',
};

// Fallback offset (detik) jika Web Audio API belum selesai decode saat klik pertama
const FALLBACK_START_OFFSET: Record<'correct' | 'wrong', number> = {
  correct: 0,
  wrong: 1.8,
};

const MUTE_STORAGE_KEY = 'quizrush_sfx_muted';

const audioCache: Partial<Record<QuizSoundKey, HTMLAudioElement>> = {};

interface DecodedSfxEntry {
  buffer: AudioBuffer;
  startOffset: number;
}

let sharedAudioCtx: AudioContext | null = null;
const decodedSfxCache: Partial<Record<'correct' | 'wrong', DecodedSfxEntry>> = {};
const decodingPromises: Partial<Record<'correct' | 'wrong', Promise<void>>> = {};
const activeBufferSources: Partial<
  Record<'correct' | 'wrong', AudioBufferSourceNode>
> = {};

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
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

/**
 * Memindai sample PCM untuk menemukan titik bunyi pertama agar keheningan awal
 * (leading silence) pada file audio otomatis dilewati tanpa jeda.
 */
function detectFirstAudibleOffset(
  buffer: AudioBuffer,
  threshold = 0.015,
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
        // Beri pre-roll sangat kecil (5 ms) agar awal suara tetap mulus
        return Math.max(0, rawSec - 0.005);
      }
    }
  }
  return 0;
}

function ensureDecodedSfx(key: 'correct' | 'wrong'): Promise<void> {
  if (decodedSfxCache[key]) return Promise.resolve();
  if (decodingPromises[key]) return decodingPromises[key]!;

  const ctx = getAudioContext();
  if (!ctx) return Promise.resolve();

  const task = fetch(SOUND_PATHS[key])
    .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error('HTTP'))))
    .then((arrayBuf) => ctx.decodeAudioData(arrayBuf.slice(0)))
    .then((decoded) => {
      decodedSfxCache[key] = {
        buffer: decoded,
        startOffset: detectFirstAudibleOffset(decoded),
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
    audio.volume = key === 'spinningWheel' ? 0.75 : 0.85;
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
  const ctx = getAudioContext();
  if (ctx && ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }
  (['correct', 'wrong', 'spinningWheel'] as QuizSoundKey[]).forEach((key) => {
    const el = getAudioElement(key);
    el?.load();
  });
  void ensureDecodedSfx('correct');
  void ensureDecodedSfx('wrong');
}

function stopBufferSource(key: 'correct' | 'wrong'): void {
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
  if (key === 'correct' || key === 'wrong') {
    stopBufferSource(key);
  }
  const el = audioCache[key];
  if (!el) return;
  try {
    el.pause();
    el.currentTime = 0;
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

function playInstantSfx(key: 'correct' | 'wrong'): void {
  if (isQuizSoundMuted()) return;

  const ctx = getAudioContext();
  const decoded = decodedSfxCache[key];

  if (ctx && decoded) {
    stopBufferSource(key);
    try {
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const source = ctx.createBufferSource();
      source.buffer = decoded.buffer;
      const gain = ctx.createGain();
      gain.gain.value = 0.88;
      source.connect(gain);
      gain.connect(ctx.destination);
      source.onended = () => {
        if (activeBufferSources[key] === source) {
          delete activeBufferSources[key];
        }
      };
      activeBufferSources[key] = source;
      source.start(0, decoded.startOffset);
      return;
    } catch {
      // Lanjut ke fallback HTMLAudioElement
    }
  } else {
    void ensureDecodedSfx(key);
  }

  // Fallback instan dengan offset awal langsung melewati bagian hening
  const el = getAudioElement(key);
  if (!el) return;
  try {
    el.pause();
    el.currentTime = FALLBACK_START_OFFSET[key];
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Abaikan jika diblokir kebijakan autoplay browser
      });
    }
  } catch {
    // Abaikan error playback
  }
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
  if (isQuizSoundMuted()) return null;
  const el = getAudioElement('spinningWheel');
  if (!el) return null;

  // Puncak bunyi "ding" kemenangan pada spinning-wheel.mp3 berada di ~9,0 detik
  // dari total ~11 detik, sehingga playbackRate disesuaikan agar tepat mendarat di 5 detik.
  const applySyncedRate = () => {
    const dingMarkSec =
      Number.isFinite(el.duration) && el.duration > 1
        ? el.duration * 0.815
        : 9.0;
    const rate = Math.min(
      2.5,
      Math.max(0.75, dingMarkSec / Math.max(1, targetSelectSeconds)),
    );
    el.playbackRate = rate;
    if ('preservesPitch' in el) {
      el.preservesPitch = true;
    }
  };

  try {
    el.pause();
    el.currentTime = 0;
    applySyncedRate();
    if (!Number.isFinite(el.duration) || el.duration <= 0) {
      el.addEventListener('loadedmetadata', applySyncedRate, { once: true });
    }
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Abaikan jika diblokir kebijakan autoplay browser
      });
    }
  } catch {
    // Abaikan error playback
  }
  return el;
}
