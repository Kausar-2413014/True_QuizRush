'use client';

import React, {
  Suspense,
  useEffect,
  useState,
  useCallback,
  useRef,
} from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Clock,
  Trophy,
  Loader2,
  Play,
  Send,
  Sparkles,
  Zap,
  Lock,
  EyeOff,
} from 'lucide-react';
import Background from '@/app/Login/components/Background';

interface QuizQuestion {
  id: string;
  questionText: string;
  questionType?: 'PG' | 'Essay';
  options?: string[];
  correctIndex?: number;
  correctAnswerText?: string;
  timeLimit?: number;
}

interface QuizData {
  id: string;
  gameCode: string;
  title: string;
  subject: string;
  schoolLevel: string;
  mode: string;
  authorName?: string;
  authorUsername?: string;
  questions: QuizQuestion[];
}

interface CurrentUserInfo {
  username: string;
  name: string;
  role: string;
}

function PlayLoadingFallback() {
  return (
    <div className="relative min-h-screen bg-[#0b1026] text-white flex flex-col items-center justify-center">
      <Background />
      <div className="relative z-10 flex flex-col items-center gap-3">
        <Loader2 className="w-10 h-10 text-cyan-400 animate-spin" />
        <p className="text-sm text-cyan-200 font-medium">
          Memuat arena soal...
        </p>
      </div>
    </div>
  );
}

function PlayQuizByCodeContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();

  const code = String(params?.code || '').trim();
  const classId = searchParams.get('classId') || '';
  const contentId = searchParams.get('contentId') || '';
  const isClassExamMode = Boolean(classId && contentId);

  const [quiz, setQuiz] = useState<QuizData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // State khusus integrasi Kelas (Ulangan 1x Pengerjaan & Publikasi Nilai)
  const [alreadyAttemptedError, setAlreadyAttemptedError] = useState<
    string | null
  >(null);
  const [classGradePublished, setClassGradePublished] =
    useState<boolean>(false);
  const [currentUserInfo, setCurrentUserInfo] =
    useState<CurrentUserInfo | null>(null);
  const hasSubmittedClassRef = useRef<boolean>(false);

  // State permainan
  const [stage, setStage] = useState<'lobby' | 'playing' | 'finished'>('lobby');
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [pgAnswers, setPgAnswers] = useState<Record<number, number>>({});
  const [essayAnswers, setEssayAnswers] = useState<Record<number, string>>({});
  const [timeLeft, setTimeLeft] = useState<number>(30);
  const [showInstantFeedback, setShowInstantFeedback] =
    useState<boolean>(false);

  // 1. Ambil data Quiz berdasarkan kode
  useEffect(() => {
    if (!code) return;
    let active = true;

    setLoading(true);
    fetch(`/api/quizzes/${code}`, { cache: 'no-store' })
      .then(async (res) => {
        const data = await res.json();
        if (!active) return;
        if (!res.ok) {
          setError(data.error || 'Quiz tidak ditemukan.');
        } else {
          const loadedQuiz: QuizData = data.quiz || data;
          setQuiz(loadedQuiz);
          if (loadedQuiz.questions?.length > 0) {
            setTimeLeft(loadedQuiz.questions[0].timeLimit || 30);
          }
        }
      })
      .catch(() => {
        if (active) setError('Gagal memuat data quiz dari server.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [code]);

  // 2. Jika dibuka dari Kelas (?classId=...&contentId=...), cek akun & apakah sudah pernah mengerjakan (1x)
  useEffect(() => {
    if (!isClassExamMode) return;
    let active = true;

    Promise.all([
      fetch('/api/auth/me', { cache: 'no-store' }).then((r) =>
        r.ok ? r.json() : null
      ),
      fetch(`/api/classes/${classId}`, { cache: 'no-store' }).then((r) =>
        r.ok ? r.json() : null
      ),
    ])
      .then(([me, classData]) => {
        if (!active || !me || !classData) return;
        setCurrentUserInfo(me);

        const content = (classData.contents || []).find(
          (c: any) => c.id === contentId
        );
        if (!content) return;

        setClassGradePublished(Boolean(content.isGradePublished));

        if (me.role !== 'Teacher') {
          const existing = (content.submissions || []).find(
            (s: any) =>
              s.studentUsername === me.username && s.status !== 'unsubmitted'
          );
          if (existing) {
            setAlreadyAttemptedError(
              'Ulangan kelas ini hanya dapat dikerjakan 1 kali dan jawabanmu sudah tercatat di sistem penilaian.'
            );
          }
        }
      })
      .catch((err) => {
        console.error('Gagal memeriksa status ulangan kelas:', err);
      });

    return () => {
      active = false;
    };
  }, [isClassExamMode, classId, contentId]);

  const checkQuestionCorrect = useCallback(
    (qIndex: number): boolean => {
      if (!quiz) return false;
      const q = quiz.questions[qIndex];
      if (!q) return false;

      if (q.questionType === 'Essay') {
        const userAns = (essayAnswers[qIndex] || '').trim().toLowerCase();
        const keyAns = (q.correctAnswerText || '').trim().toLowerCase();
        return userAns !== '' && userAns === keyAns;
      }

      return pgAnswers[qIndex] === q.correctIndex;
    },
    [quiz, pgAnswers, essayAnswers]
  );

  // 3. Fungsi menyelesaikan quiz & otomatis kirim nilai ke Penilaian Pengajar jika dari Kelas
  const finishQuiz = useCallback(async () => {
    setStage('finished');

    if (
      isClassExamMode &&
      quiz &&
      currentUserInfo &&
      currentUserInfo.role !== 'Teacher' &&
      !hasSubmittedClassRef.current
    ) {
      hasSubmittedClassRef.current = true;

      const correctTotal = quiz.questions.reduce(
        (acc, _, idx) => acc + (checkQuestionCorrect(idx) ? 1 : 0),
        0
      );
      const gradeScore =
        quiz.questions.length > 0
          ? Math.round((correctTotal / quiz.questions.length) * 100)
          : 0;

      try {
        await fetch(`/api/classes/${classId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'submit_quiz_ulangan',
            contentId,
            studentUsername: currentUserInfo.username,
            studentName: currentUserInfo.name,
            grade: gradeScore,
            correctCount: correctTotal,
            totalQuestions: quiz.questions.length,
            quizCode: quiz.gameCode,
            quizTitle: quiz.title,
          }),
        });
      } catch (err) {
        console.error('Gagal mengirim nilai ulangan ke kelas:', err);
      }
    }
  }, [
    isClassExamMode,
    quiz,
    currentUserInfo,
    classId,
    contentId,
    checkQuestionCorrect,
  ]);

  const goToNextQuestion = useCallback(() => {
    if (!quiz) return;
    setShowInstantFeedback(false);

    if (currentIdx + 1 < quiz.questions.length) {
      const nextIdx = currentIdx + 1;
      setCurrentIdx(nextIdx);
      setTimeLeft(quiz.questions[nextIdx].timeLimit || 30);
    } else {
      finishQuiz();
    }
  }, [quiz, currentIdx, finishQuiz]);

  // Timer hitungan mundur per soal
  useEffect(() => {
    if (stage !== 'playing' || showInstantFeedback || !quiz) return;

    if (timeLeft <= 0) {
      goToNextQuestion();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [stage, timeLeft, showInstantFeedback, quiz, goToNextQuestion]);

  const handleStartQuiz = () => {
    if (!quiz || quiz.questions.length === 0) return;
    setCurrentIdx(0);
    setPgAnswers({});
    setEssayAnswers({});
    setTimeLeft(quiz.questions[0].timeLimit || 30);
    setStage('playing');
  };

  const handleSelectPgOption = (optionIdx: number) => {
    if (!quiz || showInstantFeedback) return;
    setPgAnswers((prev) => ({ ...prev, [currentIdx]: optionIdx }));

    // Mode Ulangan tidak menampilkan feedback benar/salah langsung per soal
    if (quiz.mode === 'Ulangan' || isClassExamMode) {
      goToNextQuestion();
    } else {
      setShowInstantFeedback(true);
      setTimeout(() => {
        goToNextQuestion();
      }, 1100);
    }
  };

  const handleSubmitEssay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quiz || showInstantFeedback) return;

    if (quiz.mode === 'Ulangan' || isClassExamMode) {
      goToNextQuestion();
    } else {
      setShowInstantFeedback(true);
      setTimeout(() => {
        goToNextQuestion();
      }, 1100);
    }
  };

  if (loading) {
    return <PlayLoadingFallback />;
  }

  // Tampilan Error jika Quiz tidak ditemukan
  if (error || !quiz) {
    return (
      <div className="relative min-h-screen bg-[#0b1026] text-white flex flex-col items-center justify-center p-4">
        <Background />
        <div className="relative z-10 max-w-md w-full rounded-3xl bg-[#151c36] border border-red-500/40 p-7 text-center space-y-4">
          <XCircle className="w-11 h-11 text-red-400 mx-auto" />
          <h2 className="text-lg font-black">Quiz Tidak Ditemukan</h2>
          <p className="text-xs text-gray-300">{error}</p>
          <button
            type="button"
            onClick={() =>
              router.push(isClassExamMode ? `/Class/${classId}` : '/Dashboard')
            }
            className="px-5 py-2.5 rounded-xl bg-cyan-500 text-[#071324] text-xs font-extrabold cursor-pointer"
          >
            Kembali
          </button>
        </div>
      </div>
    );
  }

  // Tampilan Terkunci jika siswa sudah pernah mengerjakan Ulangan Kelas (1x percobaan)
  if (alreadyAttemptedError) {
    return (
      <div className="relative min-h-screen bg-[#0b1026] text-white flex flex-col items-center justify-center p-4">
        <Background />
        <div className="relative z-10 max-w-md w-full rounded-3xl bg-[#151c36] border border-amber-400/45 p-7 text-center space-y-4 shadow-[0_0_30px_rgba(251,191,36,0.2)]">
          <Lock className="w-11 h-11 text-amber-300 mx-auto" />
          <h2 className="text-lg font-black text-white">
            Akses Ulangan Terkunci
          </h2>
          <p className="text-xs text-gray-300 leading-relaxed">
            {alreadyAttemptedError}
          </p>
          <button
            type="button"
            onClick={() => router.push(`/Class/${classId}`)}
            className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-[#071324] text-xs font-extrabold cursor-pointer"
          >
            Kembali ke Kelas
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = quiz.questions[currentIdx];
  const totalCorrect = quiz.questions.reduce(
    (acc, _, idx) => acc + (checkQuestionCorrect(idx) ? 1 : 0),
    0
  );
  const finalScore =
    quiz.questions.length > 0
      ? Math.round((totalCorrect / quiz.questions.length) * 100)
      : 0;

  return (
    <div className="relative min-h-screen bg-[#0b1026] text-white flex flex-col">
      <Background />

      {/* Header Top Bar */}
      <header className="relative z-10 border-b border-cyan-500/20 bg-[#101733]/85 backdrop-blur-md px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() =>
              router.push(isClassExamMode ? `/Class/${classId}` : '/Dashboard')
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-cyan-300 border border-cyan-500/30 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isClassExamMode ? 'Kembali ke Kelas' : 'Dashboard'}</span>
          </button>

          <div className="flex items-center gap-2">
            {isClassExamMode && (
              <span className="px-2.5 py-1 rounded-full bg-purple-500/20 border border-purple-400/40 text-[11px] font-bold text-purple-200">
                Ulangan Kelas (1x Percobaan)
              </span>
            )}
            <span className="px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-xs font-extrabold text-cyan-300">
              #{quiz.gameCode}
            </span>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center p-4">
        {/* STAGE 1: LOBBY / KONFIRMASI MULAI */}
        {stage === 'lobby' && (
          <div className="max-w-lg w-full rounded-3xl bg-[#151c36]/95 border-2 border-cyan-500/35 p-7 md:p-8 text-center space-y-5 shadow-[0_0_35px_rgba(0,195,255,0.2)]">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/40 text-purple-200 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {quiz.subject} • {quiz.schoolLevel} • Mode {quiz.mode}
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-black text-white">
              {quiz.title}
            </h1>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-[#0b1026] border border-white/10">
                <span className="text-gray-400 block">Jumlah Soal</span>
                <span className="text-base font-black text-cyan-300">
                  {quiz.questions.length} Soal
                </span>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#0b1026] border border-white/10">
                <span className="text-gray-400 block">Batas Pengerjaan</span>
                <span className="text-base font-black text-amber-300">
                  {isClassExamMode ? '1 Kali' : 'Bebas'}
                </span>
              </div>
            </div>

            {isClassExamMode && (
              <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-400/35 text-xs text-amber-200 leading-relaxed">
                Perhatian: Ulangan ini hanya dapat dikerjakan{' '}
                <strong>1 kali</strong>. Setelah dimulai, pastikan menyelesaikan
                seluruh soal hingga akhir.
              </div>
            )}

            <button
              type="button"
              onClick={handleStartQuiz}
              className="w-full py-3.5 rounded-2xl bg-linear-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white font-black text-sm flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(34,211,238,0.4)] cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Mulai Kerjakan Sekarang</span>
            </button>
          </div>
        )}

        {/* STAGE 2: MENGERJAKAN SOAL */}
        {stage === 'playing' && currentQuestion && (
          <div className="max-w-2xl w-full rounded-3xl bg-[#151c36]/95 border border-cyan-500/35 p-6 md:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between gap-3">
              <span className="px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-xs font-extrabold text-cyan-300">
                Soal {currentIdx + 1} / {quiz.questions.length}
              </span>

              <span
                className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-black border ${
                  timeLeft <= 5
                    ? 'bg-red-500/20 border-red-400 text-red-300 animate-pulse'
                    : 'bg-[#0b1026] border-amber-400/40 text-amber-300'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                {timeLeft} detik
              </span>
            </div>

            <div className="p-5 rounded-2xl bg-[#0b1026] border border-white/10">
              <p className="text-base md:text-lg font-bold text-white leading-relaxed whitespace-pre-line">
                {currentQuestion.questionText}
              </p>
            </div>

            {currentQuestion.questionType === 'Essay' ? (
              <form onSubmit={handleSubmitEssay} className="space-y-3">
                <input
                  type="text"
                  required
                  value={essayAnswers[currentIdx] || ''}
                  onChange={(e) =>
                    setEssayAnswers((prev) => ({
                      ...prev,
                      [currentIdx]: e.target.value,
                    }))
                  }
                  placeholder="Ketik jawaban singkatmu di sini..."
                  className="w-full px-4 py-3.5 rounded-2xl bg-[#0b1026] border border-cyan-500/35 text-sm text-white focus:outline-none focus:border-cyan-400"
                />
                <button
                  type="submit"
                  className="w-full py-3 rounded-2xl bg-linear-to-r from-cyan-500 to-blue-600 text-white text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Kirim Jawaban</span>
                </button>
              </form>
            ) : (
              <div className="grid grid-cols-1 gap-3">
                {(currentQuestion.options || []).map((opt, optIdx) => {
                  const isPicked = pgAnswers[currentIdx] === optIdx;
                  const isCorrect = optIdx === currentQuestion.correctIndex;

                  let btnStyle =
                    'bg-[#0b1026] border-white/15 hover:border-cyan-400/60 text-gray-100';

                  if (showInstantFeedback) {
                    if (isCorrect) {
                      btnStyle =
                        'bg-emerald-500/25 border-emerald-400 text-emerald-200';
                    } else if (isPicked) {
                      btnStyle = 'bg-red-500/25 border-red-400 text-red-200';
                    }
                  } else if (isPicked) {
                    btnStyle = 'bg-cyan-500/20 border-cyan-400 text-cyan-200';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={showInstantFeedback}
                      onClick={() => handleSelectPgOption(optIdx)}
                      className={`w-full text-left p-4 rounded-2xl border text-sm font-semibold transition-all flex items-center gap-3 cursor-pointer ${btnStyle}`}
                    >
                      <span className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-xs font-black shrink-0">
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span className="flex-1">{opt}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* STAGE 3: HASIL AKHIR */}
        {stage === 'finished' && (
          <div className="max-w-lg w-full rounded-3xl bg-[#151c36]/95 border-2 border-emerald-400/40 p-7 md:p-8 text-center space-y-5 shadow-[0_0_35px_rgba(16,185,129,0.2)]">
            <Trophy className="w-12 h-12 text-amber-300 mx-auto" />
            <h2 className="text-2xl font-black text-white">
              {isClassExamMode ? 'Ulangan Selesai!' : 'Quiz Selesai!'}
            </h2>

            {/* Jika dari Kelas dan nilai belum dipublikasikan pengajar, sembunyikan nilai dari siswa */}
            {isClassExamMode && !classGradePublished ? (
              <div className="p-4 rounded-2xl bg-[#0b1026] border border-amber-400/40 flex items-start gap-2.5 text-left text-xs text-amber-200 leading-relaxed">
                <EyeOff className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <span>
                  Jawabanmu sudah tercatat otomatis ke{' '}
                  <strong>Penilaian Pengajar</strong>. Nilai akan muncul di
                  halaman kelas setelah dipublikasikan oleh pengajar.
                </span>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl bg-[#0b1026] border border-cyan-500/30">
                  <span className="text-xs text-gray-400 block">Nilai Akhir</span>
                  <span className="text-2xl font-black text-cyan-300">
                    {finalScore} / 100
                  </span>
                </div>
                <div className="p-4 rounded-2xl bg-[#0b1026] border border-emerald-500/30">
                  <span className="text-xs text-gray-400 block">
                    Jawaban Benar
                  </span>
                  <span className="text-2xl font-black text-emerald-300">
                    {totalCorrect} / {quiz.questions.length}
                  </span>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={() =>
                  router.push(
                    isClassExamMode ? `/Class/${classId}` : '/Dashboard'
                  )
                }
                className="flex-1 py-3 rounded-2xl bg-linear-to-r from-cyan-500 to-blue-600 text-white text-xs font-extrabold cursor-pointer"
              >
                {isClassExamMode ? 'Kembali ke Kelas' : 'Kembali ke Dashboard'}
              </button>

              {!isClassExamMode && (
                <button
                  type="button"
                  onClick={handleStartQuiz}
                  className="flex-1 py-3 rounded-2xl bg-white/10 hover:bg-white/15 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-300" />
                  <span>Main Lagi</span>
                </button>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function PlayQuizByCodePage() {
  return (
    <Suspense fallback={<PlayLoadingFallback />}>
      <PlayQuizByCodeContent />
    </Suspense>
  );
}