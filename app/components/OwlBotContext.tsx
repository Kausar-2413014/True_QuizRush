'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { apiClient } from '@/app/lib/api-client';

export type OwlMood =
  | 'idle'
  | 'greeting'
  | 'excited'
  | 'correct'
  | 'partial'
  | 'wrong'
  | 'alert'
  | 'celebrate'
  | 'encourage';

export interface OwlBubbleMessage {
  seq: number;
  mood: OwlMood;
  title: string;
  text: string;
  badge?: string;
  subBadge?: string;
  durationMs: number;
}

export interface OwlBotUserSnapshot {
  username: string;
  name: string;
  role: string;
  schoolLevel: string;
  avatarUrl?: string | null;
  coins?: number;
}

export interface NotifyAnswerParams {
  isCorrect: boolean;
  isPartial?: boolean;
  matchedKeywords?: number;
  totalKeywords?: number;
  pointsAdded: number;
  newPoints: number;
  newGrade: number;
  streak: number;
  prevStreak: number;
  answeredFast?: boolean;
  questionNumber: number;
  totalQuestions: number;
}

export interface NotifyQuizFinishedParams {
  quizTitle: string;
  finalGrade: number;
  earnedPoints: number;
  fullCorrectCount: number;
  partialCount: number;
  wrongCount: number;
  totalQuestions: number;
  coinsEarned?: number;
}

interface OwlBotContextValue {
  user: OwlBotUserSnapshot | null;
  isAuthenticated: boolean;
  isUlanganPlaying: boolean;
  isLatihanPlaying: boolean;
  mood: OwlMood;
  bubble: OwlBubbleMessage | null;
  setUlanganPlaying: (active: boolean) => void;
  setLatihanPlaying: (active: boolean) => void;
  reportPathname: (pathname: string | null) => void;
  dismissBubble: () => void;
  clearBubble: () => void;
  updateBubbleSubBadge: (subBadge: string) => void;
  notifyQuizStart: (params: {
    quizTitle: string;
    subject: string;
    totalQuestions: number;
  }) => void;
  notifyAnswerResult: (params: NotifyAnswerParams) => void;
  notifySavedAttempt: (params: {
    kind: 'second_chance' | 'extra_heart' | 'timeout_heart';
  }) => void;
  notifyTimeout: (params: { isLastQuestion: boolean }) => void;
  notifyPenalty: (params: { penalty: number; reason: string }) => void;
  notifyQuizFinished: (params: NotifyQuizFinishedParams) => void;
  sayCustom: (params: {
    mood?: OwlMood;
    title: string;
    text: string;
    badge?: string;
    subBadge?: string;
    durationMs?: number;
  }) => void;
}

const OwlBotContext = createContext<OwlBotContextValue | null>(null);

const CORRECT_COMMENTS = [
  'Hoot-hoot! Tepat sasaran! Otakmu tajam banget!',
  'Mantap jiwa! Jawabanmu 100% akurat!',
  'Cerdas sekali! Satu poin emas lagi masuk kantong!',
  'Luar biasa! Pertahankan fokus seperti ini ya!',
<<<<<<< HEAD
  'Tepat sekali! Rushi bangga lihat cara kamu menjawab!',
=======
  'Tepat sekali! Wowo bangga lihat cara kamu menjawab!',
>>>>>>> b21b9b5 (KACAU)
];

const FAST_CORRECT_COMMENTS = [
  'Secepat kilat! Baru muncul langsung dijawab benar!',
  'Refleks jenius! Cepat dan tepat sasaran!',
  'Wushhh! Jawaban super kilat dengan akurasi sempurna!',
];

const STREAK_COMMENTS = [
  'WOOOW! Kombo jawaban benarmu makin membara!',
  'On-fire banget! Jangan kasih kendor streak-nya!',
  'Tak terbendung! Burung hantu saja kagum lihat kombomu!',
];

const WRONG_COMMENTS = [
  'Ups, meleset sedikit! Jangan sedih, soal berikutnya pasti bisa!',
  'Hoot... belum tepat nih! Cek kunci jawabannya biar makin paham ya!',
  'Kurang tepat! Tarik napas sebentar, fokus lagi di soal selanjutnya!',
  'Belum beruntung di soal ini! Yuk bangkit dan balas di soal berikutnya!',
  'Jangan patah semangat! Salah saat latihan itu jalan menuju juara!',
];

function pickRandom(list: string[], seed: number): string {
  return list[Math.abs(seed) % list.length];
}

function getRankLetter(grade: number): 'S' | 'A' | 'B' | 'C' | 'D' {
  if (grade >= 90) return 'S';
  if (grade >= 80) return 'A';
  if (grade >= 70) return 'B';
  if (grade >= 55) return 'C';
  return 'D';
}

function isPublicRoute(pathname: string | null): boolean {
  if (!pathname) return true;
  const lower = pathname.toLowerCase();
  return lower === '/' || lower === '/login' || lower.startsWith('/login/');
}

function getRouteGreeting(
  pathname: string,
  firstName: string,
): { title: string; text: string; mood: OwlMood } | null {
  if (pathname === '/Dashboard') {
    return {
      mood: 'greeting',
      title: `Halo, ${firstName}!`,
<<<<<<< HEAD
      text: 'Aku Rushi, asisten burung hantu QuizRush! Klik aku untuk shortcut navigasi cepat ke semua fitur.',
=======
      text: 'Aku Wowo, asisten burung hantu QuizRush! Klik aku untuk shortcut navigasi cepat ke semua fitur.',
>>>>>>> b21b9b5 (KACAU)
    };
  }
  if (pathname.startsWith('/Achievement')) {
    return {
      mood: 'excited',
      title: 'Ruang Pencapaian',
      text: 'Klaim hadiah misi tantanganmu dan koleksi semua 16 lencana eksklusif QuizRush!',
    };
  }
  if (pathname.startsWith('/Shop')) {
    return {
      mood: 'excited',
      title: 'Power-Up Shop',
      text: 'Tukarkan koinmu dengan Power-Up favorit! Semua item otomatis masuk ke Tas saat Quiz Latihan.',
    };
  }
  if (pathname.startsWith('/Progress')) {
    return {
      mood: 'greeting',
      title: 'Analitik Belajar',
      text: `Pantau grafik perkembangan skor, akurasi, dan riwayat latihanmu di sini, ${firstName}!`,
    };
  }
  if (pathname.startsWith('/Class')) {
    return {
      mood: 'greeting',
      title: 'Ruang Kelas Digital',
      text: 'Cek materi terbaru, kumpulkan tugas tepat waktu, atau ikuti kuis dari pengajarmu!',
    };
  }
  if (pathname.startsWith('/Createquiz')) {
    return {
      mood: 'excited',
      title: 'Quiz Studio',
      text: 'Rancang soal PG atau Esai seru lengkap dengan 13 Mini-Game dan Power-Up interaktif!',
    };
  }
  if (pathname.startsWith('/Account')) {
    return {
      mood: 'greeting',
      title: 'Profil & Kode Quiz',
      text: 'Atur avatar kerenmu atau salin kode 6 digit dari kuis yang pernah kamu buat.',
    };
  }
  return null;
}

export function OwlBotProvider({ children }: { children: React.ReactNode }) {
  const [pathname, setPathname] = useState<string | null>(null);

  const [user, setUser] = useState<OwlBotUserSnapshot | null>(null);
  const [hasToken, setHasToken] = useState<boolean>(false);
  const [isUlanganPlaying, setIsUlanganPlaying] = useState<boolean>(false);
  const [isLatihanPlaying, setIsLatihanPlaying] = useState<boolean>(false);
  const [mood, setMood] = useState<OwlMood>('idle');
  const [bubble, setBubble] = useState<OwlBubbleMessage | null>(null);

  const seqRef = useRef<number>(0);
  const bubbleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const moodTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastGreetedRouteRef = useRef<string>('');

  const clearTimers = useCallback(() => {
    if (bubbleTimerRef.current) {
      clearTimeout(bubbleTimerRef.current);
      bubbleTimerRef.current = null;
    }
    if (moodTimerRef.current) {
      clearTimeout(moodTimerRef.current);
      moodTimerRef.current = null;
    }
  }, []);

  const pushBubble = useCallback(
    (payload: Omit<OwlBubbleMessage, 'seq'>) => {
      clearTimers();
      seqRef.current += 1;
      const nextMsg: OwlBubbleMessage = {
        ...payload,
        seq: seqRef.current,
      };
      setMood(payload.mood);
      setBubble(nextMsg);

      if (payload.durationMs > 0) {
        bubbleTimerRef.current = setTimeout(() => {
          setBubble((prev) => (prev?.seq === nextMsg.seq ? null : prev));
        }, payload.durationMs);

        moodTimerRef.current = setTimeout(() => {
          setMood('idle');
        }, payload.durationMs + 400);
      }
    },
    [clearTimers],
  );

  const dismissBubble = useCallback(() => {
    clearTimers();
    setBubble(null);
    setMood('idle');
  }, [clearTimers]);

  const clearBubble = useCallback(() => {
    clearTimers();
    setBubble(null);
    setMood('idle');
  }, [clearTimers]);

  const updateBubbleSubBadge = useCallback((subBadge: string) => {
    setBubble((prev) => (prev ? { ...prev, subBadge } : prev));
  }, []);

  const reportPathname = useCallback((nextPath: string | null) => {
    setPathname((prev) => (prev === nextPath ? prev : nextPath));
  }, []);

  // Sinkronisasi sesi autentikasi setelah login / logout
  const syncAuth = useCallback(async () => {
    if (pathname === null || isPublicRoute(pathname)) {
      setHasToken(false);
      setUser(null);
      return;
    }

    const tokenPresent = apiClient.hasToken();
    setHasToken(tokenPresent);

    if (!tokenPresent) {
      setUser(null);
      lastGreetedRouteRef.current = '';
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('quizrush_owl_welcomed');
      }
      return;
    }

    try {
      const me = await apiClient.getCurrentUser();
      if (me && me.username) {
        setUser({
          username: me.username,
          name: me.name || me.username,
          role: me.role || 'Student',
          schoolLevel: me.schoolLevel || 'SMP',
          avatarUrl: me.avatarUrl,
          coins: me.coins,
        });
      } else {
        setHasToken(false);
        setUser(null);
      }
    } catch {
      // Biarkan state sebelumnya jika hanya gangguan jaringan sesaat
    }
  }, [pathname]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void syncAuth();
    }, 0);
    return () => clearTimeout(timer);
  }, [syncAuth]);

  useEffect(() => {
    const handleAuthEvent = () => {
      void syncAuth();
    };
    window.addEventListener('quizrush:auth-change', handleAuthEvent);
    window.addEventListener('storage', handleAuthEvent);
    return () => {
      window.removeEventListener('quizrush:auth-change', handleAuthEvent);
      window.removeEventListener('storage', handleAuthEvent);
    };
  }, [syncAuth]);

  // Reset flag arena bila user berpindah keluar dari halaman /Play/
  useEffect(() => {
    if (pathname && !pathname.startsWith('/Play/')) {
      const timer = setTimeout(() => {
        setIsUlanganPlaying(false);
        setIsLatihanPlaying(false);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  // Sapaan kontekstual ringan saat berpindah halaman utama setelah login
  useEffect(() => {
    if (
      !user ||
      !pathname ||
      isPublicRoute(pathname) ||
      pathname.startsWith('/Play/')
    ) {
      return;
    }

    const routeKey = pathname.split('/')[1] || 'Dashboard';
    if (lastGreetedRouteRef.current === routeKey) return;
    lastGreetedRouteRef.current = routeKey;

    const firstName = user.name.trim().split(/\s+/)[0] || user.name;
    const greeting = getRouteGreeting(pathname, firstName);
    if (!greeting) return;

    const isFirstDashboardGreeting =
      routeKey === 'Dashboard' &&
      typeof window !== 'undefined' &&
      !sessionStorage.getItem('quizrush_owl_welcomed');

    if (isFirstDashboardGreeting && typeof window !== 'undefined') {
      sessionStorage.setItem('quizrush_owl_welcomed', '1');
    }

    const timer = setTimeout(() => {
      pushBubble({
        mood: greeting.mood,
        title: greeting.title,
        text: greeting.text,
        durationMs: isFirstDashboardGreeting ? 7500 : 4800,
      });
    }, 320);

    return () => clearTimeout(timer);
  }, [pathname, user, pushBubble]);

  const setUlanganPlaying = useCallback(
    (active: boolean) => {
      setIsUlanganPlaying(active);
      if (active) {
        clearTimers();
        setBubble(null);
        setMood('idle');
      }
    },
    [clearTimers],
  );

  const setLatihanPlaying = useCallback((active: boolean) => {
    setIsLatihanPlaying(active);
  }, []);

  const notifyQuizStart = useCallback(
    ({
      quizTitle,
      subject,
      totalQuestions,
    }: {
      quizTitle: string;
      subject: string;
      totalQuestions: number;
    }) => {
      const firstName = user?.name?.trim().split(/\s+/)[0] || 'Sobat';
      pushBubble({
        mood: 'excited',
        title: 'Semangat Latihan!',
        text: `Ayo taklukkan ${totalQuestions} soal "${quizTitle}" (${subject}), ${firstName}! Fokus dan raih kombo tertinggi!`,
        badge: `${totalQuestions} Soal`,
        durationMs: 5200,
      });
    },
    [pushBubble, user?.name],
  );

  const notifyAnswerResult = useCallback(
    ({
      isCorrect,
      isPartial,
      matchedKeywords,
      totalKeywords,
      pointsAdded,
      newGrade,
      streak,
      prevStreak,
      answeredFast,
      questionNumber,
      totalQuestions,
    }: NotifyAnswerParams) => {
      const seed = seqRef.current + questionNumber + Math.round(newGrade);

      if (isPartial) {
        pushBubble({
          mood: 'partial',
          title: 'Hampir Sempurna!',
          text: `Kamu mencocokkan ${matchedKeywords ?? 0}/${totalKeywords ?? 0} kata kunci! Lumayan banget, nilaimu sekarang ${Math.round(newGrade)}.`,
          badge: `+${pointsAdded} Poin`,
          subBadge: `Nilai Sementara: ${Math.round(newGrade)}`,
          durationMs: 6500,
        });
        return;
      }

      if (isCorrect) {
        let comment = pickRandom(CORRECT_COMMENTS, seed);
        let title = 'Jawaban Benar!';

        if (streak >= 3) {
          title = `Kombo ${streak}x Beruntun!`;
          comment = pickRandom(STREAK_COMMENTS, seed);
        } else if (answeredFast) {
          title = 'Cepat & Tepat!';
          comment = pickRandom(FAST_CORRECT_COMMENTS, seed);
        }

        pushBubble({
          mood: streak >= 3 ? 'celebrate' : 'correct',
          title,
          text: `${comment} (Soal ${questionNumber}/${totalQuestions})`,
          badge: `+${pointsAdded} Poin`,
          subBadge:
            streak >= 2
              ? `🔥 Streak ${streak}x • Nilai ${Math.round(newGrade)}`
              : `Nilai Sementara: ${Math.round(newGrade)}`,
          durationMs: 6500,
        });
        return;
      }

      // Jawaban Salah
      const brokeHighStreak = prevStreak >= 3;
      const wrongText = brokeHighStreak
        ? `Yah, kombo ${prevStreak}x terputus... Tidak apa-apa! Tarik napas dan bangun streak baru di soal berikutnya!`
        : pickRandom(WRONG_COMMENTS, seed);

      pushBubble({
        mood: 'wrong',
        title: brokeHighStreak ? 'Yah, Streak Terputus!' : 'Ups, Kurang Tepat!',
        text: wrongText,
        badge: '0 Poin',
        subBadge: `Nilai Sementara: ${Math.round(newGrade)}`,
        durationMs: 6800,
      });
    },
    [pushBubble],
  );

  const notifySavedAttempt = useCallback(
    ({ kind }: { kind: 'second_chance' | 'extra_heart' | 'timeout_heart' }) => {
      if (kind === 'timeout_heart') {
        pushBubble({
          mood: 'alert',
          title: 'Diselamatkan Nyawa Ekstra!',
          text: 'Fiuh! Waktu hampir habis, tapi Nyawa Ekstra memberimu +15 detik tambahan. Ayo jawab sekarang!',
          badge: '+15 Detik',
          durationMs: 5200,
        });
        return;
      }

      pushBubble({
        mood: 'alert',
        title:
          kind === 'extra_heart'
            ? 'Nyawa Ekstra Aktif!'
            : 'Kesempatan Kedua!',
        text: 'Hoot! Pilihan tadi belum tepat, tapi kamu punya kesempatan memilih ulang tanpa memutus streak!',
        badge: 'Pilih Lagi',
        durationMs: 5500,
      });
    },
    [pushBubble],
  );

  const notifyTimeout = useCallback(
    ({ isLastQuestion }: { isLastQuestion: boolean }) => {
      pushBubble({
        mood: 'wrong',
        title: 'Waktu Habis!',
        text: isLastQuestion
          ? 'Waduh, waktu pengerjaan habis! Yuk kita lihat hasil akhir latihanmu!'
          : 'Hoot! Waktunya habis di soal tadi. Ayo lebih sigap di soal berikutnya!',
        badge: 'Time Out',
        durationMs: 5200,
      });
    },
    [pushBubble],
  );

  const notifyPenalty = useCallback(
    ({ penalty }: { penalty: number; reason: string }) => {
      pushBubble({
        mood: 'wrong',
        title: 'Awas Penalti Mini-Game!',
        text: `Hati-hati rintangan arena! Poinmu berkurang -${penalty}, tetap tenang dan bidik target yang benar!`,
        badge: `-${penalty} Poin`,
        durationMs: 4500,
      });
    },
    [pushBubble],
  );

  const notifyQuizFinished = useCallback(
    ({
      finalGrade,
      earnedPoints,
      fullCorrectCount,
      partialCount,
      totalQuestions,
      coinsEarned,
    }: NotifyQuizFinishedParams) => {
      const roundedGrade = Math.round(finalGrade);
      const rank = getRankLetter(roundedGrade);
      const firstName = user?.name?.trim().split(/\s+/)[0] || 'Sobat';

      let moodChoice: OwlMood = 'celebrate';
      let title = `Rank ${rank} • Nilai ${roundedGrade}/100!`;
      let comment = '';

      if (roundedGrade === 100) {
        moodChoice = 'celebrate';
        title = `SEMPURNA 100/100 • RANK S!`;
        comment = `Hoot-hoot!! Luar biasa ${firstName}! Kamu menyapu bersih ${fullCorrectCount}/${totalQuestions} soal tanpa cela. Master QuizRush sejati!`;
      } else if (roundedGrade >= 90) {
        moodChoice = 'celebrate';
        title = `RANK S • Nilai ${roundedGrade}/100!`;
        comment = `Fantastis, ${firstName}! Penguasaan materimu nyaris sempurna (${fullCorrectCount}/${totalQuestions} benar). Pertahankan prestasi legenda ini!`;
      } else if (roundedGrade >= 80) {
        moodChoice = 'celebrate';
        title = `RANK A • Nilai ${roundedGrade}/100!`;
        comment = `Hebat banget, ${firstName}! Hasil yang sangat memuaskan (${fullCorrectCount}/${totalQuestions} benar). Sedikit lagi tembus Rank S!`;
      } else if (roundedGrade >= 70) {
        moodChoice = 'correct';
        title = `RANK B • Nilai ${roundedGrade}/100!`;
        comment = `Kerja bagus, ${firstName}! Pemahamanmu sudah oke (${fullCorrectCount}${partialCount > 0 ? `+${partialCount}` : ''}/${totalQuestions} soal). Yuk main lagi buat kejar Rank A!`;
      } else if (roundedGrade >= 55) {
        moodChoice = 'partial';
        title = `RANK C • Nilai ${roundedGrade}/100`;
        comment = `Cukup baik, ${firstName}! Masih ada ruang berkembang — pelajari soal yang meleset lalu coba taklukkan lagi ya!`;
      } else {
        moodChoice = 'encourage';
        title = `RANK D • Nilai ${roundedGrade}/100`;
        comment = `Jangan menyerah, ${firstName}! Latihan membuat kita makin pintar. Kamu juga bisa pakai Power-Up dari Shop untuk bantu di percobaan berikutnya!`;
      }

      const coinInfo =
        typeof coinsEarned === 'number' && coinsEarned > 0
          ? `🪙 +${coinsEarned.toLocaleString('id-ID')} Koin`
          : `${fullCorrectCount}/${totalQuestions} Benar`;

      pushBubble({
        mood: moodChoice,
        title,
        text: comment,
        badge: `${earnedPoints.toLocaleString('id-ID')} Poin`,
        subBadge: coinInfo,
        durationMs: 14000,
      });
    },
    [pushBubble, user?.name],
  );

  const sayCustom = useCallback(
    ({
      mood: customMood = 'greeting',
      title,
      text,
      badge,
      subBadge,
      durationMs = 6000,
    }: {
      mood?: OwlMood;
      title: string;
      text: string;
      badge?: string;
      subBadge?: string;
      durationMs?: number;
    }) => {
      pushBubble({
        mood: customMood,
        title,
        text,
        badge,
        subBadge,
        durationMs,
      });
    },
    [pushBubble],
  );

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const isAuthenticated = Boolean(
    hasToken && user && !isPublicRoute(pathname),
  );

  const contextValue = useMemo<OwlBotContextValue>(
    () => ({
      user,
      isAuthenticated,
      isUlanganPlaying,
      isLatihanPlaying,
      mood,
      bubble,
      setUlanganPlaying,
      setLatihanPlaying,
      reportPathname,
      dismissBubble,
      clearBubble,
      updateBubbleSubBadge,
      notifyQuizStart,
      notifyAnswerResult,
      notifySavedAttempt,
      notifyTimeout,
      notifyPenalty,
      notifyQuizFinished,
      sayCustom,
    }),
    [
      user,
      isAuthenticated,
      isUlanganPlaying,
      isLatihanPlaying,
      mood,
      bubble,
      setUlanganPlaying,
      setLatihanPlaying,
      reportPathname,
      dismissBubble,
      clearBubble,
      updateBubbleSubBadge,
      notifyQuizStart,
      notifyAnswerResult,
      notifySavedAttempt,
      notifyTimeout,
      notifyPenalty,
      notifyQuizFinished,
      sayCustom,
    ],
  );

  return (
    <OwlBotContext.Provider value={contextValue}>
      {children}
    </OwlBotContext.Provider>
  );
}

export function useOwlBot(): OwlBotContextValue {
  const ctx = useContext(OwlBotContext);
  if (!ctx) {
    throw new Error('useOwlBot must be used within an OwlBotProvider');
  }
  return ctx;
}
