'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  Eye,
  EyeOff,
  FileText,
  Flag,
  Globe,
  HelpCircle,
  ListChecks,
  Loader2,
  Lock,
  Plus,
  Save,
  SkipForward,
  X,
  Zap,
} from 'lucide-react';
import Background from '@/app/Dashboard/components/Background';
import FloatingBackgroundIcons from '@/app/components/FloatingBackgroundIcons';
import DashboardNavbar from '@/app/Dashboard/components/DashboardNavbar';
import { UserData } from '@/app/Dashboard/components/UserProfileCard';
import CreateQuizModal from '@/app/Dashboard/components/CreateQuizModal';
import QuizCard from '@/app/Dashboard/components/QuizCard';
import AnimatedModal from '@/app/components/AnimatedModal';
import AppIcon from '@/app/components/AppIcon';
import { trackAchievement } from '@/app/utils/trackAchievement';
import { usePopup } from '@/app/components/PopupProvider';
import { apiClient } from '@/app/lib/api-client';
import { SCHOOL_LEVEL_OPTIONS, type SchoolLevel } from '@/app/lib/school-level';
import {
  ALL_POWERUPS,
  LatihanMiniGameMode,
  LatihanTimeMode,
  QuestionType,
  QuizMode,
  QuizQuestion,
  QuizVisibility,
} from './types';
import { ImportedQuizMetadata } from './utils/quizFileTransfer';
import QuizBannerPicker from './components/QuizBannerPicker';
import QuizFileImportExportBar from './components/QuizFileImportExportBar';
import PowerUpManager from './components/PowerUpManager';
import MiniGameManager from './components/MiniGameManager';
import QuestionEditorCard from './components/QuestionEditorCard';

type SettingsTab = 'time' | 'minigame' | 'powerup';

interface PublishedQuizModalData {
  id: string;
  title: string;
  mode: QuizMode;
  visibility: QuizVisibility;
  gameCode: string;
  questionCount: number;
}

function createEmptyQuestion(
  type: QuestionType = 'PG',
  defaultSeconds = 30,
  explicitId?: string,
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

async function dataUriToBannerFile(dataUri: string): Promise<File | null> {
  try {
    const res = await fetch(dataUri);
    const blob = await res.blob();
    const mime = blob.type || 'image/png';
    const ext = mime.includes('webp')
      ? 'webp'
      : mime.includes('jpeg') || mime.includes('jpg')
        ? 'jpg'
        : 'png';
    return new File([blob], `imported-banner.${ext}`, { type: mime });
  } catch {
    return null;
  }
}

function CreateQuizLoadingFallback() {
  return (
    <div className="relative min-h-screen w-full bg-canvas text-text-primary flex flex-col items-center justify-center">
      <Background />
      <div className="relative z-10 flex flex-col items-center gap-3">
        <Loader2 className="w-8 h-8 text-accent animate-spin" />
        <p className="text-sm text-text-secondary font-medium">
          Menyiapkan studio pembuatan Quiz...
        </p>
      </div>
    </div>
  );
}

function CreateQuizBuilderInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefersReducedMotion = useReducedMotion();
  const { showError, showWarning } = usePopup();

  const [user, setUser] = useState<UserData | null>(null);
  const [loadingUser, setLoadingUser] = useState<boolean>(true);
  const [isQuizModalOpen, setIsQuizModalOpen] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);

  // Modal sukses publikasi + salin token 6 digit
  const [publishedQuiz, setPublishedQuiz] =
    useState<PublishedQuizModalData | null>(null);
  const [tokenCopied, setTokenCopied] = useState<boolean>(false);

  // Tab panel pengaturan kanan (Mode Latihan)
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('time');

  // Metadata dari CreateQuizModal
  const [title, setTitle] = useState<string>(searchParams.get('title') || '');
  const [subject, setSubject] = useState<string>(
    searchParams.get('subject') || '',
  );
  const [schoolLevel, setSchoolLevel] = useState<string>(
    searchParams.get('level') || 'SMP',
  );
  const initialParamType =
    searchParams.get('type') === 'Ulangan' ? 'Ulangan' : 'Latihan';
  const [quizMode, setQuizMode] = useState<QuizMode>(initialParamType);

  // Fitur baru: Visibilitas (PUBLIC / PRIVATE) & Banner Kartu
  const [visibility, setVisibility] = useState<QuizVisibility>('PUBLIC');
  const [banner, setBanner] = useState<string | null>(null);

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

  const safeDefaultSeconds = Math.min(
    600,
    Math.max(5, Number(defaultQuestionSeconds) || 30),
  );

  const exportMeta = useMemo(
    () => ({
      title,
      subject,
      schoolLevel: schoolLevel as SchoolLevel,
      mode: quizMode,
      visibility,
      banner,
      latihanSettings:
        quizMode === 'Latihan'
          ? {
              timeMode: latihanTimeMode,
              defaultQuestionSeconds: safeDefaultSeconds,
              totalQuizMinutes: latihanTotalMinutes,
              powerUpsEnabled,
              bannedPowerUpIds,
              correctStreakInterval: 3,
              wrongPenaltyInterval: 5,
              allowInventorySave: true,
              hasPoints: true,
              hasGrade: true,
              miniGamesEnabled,
              miniGameMode,
              disabledMiniGameIds,
            }
          : undefined,
      ulanganSettings:
        quizMode === 'Ulangan'
          ? {
              totalQuizMinutes: ulanganTotalMinutes,
              powerUpsEnabled: false,
              allowSkipQuestion,
              allowDoubtfulMark,
              allowStudentViewGradeAfterFinish,
              hasPoints: false,
              hasGrade: true,
            }
          : undefined,
    }),
    [
      title,
      subject,
      schoolLevel,
      quizMode,
      visibility,
      banner,
      latihanTimeMode,
      safeDefaultSeconds,
      latihanTotalMinutes,
      powerUpsEnabled,
      bannedPowerUpIds,
      miniGamesEnabled,
      miniGameMode,
      disabledMiniGameIds,
      ulanganTotalMinutes,
      allowSkipQuestion,
      allowDoubtfulMark,
      allowStudentViewGradeAfterFinish,
    ],
  );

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
                Number(updated.timeLimitSeconds) || safeDefault,
              ),
            }
          : q,
      ),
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
          Number(target.timeLimitSeconds) || safeDefault,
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

  const applyImportedMetadata = (
    meta: ImportedQuizMetadata | undefined,
    overwriteAll: boolean,
  ) => {
    if (!meta) return;

    if (meta.title && (overwriteAll || !title.trim())) {
      setTitle(meta.title);
    }
    if (meta.subject && (overwriteAll || !subject.trim())) {
      setSubject(meta.subject);
    }
    if (meta.schoolLevel && overwriteAll) {
      setSchoolLevel(meta.schoolLevel);
    }
    if (meta.mode && overwriteAll) {
      if (meta.mode === 'Ulangan' && isTeacher) {
        setQuizMode('Ulangan');
      } else if (meta.mode === 'Latihan') {
        setQuizMode('Latihan');
      }
    }

    // Terapkan visibility & banner (v2.0; file v1 otomatis fallback ke PUBLIC & null)
    if (overwriteAll) {
      setVisibility(meta.visibility);
      setBanner(meta.banner);
    } else {
      if (meta.visibility === 'PRIVATE') setVisibility('PRIVATE');
      if (!banner && meta.banner) setBanner(meta.banner);
    }

    if (overwriteAll && meta.latihanSettings) {
      const ls = meta.latihanSettings;
      if (ls.timeMode === 'per_question' || ls.timeMode === 'total_quiz') {
        setLatihanTimeMode(ls.timeMode);
      }
      if (typeof ls.defaultQuestionSeconds === 'number') {
        setDefaultQuestionSeconds(
          Math.min(600, Math.max(5, ls.defaultQuestionSeconds)),
        );
      }
      if (typeof ls.totalQuizMinutes === 'number') {
        setLatihanTotalMinutes(Math.max(1, ls.totalQuizMinutes));
      }
      if (typeof ls.powerUpsEnabled === 'boolean') {
        setPowerUpsEnabled(ls.powerUpsEnabled);
      }
      if (Array.isArray(ls.bannedPowerUpIds)) {
        setBannedPowerUpIds(ls.bannedPowerUpIds);
      }
      if (typeof ls.miniGamesEnabled === 'boolean') {
        setMiniGamesEnabled(ls.miniGamesEnabled);
      }
      if (ls.miniGameMode === 'random_pool' || ls.miniGameMode === 'per_question') {
        setMiniGameMode(ls.miniGameMode);
      }
      if (Array.isArray(ls.disabledMiniGameIds)) {
        setDisabledMiniGameIds(ls.disabledMiniGameIds);
      }
    }

    if (overwriteAll && meta.ulanganSettings) {
      const us = meta.ulanganSettings;
      if (typeof us.totalQuizMinutes === 'number') {
        setUlanganTotalMinutes(Math.max(5, us.totalQuizMinutes));
      }
      if (typeof us.allowSkipQuestion === 'boolean') {
        setAllowSkipQuestion(us.allowSkipQuestion);
      }
      if (typeof us.allowDoubtfulMark === 'boolean') {
        setAllowDoubtfulMark(us.allowDoubtfulMark);
      }
      if (typeof us.allowStudentViewGradeAfterFinish === 'boolean') {
        setAllowStudentViewGradeAfterFinish(
          us.allowStudentViewGradeAfterFinish,
        );
      }
    }
  };

  const handleImportAppend = (
    imported: QuizQuestion[],
    meta?: ImportedQuizMetadata,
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

    applyImportedMetadata(meta, false);
  };

  const handleImportReplace = (
    imported: QuizQuestion[],
    meta?: ImportedQuizMetadata,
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
    applyImportedMetadata(meta, true);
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
      prev.map((q) => ({ ...q, timeLimitSeconds: effectiveSec })),
    );
  };

  const handleBlurDefaultQuestionSeconds = () => {
    const safeSec = getSafeDefaultSeconds();
    setDefaultQuestionSeconds(safeSec);
    setQuestions((prev) =>
      prev.map((q) => ({ ...q, timeLimitSeconds: safeSec })),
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

  const handleCopyToken = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setTokenCopied(true);
      setTimeout(() => setTokenCopied(false), 2400);
    } catch {
      // Fallback jika clipboard API diblokir
    }
  };

  const handleSaveQuiz = async () => {
    if (!title.trim() || !subject.trim()) {
      await showWarning(
        'Judul Quiz dan Mata Pelajaran wajib diisi.',
        'Data Belum Lengkap',
      );
      return;
    }

    if (questions.length < 1) {
      await showWarning('Minimal harus terdapat 1 soal.', 'Soal Kosong');
      return;
    }

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.prompt.trim()) {
        await showWarning(
          `Pertanyaan pada Soal #${i + 1} belum diisi.`,
          'Soal Belum Lengkap',
        );
        return;
      }
      if (q.type === 'PG') {
        if (q.options.some((opt) => !opt.trim())) {
          await showWarning(
            `Semua opsi jawaban (A, B, C, D) pada Soal #${i + 1} wajib diisi.`,
            'Opsi Belum Lengkap',
          );
          return;
        }
      } else {
        if (q.referenceKeywords.length === 0) {
          await showWarning(
            `Soal Esai #${i + 1} wajib memiliki minimal 1 kata kunci acuan jawaban.`,
            'Kata Kunci Esai Kosong',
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
      // Saat mode "Acak Otomatis" (atau Mini-Game nonaktif / Ulangan), pastikan miniGameId direset ke 'auto' pada payload tersimpan agar tidak tertimpa pilihan manual per soal sebelumnya
      miniGameId:
        isLatihan && miniGamesEnabled && miniGameMode === 'per_question'
          ? q.miniGameId || 'auto'
          : 'auto',
    }));

    setSaving(true);
    try {
      // Jika banner hasil impor berupa data:image URI, unggah dulu ke server agar tersimpan bersih
      let finalBanner: string | null = banner?.trim() || null;
      if (finalBanner && finalBanner.startsWith('data:image/')) {
        const bannerFile = await dataUriToBannerFile(finalBanner);
        if (bannerFile && bannerFile.size <= 3 * 1024 * 1024) {
          const uploaded = await apiClient.uploadQuizBanner(bannerFile);
          if (uploaded?.bannerUrl) {
            finalBanner = String(uploaded.bannerUrl);
            setBanner(finalBanner);
          }
        }
      }

      const payload = {
        title: title.trim(),
        subject: subject.trim(),
        schoolLevel,
        mode: isTeacher ? quizMode : 'Latihan',
        visibility,
        banner: finalBanner,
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
        setTokenCopied(false);
        setPublishedQuiz({
          id: createdQuiz.id,
          title: createdQuiz.title,
          mode: createdQuiz.mode,
          visibility: createdQuiz.visibility === 'PRIVATE' ? 'PRIVATE' : 'PUBLIC',
          gameCode: createdQuiz.gameCode,
          questionCount: normalizedQuestions.length,
        });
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
    <div className="relative min-h-screen w-full bg-canvas text-text-primary overflow-x-hidden">
      <Background />
      <FloatingBackgroundIcons />

      <div className="relative z-10 flex flex-col min-h-screen">
        <DashboardNavbar
          role={user.role}
          onOpenCreateQuiz={() => setIsQuizModalOpen(true)}
        />

        {/* STICKY ACTION SUB-HEADER */}
        <div className="sticky top-[67px] z-30 bg-white/95 dark:bg-[#121829]/95 backdrop-blur-md border-b border-slate-200 dark:border-indigo-500/20 shadow-xs dark:shadow-none transition-colors duration-200">
          <div className="max-w-[1380px] mx-auto px-4 md:px-6 lg:pl-28 2xl:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => router.push('/Dashboard')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-inset hover:bg-elevated border-[1.5px] border-slate-300 dark:border-border-subtle text-text-secondary hover:text-text-primary text-xs font-bold transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </button>

              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border ${
                  isLatihan
                    ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300 dark:border-emerald-500/35 text-success-text'
                    : 'bg-violet-50 dark:bg-violet-500/15 border-violet-300 dark:border-violet-500/35 text-violet-text'
                }`}
              >
                <AppIcon
                  name={
                    isLatihan
                      ? 'solar:book-2-bold-duotone'
                      : 'solar:clipboard-check-bold-duotone'
                  }
                  size={15}
                />
                <span>Quiz {quizMode}</span>
              </span>

              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold border ${
                  visibility === 'PRIVATE'
                    ? 'bg-amber-50 dark:bg-reward-soft border-amber-300 dark:border-reward/35 text-reward-text'
                    : 'bg-blue-50 dark:bg-accent-soft border-blue-300 dark:border-accent/35 text-accent-text'
                }`}
              >
                {visibility === 'PRIVATE' ? (
                  <>
                    <Lock className="w-3 h-3" />
                    <span>Private (Token)</span>
                  </>
                ) : (
                  <>
                    <Globe className="w-3 h-3" />
                    <span>Public</span>
                  </>
                )}
              </span>

              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary tabular-nums">
                <span>·</span>
                <strong className="text-text-primary">{questions.length}</strong>{' '}
                Soal
              </span>
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={handleSaveQuiz}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white border-b-4 active:border-b-0 active:translate-y-[2px] transition-all duration-200 ease-out disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
                isLatihan
                  ? 'bg-accent hover:bg-accent-hover border-accent-lip'
                  : 'bg-violet hover:bg-violet-hover border-violet-lip'
              }`}
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>
                {saving ? 'Menyimpan...' : 'Simpan & Terbitkan Quiz'}
              </span>
            </button>
          </div>
        </div>

        {/* KONTEN UTAMA 2 KOLOM SEIMBANG */}
        <main className="flex-1 w-full max-w-[1380px] mx-auto px-4 md:px-6 lg:pl-28 2xl:px-8 pt-6 pb-36">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* KOLOM KIRI (~66%): IDENTITAS, VISIBILITAS, BANNER, IMPOR, & DAFTAR SOAL */}
            <div className="lg:col-span-8 space-y-5 min-w-0">
              {/* Kartu 1: Identitas, Visibilitas & Banner Quiz */}
              <section className="rounded-2xl bg-surface border-[1.5px] border-slate-300 dark:border-border-subtle border-b-4 border-b-slate-300/90 dark:border-b-border-tactile shadow-sm dark:shadow-none overflow-hidden transition-colors duration-200">
                <div
                  aria-hidden="true"
                  className={`h-1.5 w-full ${
                    isLatihan ? 'bg-accent' : 'bg-violet'
                  }`}
                />

                <div className="p-5 sm:p-6 space-y-5">
                  {/* Header Identitas + Mode Switcher */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${
                          isLatihan
                            ? 'bg-accent-soft border-accent/30 text-accent-text'
                            : 'bg-violet-soft border-violet/30 text-violet-text'
                        }`}
                      >
                        <AppIcon name="solar:stars-bold-duotone" size={20} />
                      </div>
                      <div>
                        <h1 className="font-heading text-base sm:text-lg font-bold text-text-primary leading-tight">
                          Identitas, Visibilitas &amp; Banner Quiz
                        </h1>
                        <p className="text-[11px] text-text-secondary">
                          Lengkapi info utama, atur akses publik/token, &amp;
                          pilih banner kartu
                        </p>
                      </div>
                    </div>

                    {isTeacher && (
                      <div className="inline-flex rounded-xl bg-inset p-1 border-[1.5px] border-slate-300 dark:border-border-subtle">
                        <button
                          type="button"
                          onClick={() => setQuizMode('Latihan')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            isLatihan
                              ? 'bg-success text-[#0F131F] shadow-2xs'
                              : 'text-text-secondary hover:text-text-primary'
                          }`}
                        >
                          Quiz Latihan
                        </button>
                        <button
                          type="button"
                          onClick={() => setQuizMode('Ulangan')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            !isLatihan
                              ? 'bg-violet text-white shadow-2xs'
                              : 'text-text-secondary hover:text-text-primary'
                          }`}
                        >
                          Quiz Ulangan
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Form Grid Identitas */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="studio-quiz-title"
                        className="block text-xs font-bold text-text-secondary mb-1.5"
                      >
                        Judul Quiz
                      </label>
                      <input
                        id="studio-quiz-title"
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder={
                          isLatihan
                            ? 'Contoh: Latihan Persamaan Kuadrat & Grafik'
                            : 'Contoh: Ulangan Harian Bab 3 - Sistem Tata Surya'
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle focus:border-accent focus:ring-2 focus:ring-accent/20 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus-visible:outline-none transition-all"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="studio-quiz-subject"
                        className="block text-xs font-bold text-text-secondary mb-1.5"
                      >
                        Mata Pelajaran
                      </label>
                      <input
                        id="studio-quiz-subject"
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Contoh: Matematika / IPA / Informatika"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle focus:border-accent focus:ring-2 focus:ring-accent/20 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus-visible:outline-none transition-all"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="studio-quiz-level"
                        className="block text-xs font-bold text-text-secondary mb-1.5"
                      >
                        Jenjang / Kategori
                      </label>
                      <div className="relative">
                        <select
                          id="studio-quiz-level"
                          value={schoolLevel}
                          onChange={(e) => setSchoolLevel(e.target.value)}
                          className="w-full appearance-none pl-3.5 pr-10 py-2.5 rounded-xl bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle focus:border-accent focus:ring-2 focus:ring-accent/20 text-sm font-medium text-text-primary focus:outline-none focus-visible:outline-none transition-all cursor-pointer"
                        >
                          {SCHOOL_LEVEL_OPTIONS.map((opt) => (
                            <option
                              key={opt.value}
                              value={opt.value}
                              className="bg-surface text-text-primary"
                            >
                              {opt.description}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                      </div>
                    </div>
                  </div>

                  {/* Kontrol Visibilitas Public / Private (Khusus Token) */}
                  <div className="space-y-2.5 pt-3 border-t border-slate-200 dark:border-border-subtle">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-text-primary inline-flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-accent-text" />
                        <span>Visibilitas Quiz</span>
                      </span>
                      {!isLatihan && (
                        <span className="text-[11px] font-medium text-violet-text">
                          Catatan: Quiz Ulangan otomatis tidak tampil di Kuis
                          Pilihan Dashboard
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setVisibility('PUBLIC')}
                        aria-pressed={visibility === 'PUBLIC'}
                        className={`p-3.5 rounded-xl border-2 border-b-4 text-left transition-all duration-150 cursor-pointer active:translate-y-[1px] ${
                          visibility === 'PUBLIC'
                            ? 'bg-blue-50/90 dark:bg-accent-soft border-accent border-b-accent-lip shadow-2xs'
                            : 'bg-inset border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-border-tactile hover:border-accent/55'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-text-primary">
                            <Globe className="w-4 h-4 text-accent-text" />
                            <span>Public</span>
                          </span>
                          {visibility === 'PUBLIC' && (
                            <AppIcon
                              name="fluent-color:checkmark-circle-24"
                              size={16}
                            />
                          )}
                        </div>
                        <p className="text-[11px] text-text-secondary leading-relaxed">
                          Tampil di katalog <strong>Kuis Pilihan</strong>{' '}
                          Dashboard (non-Ulangan) dan bisa dimainkan siapa saja.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setVisibility('PRIVATE')}
                        aria-pressed={visibility === 'PRIVATE'}
                        className={`p-3.5 rounded-xl border-2 border-b-4 text-left transition-all duration-150 cursor-pointer active:translate-y-[1px] ${
                          visibility === 'PRIVATE'
                            ? 'bg-amber-50/90 dark:bg-reward-soft border-reward border-b-reward-lip shadow-2xs'
                            : 'bg-inset border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-border-tactile hover:border-reward/55'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-text-primary">
                            <Lock className="w-4 h-4 text-reward-text" />
                            <span>Private (Khusus Token)</span>
                          </span>
                          {visibility === 'PRIVATE' && (
                            <AppIcon
                              name="fluent-color:checkmark-circle-24"
                              size={16}
                            />
                          )}
                        </div>
                        <p className="text-[11px] text-text-secondary leading-relaxed">
                          Disembunyikan dari Dashboard &amp; pencarian. Hanya
                          bisa dimainkan via <strong>Token 6 digit</strong> atau
                          Ruang Kelas.
                        </p>
                      </button>
                    </div>
                  </div>

                  {/* Pemilih Banner Kartu Quiz (Tanpa Banner / 10 Default / Upload Sendiri) */}
                  <QuizBannerPicker value={banner} onChange={setBanner} />
                </div>
              </section>

              {/* Kartu 2: Panel Impor & Ekspor (.qrquiz v2 / .csv) Collapsible */}
              <QuizFileImportExportBar
                questions={questions}
                quizTitle={title}
                quizSubject={subject}
                defaultQuestionSeconds={getSafeDefaultSeconds()}
                exportMeta={exportMeta}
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
                    miniGameMode={miniGameMode}
                    disabledMiniGameIds={disabledMiniGameIds}
                    canDelete={questions.length > 1}
                    onChange={(updated) => handleUpdateQuestion(idx, updated)}
                    onDuplicate={() => handleDuplicateQuestion(idx)}
                    onDelete={() => handleDeleteQuestion(idx)}
                  />
                ))}
              </div>

              {/* Toolbar Tambah Soal Baru */}
              <div className="rounded-2xl bg-surface border-2 border-dashed border-slate-300 dark:border-border-subtle p-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-heading text-sm font-bold text-text-primary">
                    Tambah Soal Baru
                  </p>
                  <p className="text-xs text-text-secondary">
                    Kombinasikan soal Pilihan Ganda dan Esai tanpa batas jumlah
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleAddQuestion('PG')}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-accent hover:bg-accent-hover border-b-4 border-accent-lip active:border-b-0 active:translate-y-[2px] text-white text-xs font-bold transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <ListChecks className="w-3.5 h-3.5" />
                    <span>Tambah PG</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAddQuestion('Esai')}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-violet hover:bg-violet-hover border-b-4 border-violet-lip active:border-b-0 active:translate-y-[2px] text-white text-xs font-bold transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <FileText className="w-3.5 h-3.5" />
                    <span>Tambah Esai</span>
                  </button>
                </div>
              </div>
            </div>

            {/* KOLOM KANAN (~33%, STICKY SIDEBAR): LIVE PREVIEW + PANEL PENGATURAN BERTAB */}
            <aside className="lg:col-span-4 lg:sticky lg:top-[132px] space-y-5 min-w-0">
              {/* 1. LIVE PREVIEW KARTU QUIZ */}
              <div className="rounded-2xl bg-surface border-[1.5px] border-slate-300 dark:border-border-subtle border-b-4 border-b-slate-300/90 dark:border-b-border-tactile shadow-sm dark:shadow-none p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-heading text-xs font-bold uppercase tracking-wider text-text-secondary">
                    <AppIcon
                      name="solar:eye-bold-duotone"
                      size={16}
                      className="text-accent-text"
                    />
                    <span>Live Preview Kartu</span>
                  </span>
                  <span className="text-[11px] font-semibold text-text-muted">
                    Tampilan Dashboard
                  </span>
                </div>

                <QuizCard
                  previewMode
                  title={title.trim() || 'Judul Quiz Kamu'}
                  subject={subject.trim() || 'Mata Pelajaran'}
                  questionCount={questions.length}
                  schoolLevel={schoolLevel}
                  mode={quizMode}
                  authorName={user.name}
                  authorRole={user.role}
                  gameCode="123456"
                  banner={banner}
                  visibility={visibility}
                />
              </div>

              {/* 2. PANEL PENGATURAN BERTAB (LATIHAN) / RESMI (ULANGAN) */}
              {isLatihan ? (
                <div className="rounded-2xl bg-surface border-[1.5px] border-slate-300 dark:border-border-subtle border-b-4 border-b-slate-300/90 dark:border-b-border-tactile shadow-sm dark:shadow-none overflow-hidden">
                  <div className="h-1.5 w-full bg-success" />

                  <div className="p-4 sm:p-5 space-y-4">
                    {/* Segmented Control 3 Tab */}
                    <div
                      role="tablist"
                      aria-label="Pengaturan Quiz Latihan"
                      className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle"
                    >
                      {(
                        [
                          { id: 'time', label: 'Waktu & Skor' },
                          { id: 'minigame', label: 'Mini-Game' },
                          { id: 'powerup', label: 'Power-Up' },
                        ] as const
                      ).map((tab) => {
                        const active = settingsTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setSettingsTab(tab.id)}
                            className={`relative z-10 py-2 px-2 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                              active
                                ? 'text-white'
                                : 'text-text-secondary hover:text-text-primary'
                            }`}
                          >
                            {active && (
                              <motion.div
                                layoutId="createquiz-settings-tab-pill"
                                transition={
                                  prefersReducedMotion
                                    ? { duration: 0.01 }
                                    : {
                                        type: 'spring',
                                        stiffness: 420,
                                        damping: 32,
                                      }
                                }
                                className="absolute inset-0 -z-10 rounded-lg bg-accent border-b-2 border-accent-lip shadow-2xs"
                              />
                            )}
                            <span className="truncate">{tab.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Tab Content */}
                    <AnimatePresence mode="wait" initial={false}>
                      {settingsTab === 'time' && (
                        <motion.div
                          key="tab-time"
                          initial={
                            prefersReducedMotion
                              ? false
                              : { opacity: 0, y: 6 }
                          }
                          animate={{ opacity: 1, y: 0 }}
                          exit={
                            prefersReducedMotion
                              ? undefined
                              : { opacity: 0, y: -6 }
                          }
                          transition={{ duration: 0.16 }}
                          className="space-y-4"
                        >
                          <div className="space-y-2.5">
                            <label className="block text-xs font-bold text-text-secondary">
                              Mode Batas Waktu Pengerjaan
                            </label>
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setLatihanTimeMode('per_question')
                                }
                                className={`p-3 rounded-xl border-[1.5px] border-b-[3px] text-left transition-all cursor-pointer ${
                                  latihanTimeMode === 'per_question'
                                    ? 'bg-blue-50/90 dark:bg-accent-soft border-accent border-b-accent-lip text-text-primary'
                                    : 'bg-inset border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-border-tactile text-text-secondary hover:text-text-primary'
                                }`}
                              >
                                <span className="block text-xs font-bold">
                                  Waktu Per Soal
                                </span>
                                <span className="text-[10px] text-text-secondary">
                                  Reset tiap ganti soal
                                </span>
                              </button>

                              <button
                                type="button"
                                onClick={() => setLatihanTimeMode('total_quiz')}
                                className={`p-3 rounded-xl border-[1.5px] border-b-[3px] text-left transition-all cursor-pointer ${
                                  latihanTimeMode === 'total_quiz'
                                    ? 'bg-blue-50/90 dark:bg-accent-soft border-accent border-b-accent-lip text-text-primary'
                                    : 'bg-inset border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-border-tactile text-text-secondary hover:text-text-primary'
                                }`}
                              >
                                <span className="block text-xs font-bold">
                                  Keseluruhan Soal
                                </span>
                                <span className="text-[10px] text-text-secondary">
                                  1 timer total sesi
                                </span>
                              </button>
                            </div>

                            {latihanTimeMode === 'per_question' ? (
                              <div className="p-3.5 rounded-xl bg-inset border border-slate-300 dark:border-border-subtle flex flex-wrap items-center justify-between gap-2.5">
                                <div>
                                  <span className="text-xs font-bold text-text-primary block">
                                    Default Detik / Soal
                                  </span>
                                  <span className="text-[11px] text-text-secondary">
                                    Bisa diubah per kartu soal
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="number"
                                    min={5}
                                    max={600}
                                    value={defaultQuestionSeconds || ''}
                                    onChange={(e) =>
                                      handleApplyDefaultQuestionSeconds(
                                        e.target.value,
                                      )
                                    }
                                    onBlur={handleBlurDefaultQuestionSeconds}
                                    className="w-16 px-2 py-1.5 rounded-lg bg-surface border-[1.5px] border-slate-300 dark:border-border-subtle focus:border-accent font-mono text-xs font-bold text-accent-text text-center tabular-nums focus:outline-none focus-visible:outline-none"
                                  />
                                  <span className="text-xs text-text-secondary">
                                    dtk
                                  </span>
                                  <button
                                    type="button"
                                    onClick={handleBlurDefaultQuestionSeconds}
                                    className="px-2.5 py-1.5 rounded-lg bg-accent-soft hover:bg-accent/20 border border-accent/35 text-[11px] font-bold text-accent-text cursor-pointer"
                                  >
                                    Terapkan
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="p-3.5 rounded-xl bg-inset border border-slate-300 dark:border-border-subtle flex items-center justify-between gap-3">
                                <div>
                                  <span className="text-xs font-bold text-text-primary block">
                                    Total Durasi Sesi
                                  </span>
                                  <span className="text-[11px] text-text-secondary tabular-nums">
                                    Untuk seluruh {questions.length} soal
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
                                        Math.max(
                                          1,
                                          Number(e.target.value) || 15,
                                        ),
                                      )
                                    }
                                    className="w-16 px-2 py-1.5 rounded-lg bg-surface border-[1.5px] border-slate-300 dark:border-border-subtle focus:border-accent font-mono text-xs font-bold text-accent-text text-center tabular-nums focus:outline-none focus-visible:outline-none"
                                  />
                                  <span className="text-xs text-text-secondary">
                                    mnt
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="pt-3 border-t border-slate-200 dark:border-border-subtle grid grid-cols-2 gap-2.5">
                            <div className="p-3 rounded-xl bg-amber-50/90 dark:bg-reward-soft border border-amber-300/80 dark:border-reward/30 flex items-center gap-2.5">
                              <AppIcon
                                name="fluent-color:trophy-24"
                                size={20}
                              />
                              <div>
                                <span className="text-xs font-bold text-reward-text block">
                                  Point Aktif
                                </span>
                                <span className="text-[10px] text-text-secondary">
                                  Kecepatan &amp; combo
                                </span>
                              </div>
                            </div>

                            <div className="p-3 rounded-xl bg-emerald-50/90 dark:bg-success-soft border border-emerald-300/80 dark:border-success/30 flex items-center gap-2.5">
                              <AppIcon
                                name="fluent-color:ribbon-star-24"
                                size={20}
                              />
                              <div>
                                <span className="text-xs font-bold text-success-text block">
                                  Nilai Aktif
                                </span>
                                <span className="text-[10px] text-text-secondary">
                                  Skala 0 – 100
                                </span>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {settingsTab === 'minigame' && (
                        <motion.div
                          key="tab-minigame"
                          initial={
                            prefersReducedMotion
                              ? false
                              : { opacity: 0, y: 6 }
                          }
                          animate={{ opacity: 1, y: 0 }}
                          exit={
                            prefersReducedMotion
                              ? undefined
                              : { opacity: 0, y: -6 }
                          }
                          transition={{ duration: 0.16 }}
                        >
                          <MiniGameManager
                            enabled={miniGamesEnabled}
                            mode={miniGameMode}
                            disabledIds={disabledMiniGameIds}
                            draftQuestions={questions}
                            onToggleEnabled={setMiniGamesEnabled}
                            onChangeMode={setMiniGameMode}
                            onToggleGame={handleToggleMiniGame}
                            onEnableAll={() => setDisabledMiniGameIds([])}
                          />
                        </motion.div>
                      )}

                      {settingsTab === 'powerup' && (
                        <motion.div
                          key="tab-powerup"
                          initial={
                            prefersReducedMotion
                              ? false
                              : { opacity: 0, y: 6 }
                          }
                          animate={{ opacity: 1, y: 0 }}
                          exit={
                            prefersReducedMotion
                              ? undefined
                              : { opacity: 0, y: -6 }
                          }
                          transition={{ duration: 0.16 }}
                        >
                          <PowerUpManager
                            enabled={powerUpsEnabled}
                            bannedIds={bannedPowerUpIds}
                            draftQuestions={questions}
                            onToggleEnabled={setPowerUpsEnabled}
                            onToggleBan={handleToggleBanPowerUp}
                            onResetAll={() => setBannedPowerUpIds([])}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              ) : (
                /* PENGATURAN RESMI QUIZ ULANGAN */
                <div className="rounded-2xl bg-surface border-[1.5px] border-violet-300 dark:border-violet-500/35 border-b-4 border-b-violet-400/80 dark:border-b-border-tactile shadow-sm dark:shadow-none overflow-hidden">
                  <div className="h-1.5 w-full bg-violet" />

                  <div className="p-5 space-y-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-violet-soft border border-violet/30 text-violet-text flex items-center justify-center shrink-0">
                        <AppIcon
                          name="solar:clipboard-check-bold-duotone"
                          size={20}
                        />
                      </div>
                      <div>
                        <h2 className="font-heading text-sm font-bold text-text-primary">
                          Pengaturan Resmi Quiz Ulangan
                        </h2>
                        <p className="text-[11px] text-text-secondary">
                          Mode evaluasi CBT layar penuh anti-curang
                        </p>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-inset border border-slate-300 dark:border-border-subtle space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-text-primary inline-flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-violet-text" />
                          <span>Waktu Keseluruhan Ujian</span>
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-surface border border-slate-300 dark:border-border-subtle text-[10px] text-text-secondary font-bold">
                          Per soal off
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <p className="text-[11px] text-text-secondary">
                          Total durasi pengerjaan seluruh soal:
                        </p>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <input
                            type="number"
                            min={5}
                            max={300}
                            value={ulanganTotalMinutes}
                            onChange={(e) =>
                              setUlanganTotalMinutes(
                                Math.max(5, Number(e.target.value) || 45),
                              )
                            }
                            className="w-16 px-2 py-1.5 rounded-lg bg-surface border-[1.5px] border-slate-300 dark:border-border-subtle focus:border-violet font-mono text-xs font-bold text-violet-text text-center tabular-nums focus:outline-none focus-visible:outline-none"
                          />
                          <span className="text-xs text-text-secondary">
                            mnt
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="block text-xs font-bold text-text-secondary">
                        Navigasi Pengerjaan Siswa
                      </span>

                      <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-inset border border-slate-300 dark:border-border-subtle cursor-pointer hover:border-violet/50 transition-colors">
                        <div className="flex items-center gap-2.5">
                          <SkipForward className="w-4 h-4 text-accent-text shrink-0" />
                          <div>
                            <span className="text-xs font-bold text-text-primary block">
                              Izinkan Melompati Soal
                            </span>
                            <span className="text-[11px] text-text-secondary">
                              Siswa bebas berpindah nomor soal
                            </span>
                          </div>
                        </div>
                        <input
                          type="checkbox"
                          checked={allowSkipQuestion}
                          onChange={(e) =>
                            setAllowSkipQuestion(e.target.checked)
                          }
                          className="w-4 h-4 accent-violet-600 cursor-pointer"
                        />
                      </label>

                      <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-inset border border-slate-300 dark:border-border-subtle cursor-pointer hover:border-violet/50 transition-colors">
                        <div className="flex items-center gap-2.5">
                          <Flag className="w-4 h-4 text-reward-text shrink-0" />
                          <div>
                            <span className="text-xs font-bold text-text-primary block">
                              Centang Soal Ragu-ragu
                            </span>
                            <span className="text-[11px] text-text-secondary">
                              Tandai soal untuk ditinjau ulang
                            </span>
                          </div>
                        </div>
                        <input
                          type="checkbox"
                          checked={allowDoubtfulMark}
                          onChange={(e) =>
                            setAllowDoubtfulMark(e.target.checked)
                          }
                          className="w-4 h-4 accent-violet-600 cursor-pointer"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="p-2.5 rounded-xl bg-danger-soft border border-danger/30 flex items-center gap-2">
                        <Zap className="w-4 h-4 text-danger-text shrink-0" />
                        <div>
                          <span className="text-[11px] font-bold text-danger-text block">
                            Tanpa Power-Up
                          </span>
                          <span className="text-[10px] text-text-secondary">
                            Dikunci nonaktif
                          </span>
                        </div>
                      </div>

                      <div className="p-2.5 rounded-xl bg-success-soft border border-success/30 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-success-text shrink-0" />
                        <div>
                          <span className="text-[11px] font-bold text-success-text block">
                            Nilai 0 – 100
                          </span>
                          <span className="text-[10px] text-text-secondary">
                            Tanpa sistem Point
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-200 dark:border-border-subtle space-y-2">
                      <span className="text-xs font-bold text-violet-text flex items-center gap-1.5">
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span>Hak Akses Melihat Nilai Ulangan</span>
                      </span>

                      <div className="grid grid-cols-1 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setAllowStudentViewGradeAfterFinish(false)
                          }
                          className={`p-3 rounded-xl border-[1.5px] text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                            !allowStudentViewGradeAfterFinish
                              ? 'bg-violet-50/90 dark:bg-violet-500/15 border-violet-500 text-text-primary'
                              : 'bg-inset border-slate-300 dark:border-border-subtle text-text-secondary hover:text-text-primary'
                          }`}
                        >
                          <EyeOff className="w-4 h-4 text-violet-text shrink-0" />
                          <div>
                            <span className="text-xs font-bold block">
                              Hanya Pengajar yang Melihat Nilai
                            </span>
                            <span className="text-[11px] text-text-secondary">
                              Dirahasiakan dari siswa setelah selesai
                            </span>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setAllowStudentViewGradeAfterFinish(true)
                          }
                          className={`p-3 rounded-xl border-[1.5px] text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                            allowStudentViewGradeAfterFinish
                              ? 'bg-emerald-50/90 dark:bg-emerald-500/15 border-emerald-500 text-text-primary'
                              : 'bg-inset border-slate-300 dark:border-border-subtle text-text-secondary hover:text-text-primary'
                          }`}
                        >
                          <Eye className="w-4 h-4 text-success-text shrink-0" />
                          <div>
                            <span className="text-xs font-bold block">
                              Izinkan Siswa Melihat Nilai
                            </span>
                            <span className="text-[11px] text-text-secondary">
                              Langsung tampil begitu ujian dikumpulkan
                            </span>
                          </div>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </aside>
          </div>
        </main>
      </div>

      {/* Modal Pilih Jenis Quiz dari Navbar */}
      <CreateQuizModal
        isOpen={isQuizModalOpen}
        onClose={() => setIsQuizModalOpen(false)}
        user={user}
      />

      {/* Modal Sukses Publikasi + Token 6 Digit & Tombol Salin Token */}
      <AnimatedModal
        isOpen={Boolean(publishedQuiz)}
        onClose={() => {
          setPublishedQuiz(null);
          router.push('/Dashboard');
        }}
        size="md"
        accent={publishedQuiz?.visibility === 'PRIVATE' ? 'amber' : 'emerald'}
        ariaLabelledBy="published-quiz-modal-title"
      >
        {publishedQuiz && (
          <div className="p-6 sm:p-7 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${
                    publishedQuiz.visibility === 'PRIVATE'
                      ? 'bg-amber-50 dark:bg-reward-soft border-amber-300 dark:border-reward/35'
                      : 'bg-emerald-50 dark:bg-success-soft border-emerald-300 dark:border-success/35'
                  }`}
                >
                  <AppIcon
                    name={
                      publishedQuiz.visibility === 'PRIVATE'
                        ? 'fluent-color:trophy-24'
                        : 'fluent-color:checkmark-circle-24'
                    }
                    size={26}
                  />
                </div>
                <div>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider mb-0.5 ${
                      publishedQuiz.visibility === 'PRIVATE'
                        ? 'bg-reward-soft text-reward-text border border-reward/30'
                        : 'bg-success-soft text-success-text border border-success/30'
                    }`}
                  >
                    {publishedQuiz.visibility === 'PRIVATE' ? (
                      <>
                        <Lock className="w-2.5 h-2.5" />
                        Private · Khusus Token
                      </>
                    ) : (
                      <>
                        <Globe className="w-2.5 h-2.5" />
                        Public · Diterbitkan
                      </>
                    )}
                  </span>
                  <h2
                    id="published-quiz-modal-title"
                    className="font-heading text-lg font-bold text-text-primary"
                  >
                    Quiz Berhasil Diterbitkan!
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setPublishedQuiz(null);
                  router.push('/Dashboard');
                }}
                aria-label="Tutup dan ke Dashboard"
                className="p-2 rounded-xl bg-inset hover:bg-elevated border border-slate-300 dark:border-border-subtle text-text-secondary hover:text-text-primary cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1 text-xs text-text-secondary">
              <p className="text-sm font-bold text-text-primary">
                {publishedQuiz.title}
              </p>
              <p className="tabular-nums">
                Mode <strong>{publishedQuiz.mode}</strong> ·{' '}
                <strong>{publishedQuiz.questionCount}</strong> Soal
              </p>
            </div>

            {/* Kotak Token 6 Digit + Salin Token */}
            <div className="rounded-2xl bg-inset border-2 border-slate-300 dark:border-border-subtle p-4 space-y-3 text-center">
              <p className="text-[11px] font-bold uppercase tracking-wider text-text-secondary">
                {publishedQuiz.visibility === 'PRIVATE'
                  ? 'Token Akses 6 Digit (Bagikan ke Peserta)'
                  : 'Kode Game 6 Digit'}
              </p>

              <div className="font-mono text-3xl font-extrabold tracking-[0.28em] text-accent-text tabular-nums select-all">
                {publishedQuiz.gameCode}
              </div>

              {publishedQuiz.visibility === 'PRIVATE' && (
                <p className="text-[11px] text-reward-text font-semibold leading-relaxed">
                  Kuis ini bersifat <strong>Private</strong> dan disembunyikan
                  dari katalog Dashboard. Peserta hanya dapat masuk menggunakan
                  token 6 digit di atas.
                </p>
              )}

              <button
                type="button"
                onClick={() => void handleCopyToken(publishedQuiz.gameCode)}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold border-b-4 active:border-b-0 active:translate-y-[2px] inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  tokenCopied
                    ? 'bg-success hover:bg-success-hover border-success-lip text-[#0F131F]'
                    : 'bg-reward hover:bg-reward-hover border-reward-lip text-[#0F131F]'
                }`}
              >
                {tokenCopied ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Token Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Salin Token</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-200 dark:border-border-subtle">
              <button
                type="button"
                onClick={() => {
                  const code = publishedQuiz.gameCode;
                  setPublishedQuiz(null);
                  router.push(`/Play/${code}`);
                }}
                className="px-4 py-2.5 rounded-xl bg-elevated hover:bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle text-xs font-bold text-text-primary transition-colors cursor-pointer"
              >
                Mainkan Sekarang
              </button>
              <button
                type="button"
                onClick={() => {
                  setPublishedQuiz(null);
                  router.push('/Dashboard');
                }}
                className="px-5 py-2.5 rounded-xl bg-accent hover:bg-accent-hover border-b-4 border-accent-lip active:border-b-0 active:translate-y-[2px] text-white text-xs font-bold transition-all cursor-pointer"
              >
                Ke Dashboard
              </button>
            </div>
          </div>
        )}
      </AnimatedModal>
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
