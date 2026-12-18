'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eye,
  EyeOff,
  FileText,
  Flag,
  HelpCircle,
  ListChecks,
  Loader2,
  Plus,
  Save,
  SkipForward,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import Background from '@/app/Login/components/Background';
import QuizFileImportExportBar from './components/QuizFileImportExportBar';
import DashboardNavbar from '@/app/Dashboard/components/DashboardNavbar';
import { UserData } from '@/app/Dashboard/components/UserProfileCard';
import CreateQuizModal from '@/app/Dashboard/components/CreateQuizModal';
import { trackAchievement } from '@/app/utils/trackAchievement';
import { usePopup } from '@/app/components/PopupProvider';
import { apiClient } from '@/app/lib/api-client';
import { SCHOOL_LEVEL_OPTIONS } from '@/app/lib/school-level';
import {
  ALL_POWERUPS,
  LatihanMiniGameMode,
  LatihanTimeMode,
  QuestionType,
  QuizMode,
  QuizQuestion,
} from './types';
import PowerUpManager from './components/PowerUpManager';
import MiniGameManager from './components/MiniGameManager';
import QuestionEditorCard from './components/QuestionEditorCard';

function createEmptyQuestion(
  type: QuestionType = 'PG',
  defaultSeconds = 30,
  explicitId?: string
): QuizQuestion {
  return {
    id:
      explicitId ??
      `q-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    prompt: '',
    imageUrl: null,
    options: ['', '', '', ''],
    correctOptionIndex: 0,
    referenceKeywords: [],
    keywordMatchMode: 'any',
    essaySampleAnswer: '',
    timeLimitSeconds: Math.max(5, Number(defaultSeconds) || 30),
    basePoints: 100,
    miniGameId: 'auto',
  };
}

function CreateQuizLoadingFallback() {
  return (
    <div className="relative min-h-screen w-full bg-[#0b1026] text-white flex flex-col items-center justify-center">
      <Background />
      <div className="relative z-10 flex flex-col items-center gap-3">
        <Loader2 className="w-10 h-10 text-cyan-400 animate-spin" />
        <p className="text-sm text-cyan-200 font-medium tracking-wide">
          Menyiapkan studio pembuatan Quiz...
        </p>
      </div>
    </div>
  );
}

function CreateQuizBuilderInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showSuccess, showError, showWarning } = usePopup();

  const [user, setUser] = useState<UserData | null>(null);
  const [loadingUser, setLoadingUser] = useState<boolean>(true);
  const [isQuizModalOpen, setIsQuizModalOpen] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);

  // Metadata dari CreateQuizModal
  const [title, setTitle] = useState<string>(searchParams.get('title') || '');
  const [subject, setSubject] = useState<string>(
    searchParams.get('subject') || ''
  );
  const [schoolLevel, setSchoolLevel] = useState<string>(
    searchParams.get('level') || 'SMP'
  );
  const initialParamType =
    searchParams.get('type') === 'Ulangan' ? 'Ulangan' : 'Latihan';
  const [quizMode, setQuizMode] = useState<QuizMode>(initialParamType);

  // Pengaturan Kustom: QUIZ LATIHAN
  const [latihanTimeMode, setLatihanTimeMode] =
    useState<LatihanTimeMode>('per_question');
  const [defaultQuestionSeconds, setDefaultQuestionSeconds] =
    useState<number>(30);
  const [latihanTotalMinutes, setLatihanTotalMinutes] = useState<number>(15);
  const [powerUpsEnabled, setPowerUpsEnabled] = useState<boolean>(true);
  const [bannedPowerUpIds, setBannedPowerUpIds] = useState<string[]>([]);

  // Daftar Soal (1 hingga tak terhingga)
  const [questions, setQuestions] = useState<QuizQuestion[]>(() => [
    createEmptyQuestion('PG', 30, 'q-initial-1'),
  ]);

  // Pengaturan Mini-Game Interaktif (Khusus Quiz Latihan)
  const [miniGamesEnabled, setMiniGamesEnabled] = useState<boolean>(true);
  const [miniGameMode, setMiniGameMode] =
    useState<LatihanMiniGameMode>('random_pool');
  const [disabledMiniGameIds, setDisabledMiniGameIds] = useState<string[]>([]);

  // Pengaturan Kustom: QUIZ ULANGAN
  const [ulanganTotalMinutes, setUlanganTotalMinutes] = useState<number>(45);
  const [allowSkipQuestion, setAllowSkipQuestion] = useState<boolean>(true);
  const [allowDoubtfulMark, setAllowDoubtfulMark] = useState<boolean>(true);
  const [
    allowStudentViewGradeAfterFinish,
    setAllowStudentViewGradeAfterFinish,
  ] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const userData: UserData | null = await apiClient.getCurrentUser();
        if (!userData) {
          router.push('/Login');
          return;
        }
        if (!active) return;
        setUser(userData);

        if (userData.role !== 'Teacher' && userData.role !== 'Admin') {
          setQuizMode('Latihan');
        }
      } catch (error) {
        console.error('Error loading user:', error);
        router.push('/Login');
      } finally {
        if (active) setLoadingUser(false);
      }
    };

    void init();
    return () => {
      active = false;
    };
  }, [router]);

  if (loadingUser || !user) {
    return <CreateQuizLoadingFallback />;
  }

  const isTeacher = user.role === 'Teacher' || user.role === 'Admin';
  const isLatihan = quizMode === 'Latihan';

  const getSafeDefaultSeconds = () =>
    Math.min(600, Math.max(5, Number(defaultQuestionSeconds) || 30));

  const handleAddQuestion = (type: QuestionType) => {
    setQuestions((prev) => [
      ...prev,
      createEmptyQuestion(type, getSafeDefaultSeconds()),
    ]);
  };

  const handleUpdateQuestion = (index: number, updated: QuizQuestion) => {
    const safeDefault = getSafeDefaultSeconds();
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === index
          ? {
              ...updated,
              timeLimitSeconds: Math.max(
                5,
                Number(updated.timeLimitSeconds) || safeDefault
              ),
            }
          : q
      )
    );
  };

  const handleDuplicateQuestion = (index: number) => {
    const safeDefault = getSafeDefaultSeconds();
    setQuestions((prev) => {
      const target = prev[index];
      const copy: QuizQuestion = {
        ...target,
        id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        options: [...target.options] as [string, string, string, string],
        referenceKeywords: [...target.referenceKeywords],
        timeLimitSeconds: Math.max(
          5,
          Number(target.timeLimitSeconds) || safeDefault
        ),
      };
      const next = [...prev];
      next.splice(index + 1, 0, copy);
      return next;
    });
  };

  const handleDeleteQuestion = (index: number) => {
    if (questions.length <= 1) return;
    setQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  const handleImportAppend = (
    imported: QuizQuestion[],
    meta?: { title?: string; subject?: string }
  ) => {
    const safeDefault = getSafeDefaultSeconds();
    const normalizedImported = imported.map((q) => ({
      ...q,
      timeLimitSeconds:
        defaultQuestionSeconds !== 30
          ? safeDefault
          : Math.max(5, Number(q.timeLimitSeconds) || safeDefault),
    }));

    setQuestions((prev) => {
      const isSingleEmptyPlaceholder =
        prev.length === 1 &&
        !prev[0].prompt.trim() &&
        !prev[0].imageUrl &&
        prev[0].options.every((o) => !o.trim()) &&
        prev[0].referenceKeywords.length === 0;

      return isSingleEmptyPlaceholder
        ? normalizedImported
        : [...prev, ...normalizedImported];
    });

    if (!title.trim() && meta?.title) setTitle(meta.title);
    if (!subject.trim() && meta?.subject) setSubject(meta.subject);
  };

  const handleImportReplace = (
    imported: QuizQuestion[],
    meta?: { title?: string; subject?: string }
  ) => {
    const safeDefault = getSafeDefaultSeconds();
    const normalizedImported = imported.map((q) => ({
      ...q,
      timeLimitSeconds:
        defaultQuestionSeconds !== 30
          ? safeDefault
          : Math.max(5, Number(q.timeLimitSeconds) || safeDefault),
    }));

    setQuestions(normalizedImported);
    if (!title.trim() && meta?.title) setTitle(meta.title);
    if (!subject.trim() && meta?.subject) setSubject(meta.subject);
  };

  const handleApplyDefaultQuestionSeconds = (rawVal: string) => {
    const parsed = parseInt(rawVal, 10);
    if (Number.isNaN(parsed)) {
      setDefaultQuestionSeconds(0);
      return;
    }
    const clamped = Math.min(600, Math.max(1, parsed));
    setDefaultQuestionSeconds(clamped);

    const effectiveSec = Math.max(5, clamped);
    setQuestions((prev) =>
      prev.map((q) => ({ ...q, timeLimitSeconds: effectiveSec }))
    );
  };

  const handleBlurDefaultQuestionSeconds = () => {
    const safeSec = getSafeDefaultSeconds();
    setDefaultQuestionSeconds(safeSec);
    setQuestions((prev) =>
      prev.map((q) => ({ ...q, timeLimitSeconds: safeSec }))
    );
  };

  const handleToggleBanPowerUp = (powerUpId: string) => {
    setBannedPowerUpIds((prev) => {
      if (prev.includes(powerUpId)) {
        return prev.filter((id) => id !== powerUpId);
      }
      if (ALL_POWERUPS.length - prev.length <= 1) {
        return prev;
      }
      return [...prev, powerUpId];
    });
  };

  const handleToggleMiniGame = (miniGameId: string) => {
    setDisabledMiniGameIds((prev) => {
      if (prev.includes(miniGameId)) {
        return prev.filter((id) => id !== miniGameId);
      }
      return [...prev, miniGameId];
    });
  };

  const handleSaveQuiz = async () => {
    if (!title.trim() || !subject.trim()) {
      await showWarning('Judul Quiz dan Mata Pelajaran wajib diisi.', 'Data Belum Lengkap');
      return;
    }

    if (questions.length < 1) {
      await showWarning('Minimal harus terdapat 1 soal.', 'Soal Kosong');
      return;
    }

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.prompt.trim()) {
        await showWarning(`Pertanyaan pada Soal #${i + 1} belum diisi.`, 'Soal Belum Lengkap');
        return;
      }
      if (q.type === 'PG') {
        if (q.options.some((opt) => !opt.trim())) {
          await showWarning(
            `Semua opsi jawaban (A, B, C, D) pada Soal #${i + 1} wajib diisi.`,
            'Opsi Belum Lengkap'
          );
          return;
        }
      } else {
        if (q.referenceKeywords.length === 0) {
          await showWarning(
            `Soal Esai #${i + 1} wajib memiliki minimal 1 kata kunci acuan jawaban.`,
            'Kata Kunci Esai Kosong'
          );
          return;
        }
      }
    }

    const safeDefaultSec = getSafeDefaultSeconds();

    const normalizedQuestions: QuizQuestion[] = questions.map((q) => ({
      ...q,
      imageUrl: q.imageUrl?.trim() || null,
      timeLimitSeconds:
        Number(q.timeLimitSeconds) >= 5
          ? Number(q.timeLimitSeconds)
          : safeDefaultSec,
    }));

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        subject: subject.trim(),
        schoolLevel,
        mode: isTeacher ? quizMode : 'Latihan',
        authorUsername: user.username,
        authorName: user.name,
        authorRole: user.role,
        questions: normalizedQuestions,
        latihanSettings: isLatihan
          ? {
              timeMode: latihanTimeMode,
              defaultQuestionSeconds: safeDefaultSec,
              totalQuizMinutes: latihanTotalMinutes,
              powerUpsEnabled,
              bannedPowerUpIds,
              correctStreakInterval: 3 as const,
              wrongPenaltyInterval: 5 as const,
              allowInventorySave: true as const,
              hasPoints: true as const,
              hasGrade: true as const,
              miniGamesEnabled,
              miniGameMode,
              disabledMiniGameIds,
            }
          : undefined,
        ulanganSettings: !isLatihan
          ? {
              totalQuizMinutes: ulanganTotalMinutes,
              powerUpsEnabled: false as const,
              allowSkipQuestion,
              allowDoubtfulMark,
              allowStudentViewGradeAfterFinish,
              hasPoints: false as const,
              hasGrade: true as const,
            }
          : undefined,
      };

      const data = await apiClient.createQuiz(payload);
      const createdQuiz = data?.quiz ?? data;
      if (createdQuiz?.id) {
        await trackAchievement('quiz_created', createdQuiz.id);
        await showSuccess(
          `Quiz ${createdQuiz.mode} "${createdQuiz.title}" (${normalizedQuestions.length} soal, Kode: ${createdQuiz.gameCode}) berhasil disimpan!`,
          'Quiz Tersimpan!',
          'Ke Dashboard'
        );
        router.push('/Dashboard');
      } else {
        await showError('Gagal menyimpan Quiz.', 'Gagal Menyimpan');
      }
    } catch (error: unknown) {
      console.error('Error saving quiz:', error);
      const message =
        error instanceof Error
          ? error.message
          : 'Terjadi kesalahan saat menyimpan Quiz.';
      await showError(message, 'Gagal Menyimpan');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#0b1026] text-white overflow-x-hidden">
      <Background />

      <div className="relative z-10 flex flex-col min-h-screen">
        <DashboardNavbar
          role={user.role}
          onOpenCreateQuiz={() => setIsQuizModalOpen(true)}
        />

        {/* Sub-Header Studio */}
        <div className="bg-[#101733]/90 backdrop-blur-md border-b border-cyan-500/25 px-4 py-3 sticky top-0 z-20">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => router.push('/Dashboard')}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-400/35 text-cyan-300 text-xs font-bold transition-all cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Dashboard</span>
              </button>

              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border ${
                  isLatihan
                    ? 'bg-cyan-500/15 border-cyan-400/45 text-cyan-300'
                    : 'bg-purple-500/20 border-purple-400/50 text-purple-300'
                }`}
              >
                {isLatihan ? (
                  <BookOpen className="w-3.5 h-3.5" />
                ) : (
                  <ClipboardCheck className="w-3.5 h-3.5" />
                )}
                MODE: QUIZ {quizMode.toUpperCase()}
              </span>

              <span className="hidden sm:inline-block text-xs text-gray-400 font-semibold">
                Total: <strong className="text-white">{questions.length}</strong>{' '}
                Soal
              </span>
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={handleSaveQuiz}
              className={`inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-extrabold text-white shadow-lg transition-all active:scale-95 disabled:opacity-50 cursor-pointer ${
                isLatihan
                  ? 'bg-linear-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 shadow-cyan-500/30'
                  : 'bg-linear-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 shadow-purple-500/30'
              }`}
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>Simpan & Terbitkan Quiz</span>
            </button>
          </div>
        </div>

        {/* Konten Utama 2 Kolom */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* KOLOM KIRI (7/12): IDENTITAS QUIZ & EDITOR SOAL */}
            <div className="lg:col-span-7 space-y-6">
              {/* Kartu Identitas Quiz */}
              <div className="rounded-3xl bg-[#151c36]/95 backdrop-blur-md border border-cyan-500/30 p-6 shadow-lg space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h1 className="text-lg font-extrabold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    <span>Identitas & Tipe Quiz</span>
                  </h1>

                  {isTeacher && (
                    <div className="inline-flex rounded-xl bg-[#0b1026] p-1 border border-white/10">
                      <button
                        type="button"
                        onClick={() => setQuizMode('Latihan')}
                        className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                          isLatihan
                            ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/40'
                            : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        Quiz Latihan
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuizMode('Ulangan')}
                        className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                          !isLatihan
                            ? 'bg-purple-500/25 text-purple-200 border border-purple-400/40'
                            : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        Quiz Ulangan
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-6">
                    <label className="block text-[11px] font-bold text-gray-400 mb-1">
                      Judul Quiz
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Masukkan judul quiz..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b1026] border border-cyan-500/30 focus:border-cyan-400 text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div className="md:col-span-4">
                    <label className="block text-[11px] font-bold text-gray-400 mb-1">
                      Mata Pelajaran
                    </label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Contoh: Matematika"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b1026] border border-cyan-500/30 focus:border-cyan-400 text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-bold text-gray-400 mb-1">
                      Jenjang
                    </label>
                    <select
                      value={schoolLevel}
                      onChange={(e) => setSchoolLevel(e.target.value)}
                      className="w-full px-2.5 py-2.5 rounded-xl bg-[#0b1026] border border-cyan-500/30 focus:border-cyan-400 text-xs text-white focus:outline-none"
                    >
                      {SCHOOL_LEVEL_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Panel Impor & Ekspor File Khusus (.qrquiz & .csv) */}
              <QuizFileImportExportBar
                questions={questions}
                quizTitle={title}
                quizSubject={subject}
                defaultQuestionSeconds={getSafeDefaultSeconds()}
                onImportAppend={handleImportAppend}
                onImportReplace={handleImportReplace}
              />

              {/* Daftar Soal (1 sampai Tak Terhingga) */}
              <div className="space-y-4">
                {questions.map((q, idx) => (
                  <QuestionEditorCard
                    key={q.id}
                    index={idx}
                    question={q}
                    quizMode={quizMode}
                    showPerQuestionTimer={
                      isLatihan && latihanTimeMode === 'per_question'
                    }
                    miniGamesEnabled={isLatihan && miniGamesEnabled}
                    disabledMiniGameIds={disabledMiniGameIds}
                    canDelete={questions.length > 1}
                    onChange={(updated) => handleUpdateQuestion(idx, updated)}
                    onDuplicate={() => handleDuplicateQuestion(idx)}
                    onDelete={() => handleDeleteQuestion(idx)}
                  />
                ))}
              </div>

              {/* Toolbar Tambah Soal Tanpa Batas */}
              <div className="rounded-3xl bg-[#151c36]/85 border-2 border-dashed border-cyan-500/35 p-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-extrabold text-white">
                    Tambah Soal Baru (1 hingga tak terhingga)
                  </p>
                  <p className="text-[11px] text-gray-400">
                    Kombinasikan soal Pilihan Ganda dan Esai dalam satu kuis
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleAddQuestion('PG')}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-cyan-200 text-xs font-extrabold transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <ListChecks className="w-3.5 h-3.5" />
                    <span>Tambah PG</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAddQuestion('Esai')}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/50 text-purple-200 text-xs font-extrabold transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <FileText className="w-3.5 h-3.5" />
                    <span>Tambah Esai</span>
                  </button>
                </div>
              </div>
            </div>

            {/* KOLOM KANAN (5/12): PENGATURAN KUSTOM BERBEDA PER MODE */}
            <div className="lg:col-span-5 space-y-6">
              {isLatihan ? (
                <>
                  {/* 1. PENGATURAN WAKTU & SKOR QUIZ LATIHAN */}
                  <div className="rounded-3xl bg-[#151c36]/95 backdrop-blur-md border-2 border-cyan-500/35 p-5 md:p-6 shadow-[0_0_25px_rgba(0,195,255,0.14)] space-y-5">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
                        <Clock className="w-4 h-4 text-cyan-400" />
                        <span>Pengaturan Waktu & Skor (Latihan)</span>
                      </h2>
                    </div>

                    <div className="space-y-2.5">
                      <label className="block text-xs font-bold text-gray-300">
                        Mode Batas Waktu Pengerjaan
                      </label>
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => setLatihanTimeMode('per_question')}
                          className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                            latihanTimeMode === 'per_question'
                              ? 'bg-cyan-500/20 border-cyan-400 text-white'
                              : 'bg-[#0b1026] border-white/10 text-gray-400 hover:text-white'
                          }`}
                        >
                          <span className="block text-xs font-extrabold">
                            Waktu Per Soal
                          </span>
                          <span className="text-[10px] opacity-80">
                            Timer di-reset tiap ganti soal
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setLatihanTimeMode('total_quiz')}
                          className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                            latihanTimeMode === 'total_quiz'
                              ? 'bg-cyan-500/20 border-cyan-400 text-white'
                              : 'bg-[#0b1026] border-white/10 text-gray-400 hover:text-white'
                          }`}
                        >
                          <span className="block text-xs font-extrabold">
                            Keseluruhan Soal
                          </span>
                          <span className="text-[10px] opacity-80">
                            1 timer total sampai selesai
                          </span>
                        </button>
                      </div>

                      {latihanTimeMode === 'per_question' ? (
                        <div className="p-3.5 rounded-2xl bg-[#0b1026] border border-cyan-500/25 flex items-center justify-between gap-3">
                          <div>
                            <span className="text-xs font-bold text-white block">
                              Default Detik Per Soal
                            </span>
                            <span className="text-[11px] text-gray-400">
                              Bisa diubah khusus di tiap kartu soal
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min={5}
                              max={600}
                              value={defaultQuestionSeconds || ''}
                              onChange={(e) =>
                                handleApplyDefaultQuestionSeconds(e.target.value)
                              }
                              onBlur={handleBlurDefaultQuestionSeconds}
                              className="w-16 px-2.5 py-1.5 rounded-xl bg-[#151c36] border border-cyan-400/40 text-xs font-extrabold text-cyan-200 text-center focus:outline-none"
                            />
                            <span className="text-xs text-gray-400">detik</span>
                            <button
                              type="button"
                              onClick={handleBlurDefaultQuestionSeconds}
                              className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-[11px] font-extrabold text-cyan-200 cursor-pointer"
                            >
                              Terapkan
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="p-3.5 rounded-2xl bg-[#0b1026] border border-cyan-500/25 flex items-center justify-between gap-3">
                          <div>
                            <span className="text-xs font-bold text-white block">
                              Total Durasi Keseluruhan
                            </span>
                            <span className="text-[11px] text-gray-400">
                              Berlaku untuk seluruh {questions.length} soal
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min={1}
                              max={300}
                              value={latihanTotalMinutes}
                              onChange={(e) =>
                                setLatihanTotalMinutes(
                                  Math.max(1, Number(e.target.value) || 15)
                                )
                              }
                              className="w-16 px-2.5 py-1.5 rounded-xl bg-[#151c36] border border-cyan-400/40 text-xs font-extrabold text-cyan-200 text-center focus:outline-none"
                            />
                            <span className="text-xs text-gray-400">menit</span>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-white/10 grid grid-cols-2 gap-2.5">
                      <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-400/35 flex items-center gap-2.5">
                        <Trophy className="w-4 h-4 text-amber-300 shrink-0" />
                        <div>
                          <span className="text-xs font-extrabold text-amber-200 block">
                            Point Aktif
                          </span>
                          <span className="text-[10px] text-gray-300">
                            Skor kecepatan & combo
                          </span>
                        </div>
                      </div>

                      <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-400/35 flex items-center gap-2.5">
                        <Award className="w-4 h-4 text-emerald-300 shrink-0" />
                        <div>
                          <span className="text-xs font-extrabold text-emerald-200 block">
                            Nilai Aktif
                          </span>
                          <span className="text-[10px] text-gray-300">
                            Skala evaluasi 0 - 100
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 2. MINI-GAME INTERAKTIF (KHUSUS LATIHAN) */}
                  <MiniGameManager
                    enabled={miniGamesEnabled}
                    mode={miniGameMode}
                    disabledIds={disabledMiniGameIds}
                    onToggleEnabled={setMiniGamesEnabled}
                    onChangeMode={setMiniGameMode}
                    onToggleGame={handleToggleMiniGame}
                    onEnableAll={() => setDisabledMiniGameIds([])}
                  />

                  {/* 3. MANAJEMEN 12 POWER-UPS */}
                  <PowerUpManager
                    enabled={powerUpsEnabled}
                    bannedIds={bannedPowerUpIds}
                    onToggleEnabled={setPowerUpsEnabled}
                    onToggleBan={handleToggleBanPowerUp}
                    onResetAll={() => setBannedPowerUpIds([])}
                  />
                </>
              ) : (
                /* PENGATURAN KUSTOM KHUSUS QUIZ ULANGAN */
                <div className="rounded-3xl bg-[#151c36]/95 backdrop-blur-md border-2 border-purple-500/40 p-5 md:p-6 shadow-[0_0_30px_rgba(168,85,247,0.16)] space-y-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
                      <ClipboardCheck className="w-4 h-4 text-purple-400" />
                      <span>Pengaturan Resmi Quiz Ulangan</span>
                    </h2>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#0b1026] border border-purple-500/30 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-white flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-purple-400" />
                        Waktu Keseluruhan Ujian
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] text-gray-400 font-bold">
                        Per soal dinonaktifkan
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <p className="text-[11px] text-gray-400">
                        Total waktu pengerjaan seluruh soal hingga selesai:
                      </p>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <input
                          type="number"
                          min={5}
                          max={300}
                          value={ulanganTotalMinutes}
                          onChange={(e) =>
                            setUlanganTotalMinutes(
                              Math.max(5, Number(e.target.value) || 45)
                            )
                          }
                          className="w-16 px-2.5 py-1.5 rounded-xl bg-[#151c36] border border-purple-400/50 text-xs font-extrabold text-purple-200 text-center focus:outline-none"
                        />
                        <span className="text-xs text-gray-400">menit</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <span className="block text-xs font-bold text-gray-300">
                      Navigasi Pengerjaan Siswa
                    </span>

                    <label className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#0b1026] border border-white/10 cursor-pointer hover:border-purple-400/40">
                      <div className="flex items-center gap-2.5">
                        <SkipForward className="w-4 h-4 text-cyan-400 shrink-0" />
                        <div>
                          <span className="text-xs font-extrabold text-white block">
                            Izinkan Melompati Soal
                          </span>
                          <span className="text-[11px] text-gray-400">
                            Siswa bebas berpindah nomor soal sebelum selesai
                          </span>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={allowSkipQuestion}
                        onChange={(e) => setAllowSkipQuestion(e.target.checked)}
                        className="w-4 h-4 accent-purple-500"
                      />
                    </label>

                    <label className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#0b1026] border border-white/10 cursor-pointer hover:border-purple-400/40">
                      <div className="flex items-center gap-2.5">
                        <Flag className="w-4 h-4 text-amber-400 shrink-0" />
                        <div>
                          <span className="text-xs font-extrabold text-white block">
                            Centang Soal Ragu-ragu
                          </span>
                          <span className="text-[11px] text-gray-400">
                            Siswa dapat menandai soal ragu-ragu untuk ditinjau
                            ulang
                          </span>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={allowDoubtfulMark}
                        onChange={(e) => setAllowDoubtfulMark(e.target.checked)}
                        className="w-4 h-4 accent-purple-500"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-400/30 flex items-center gap-2">
                      <Zap className="w-4 h-4 text-rose-400 shrink-0" />
                      <div>
                        <span className="text-xs font-extrabold text-rose-200 block">
                          Tanpa Power-Ups & Game
                        </span>
                        <span className="text-[10px] text-gray-400">
                          Dikunci nonaktif
                        </span>
                      </div>
                    </div>

                    <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-400/35 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                      <div>
                        <span className="text-xs font-extrabold text-emerald-200 block">
                          Hanya Nilai (0-100)
                        </span>
                        <span className="text-[10px] text-gray-400">
                          Tanpa sistem Point
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/10 space-y-2.5">
                    <span className="text-xs font-extrabold text-purple-300 flex items-center gap-1.5">
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>Hak Akses Melihat Nilai Ulangan</span>
                    </span>

                    <div className="grid grid-cols-1 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setAllowStudentViewGradeAfterFinish(false)
                        }
                        className={`p-3.5 rounded-2xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                          !allowStudentViewGradeAfterFinish
                            ? 'bg-purple-500/20 border-purple-400 text-white'
                            : 'bg-[#0b1026] border-white/10 text-gray-400 hover:text-white'
                        }`}
                      >
                        <EyeOff className="w-4 h-4 text-purple-300 shrink-0" />
                        <div>
                          <span className="text-xs font-extrabold block">
                            Hanya Pengajar yang Dapat Melihat Nilai
                          </span>
                          <span className="text-[11px] opacity-80">
                            Nilai dirahasiakan dari siswa setelah ujian selesai
                          </span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setAllowStudentViewGradeAfterFinish(true)
                        }
                        className={`p-3.5 rounded-2xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                          allowStudentViewGradeAfterFinish
                            ? 'bg-emerald-500/20 border-emerald-400 text-white'
                            : 'bg-[#0b1026] border-white/10 text-gray-400 hover:text-white'
                        }`}
                      >
                        <Eye className="w-4 h-4 text-emerald-300 shrink-0" />
                        <div>
                          <span className="text-xs font-extrabold block">
                            Izinkan Siswa Melihat Nilai Setelah Selesai
                          </span>
                          <span className="text-[11px] opacity-80">
                            Siswa dapat langsung melihat nilai akhir begitu ujian
                            dikumpulkan
                          </span>
                        </div>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      <CreateQuizModal
        isOpen={isQuizModalOpen}
        onClose={() => setIsQuizModalOpen(false)}
        user={user}
      />
    </div>
  );
}

function CreateQuizBuilderContent() {
  const searchParams = useSearchParams();
  return <CreateQuizBuilderInner key={searchParams.toString()} />;
}

export default function CreateQuizPage() {
  return (
    <Suspense fallback={<CreateQuizLoadingFallback />}>
      <CreateQuizBuilderContent />
    </Suspense>
  );
}