'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ChevronLeft,
  ChevronRight,
  FileQuestion,
  Loader2,
  X,
} from 'lucide-react';
import Background from './components/Background';
import FloatingBackgroundIcons from '@/app/components/FloatingBackgroundIcons';
import HeroIllustration, {
  type HeroIllustrationVariant,
} from '@/app/components/HeroIllustrations';
import AppIcon from '@/app/components/AppIcon';
import DashboardNavbar from './components/DashboardNavbar';
import GameCodeInput from './components/GameCodeInput';
import QuickJoinClassCard from './components/QuickJoinClassCard';
import UserProfileCard, { UserData } from './components/UserProfileCard';
import CreateQuizModal from './components/CreateQuizModal';
import DailyChallengeSection from './components/DailyChallengeSection';
import QuizCard from './components/QuizCard';
import DeveloperBadge from '@/app/components/DeveloperBadge';
import { CreatedQuizRecord } from '@/app/Createquiz/types';
import { apiClient, ApiRequestError } from '@/app/lib/api-client';
import {
  formatSchoolLevel,
  getSchoolLevelSearchKeywords,
} from '@/app/lib/school-level';

type DashboardSearchFilter = 'all' | 'teacher' | 'recommended';
type ExploreTab = 'recommended' | 'teacher' | 'public' | 'all';

const PROMO_SLIDE_COUNT = 4;

const isHiddenFromDashboardCatalog = (
  quiz: CreatedQuizRecord & {
    type?: string;
    isExam?: boolean;
    isPrivate?: boolean;
  },
): boolean => {
  if (quiz.isExam === true || quiz.isPrivate === true) return true;
  const mode = String(quiz.mode ?? '').trim().toLowerCase();
  const type = String(quiz.type ?? '').trim().toLowerCase();
  const visibility = String(quiz.visibility ?? 'PUBLIC')
    .trim()
    .toUpperCase();
  return mode === 'ulangan' || type === 'ulangan' || visibility === 'PRIVATE';
};

export default function DashboardPage() {
  const [user, setUser] = useState<UserData | null>(null);
  const [allQuizzes, setAllQuizzes] = useState<CreatedQuizRecord[]>([]);
  const [recommendedQuizzes, setRecommendedQuizzes] = useState<
    CreatedQuizRecord[]
  >([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchFilter, setSearchFilter] = useState<DashboardSearchFilter>('all');
  const [exploreTab, setExploreTab] = useState<ExploreTab>('recommended');
  const [heroIdx, setHeroIdx] = useState<number>(0);
  const [dragOffsetX, setDragOffsetX] = useState<number>(0);
  const dragStartXRef = useRef<number | null>(null);
  const [carouselOffset, setCarouselOffset] = useState<number>(0);
  const [showAllGrid, setShowAllGrid] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [liveCoins, setLiveCoins] = useState<number | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const router = useRouter();

  useEffect(() => {
    let active = true;

    const fetchDashboardData = async () => {
      try {
        const userData: UserData | null = await apiClient.getCurrentUser();
        if (!userData) {
          router.push('/Login');
          return;
        }

        if (!active) return;
        setUser(userData);

        if (typeof window !== 'undefined') {
          const initialSearch = new URLSearchParams(window.location.search).get(
            'search',
          );
          if (initialSearch) {
            setSearchQuery(initialSearch);
          }
        }

        const quizzesData = await apiClient.getQuizzes();
        if (active) {
          const loadedQuizzes: CreatedQuizRecord[] = (
            Array.isArray(quizzesData)
              ? quizzesData
              : Array.isArray(quizzesData?.quizzes)
                ? quizzesData.quizzes
                : []
          )
            .filter((q: CreatedQuizRecord) => !isHiddenFromDashboardCatalog(q))
            .sort(
              (a: CreatedQuizRecord, b: CreatedQuizRecord) =>
                new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
            );

          setAllQuizzes(loadedQuizzes);

          const userLevel = String(userData.schoolLevel || '').toUpperCase();
          const filtered = loadedQuizzes
            .filter(
              (q) =>
                !isHiddenFromDashboardCatalog(q) &&
                String(q.mode || '').trim().toLowerCase() === 'latihan' &&
                String(q.schoolLevel || '').toUpperCase() === userLevel,
            )
            .slice(0, 12);

          setRecommendedQuizzes(filtered);
        }
      } catch (error) {
        if (
          error instanceof ApiRequestError &&
          (error.status === 401 ||
            error.status === 403 ||
            error.code === 'NETWORK_ERROR')
        ) {
          console.warn('Dashboard dialihkan ke Login:', error.message);
        } else {
          console.warn('Gagal memuat data dashboard:', error);
        }
        if (active) {
          router.push('/Login');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void fetchDashboardData();
    return () => {
      active = false;
    };
  }, [router]);

  // Auto-slide iklan QuizRush otomatis setiap 5 detik
  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % PROMO_SLIDE_COUNT);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroIdx]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    return allQuizzes.filter((quiz) => {
      if (searchFilter === 'teacher' && quiz.authorRole !== 'Teacher') {
        return false;
      }
      if (searchFilter === 'recommended' && quiz.mode !== 'Latihan') {
        return false;
      }

      const haystack = [
        quiz.title,
        quiz.subject,
        quiz.gameCode,
        quiz.authorName,
        quiz.authorUsername,
        getSchoolLevelSearchKeywords(quiz.schoolLevel),
        quiz.mode,
        quiz.authorRole === 'Teacher' ? 'guru teacher' : 'siswa student',
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [allQuizzes, searchQuery, searchFilter]);

  const publicQuizzes = useMemo(() => {
    return allQuizzes
      .filter(
        (q) =>
          q.mode === 'Latihan' &&
          String(q.schoolLevel || '').toUpperCase() === 'PUBLIC',
      )
      .slice(0, 12);
  }, [allQuizzes]);

  const teacherQuizzes = useMemo(() => {
    return allQuizzes.filter((q) => q.authorRole === 'Teacher').slice(0, 12);
  }, [allQuizzes]);

  if (loading || !user) {
    return (
      <div className="relative min-h-screen w-full bg-canvas text-text-primary flex flex-col items-center justify-center">
        <Background />
        <div className="relative z-10 flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-accent animate-spin" />
          <p className="text-sm text-text-secondary font-medium">
            Memuat data akun...
          </p>
        </div>
      </div>
    );
  }

  const isTeacher = user.role === 'Teacher';
  const hasActiveSearch = searchQuery.trim().length > 0;
  const userLevelLabel = formatSchoolLevel(user.schoolLevel);
  const isUserPublicLevel =
    String(user.schoolLevel || '').toUpperCase() === 'PUBLIC';

  const promoSlides = [
    {
      id: 'promo-arena',
      variant: 'arena' as HeroIllustrationVariant,
      topBarClass: 'bg-violet',
      rightGlowClass:
        'bg-[radial-gradient(circle_at_78%_50%,rgba(139,92,246,0.28),transparent_68%)] dark:bg-[radial-gradient(circle_at_78%_50%,rgba(139,92,246,0.22),transparent_68%)]',
      badgeClass: 'bg-violet-soft border-violet/35 text-violet-text',
      badgeLabel: 'QUIZRUSH ARENA',
      subLabel: '13 Mini-Game & Spinning Wheel',
      title: 'Mainkan Kuis Interaktif dengan 13 Mini-Game & Power-Up!',
      description:
        'Mode Latihan dilengkapi Spinning Wheel berhadiah, 13 Mini-Game acak anti-bosan, dan koin hadiah otomatis hingga 1.000+ Koin per sesi.',
      ctaLabel: 'Buat Quiz Baru',
      ctaClass:
        'bg-accent hover:bg-accent-hover border-b-4 border-accent-lip text-white',
      secondaryLabel: 'Lihat Pencapaian',
      onPrimary: () => setIsCreateModalOpen(true),
      onSecondary: () => router.push('/Achievement'),
    },
    {
      id: 'promo-daily',
      variant: 'daily' as HeroIllustrationVariant,
      topBarClass: 'bg-coral',
      rightGlowClass:
        'bg-[radial-gradient(circle_at_78%_50%,rgba(249,115,22,0.28),transparent_68%)] dark:bg-[radial-gradient(circle_at_78%_50%,rgba(249,115,22,0.22),transparent_68%)]',
      badgeClass: 'bg-coral-soft border-coral/35 text-coral-text',
      badgeLabel: 'TANTANGAN HARIAN',
      subLabel: '10 Soal Acak Tiap Hari',
      title: 'Selesaikan Tantangan Harian & Raih Hingga +100 Koin!',
      description: `Setiap hari tersedia 10 soal acak baru khusus jenjang ${userLevelLabel} yang berbeda dari hari kemarin, lengkap dengan pembahasan fakta seru.`,
      ctaLabel: 'Main Tantangan',
      ctaClass:
        'bg-coral hover:bg-coral-hover border-b-4 border-coral-lip text-white',
      secondaryLabel: 'Reset 00:00 WIB',
      onPrimary: () => {
        document
          .getElementById('daily-challenge-section')
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      },
      onSecondary: () => {
        document
          .getElementById('daily-challenge-section')
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      },
    },
    {
      id: 'promo-shop',
      variant: 'shop' as HeroIllustrationVariant,
      topBarClass: 'bg-reward',
      rightGlowClass:
        'bg-[radial-gradient(circle_at_78%_50%,rgba(245,158,11,0.30),transparent_68%)] dark:bg-[radial-gradient(circle_at_78%_50%,rgba(245,158,11,0.22),transparent_68%)]',
      badgeClass: 'bg-reward-soft border-reward/35 text-reward-text',
      badgeLabel: 'QUIZRUSH SHOP',
      subLabel: '24 Power-Up & Item Langka',
      title: 'Klaim Bonus Harian & Koleksi Power-Up Langka di Shop!',
      description:
        'Tukarkan koinmu untuk 50:50, Koin Ganda 2x, Perisai Poin, hingga Putar Roda Instan yang langsung tersimpan ke Tas Power-Up di Arena.',
      ctaLabel: 'Kunjungi Shop',
      ctaClass:
        'bg-reward hover:bg-reward-hover border-b-4 border-reward-lip text-[#0F131F]',
      secondaryLabel: 'Klaim +500 Koin',
      onPrimary: () => router.push('/Shop'),
      onSecondary: () => router.push('/Shop'),
    },
    {
      id: 'promo-class',
      variant: 'classroom' as HeroIllustrationVariant,
      topBarClass: 'bg-success',
      rightGlowClass:
        'bg-[radial-gradient(circle_at_78%_50%,rgba(16,185,129,0.28),transparent_68%)] dark:bg-[radial-gradient(circle_at_78%_50%,rgba(16,185,129,0.22),transparent_68%)]',
      badgeClass: 'bg-success-soft border-success/35 text-success-text',
      badgeLabel: 'RUANG KELAS',
      subLabel: 'Materi, Tugas & Ulangan CBT',
      title: 'Kelola Materi, Tugas & Ulangan Kelas dengan Penilaian Instan!',
      description:
        'Gabung kelas lewat kode 6 karakter, unduh materi, kumpulkan hingga 10 lampiran tugas, serta pantau grafik perkembanganmu di Progress.',
      ctaLabel: 'Buka Ruang Kelas',
      ctaClass:
        'bg-success hover:bg-success-hover border-b-4 border-success-lip text-[#0F131F]',
      secondaryLabel: 'Pantau Progress',
      onPrimary: () => router.push('/Class'),
      onSecondary: () => router.push('/Progress'),
    },
  ];
  const safeHeroIdx = heroIdx % promoSlides.length;

  const handleHeroPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragStartXRef.current = e.clientX;
    setDragOffsetX(0);
  };

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartXRef.current === null) return;
    setDragOffsetX(e.clientX - dragStartXRef.current);
  };

  const handleHeroPointerEnd = () => {
    if (dragStartXRef.current === null) return;
    if (dragOffsetX < -45) {
      setHeroIdx((prev) => (prev + 1) % PROMO_SLIDE_COUNT);
    } else if (dragOffsetX > 45) {
      setHeroIdx(
        (prev) => (prev - 1 + PROMO_SLIDE_COUNT) % PROMO_SLIDE_COUNT,
      );
    }
    dragStartXRef.current = null;
    setDragOffsetX(0);
  };

  const tabQuizzes =
    exploreTab === 'recommended'
      ? recommendedQuizzes
      : exploreTab === 'teacher'
        ? teacherQuizzes
        : exploreTab === 'public'
          ? publicQuizzes
          : allQuizzes;

  const visibleGridQuizzes = showAllGrid
    ? tabQuizzes
    : tabQuizzes.slice(carouselOffset, carouselOffset + 3);

  return (
    <div className="relative min-h-screen w-full bg-canvas text-text-primary overflow-x-hidden">
      <Background />
      <FloatingBackgroundIcons />

      <div className="relative z-10 flex flex-col min-h-screen">
        <DashboardNavbar
          role={user.role}
          onOpenCreateQuiz={() => setIsCreateModalOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          quizzes={allQuizzes}
        />

        {/* Safe padding kiri (lg:pl-28) & bawah (pb-36) agar widget maskot Rushi di pojok kiri bawah tidak menutupi kartu kuis / header Tantangan Harian */}
        <main className="flex-1 w-full max-w-[1380px] mx-auto px-4 md:px-6 lg:pl-28 2xl:px-8 pt-6 pb-36 space-y-6">
          {/* TOP BAR: GREETING + INPUT KODE GAME */}
          <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="min-w-0">
              <h1 className="font-heading text-2xl sm:text-[28px] font-bold text-text-primary tracking-tight flex flex-wrap items-center gap-2">
                <span>
                  Selamat datang,{' '}
                  <span className="text-accent-text">{user.name}</span>
                </span>
                {user.role === 'Admin' && <DeveloperBadge />}
              </h1>
              <p className="text-xs sm:text-sm text-text-secondary mt-1 font-medium tabular-nums">
                {user.role} · Jenjang {userLevelLabel} ·{' '}
                <span className="text-success-text font-semibold">
                  {allQuizzes.length} kuis siap dimainkan
                </span>
              </p>
            </div>

            <div className="w-full lg:w-[440px] xl:w-[480px] shrink-0">
              <GameCodeInput />
            </div>
          </header>

          {/* MAIN 2-COLUMN LAYOUT */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT 8 COLS */}
            <div className="lg:col-span-8 space-y-6 min-w-0">
              {/* HERO CAROUSEL — BOLD-OUTLINE VECTOR + ADAPTIF DARK & LIGHT */}
              {!hasActiveSearch && (
                <div
                  onPointerDown={handleHeroPointerDown}
                  onPointerMove={handleHeroPointerMove}
                  onPointerUp={handleHeroPointerEnd}
                  onPointerCancel={handleHeroPointerEnd}
                  onPointerLeave={handleHeroPointerEnd}
                  className="relative overflow-hidden rounded-2xl bg-white dark:bg-[#151C2E] border-[1.5px] border-slate-300 dark:border-slate-700/80 border-b-4 border-b-slate-300/90 dark:border-b-slate-950 shadow-sm dark:shadow-none touch-pan-y select-none cursor-grab active:cursor-grabbing transition-colors duration-200"
                >
                  {/* Kontrol Slide Minimalis & Adaptif Dark/Light di Pojok Kanan Atas */}
                  <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5 rounded-full px-2.5 py-1.5 backdrop-blur-md bg-white/85 dark:bg-slate-900/65 border border-slate-200/80 dark:border-white/15 text-slate-700 dark:text-white shadow-xs transition-colors duration-200">
                    <button
                      type="button"
                      onClick={() =>
                        setHeroIdx(
                          (prev) =>
                            (prev - 1 + promoSlides.length) %
                            promoSlides.length,
                        )
                      }
                      aria-label="Slide iklan sebelumnya"
                      className="w-6 h-6 rounded-full hover:bg-slate-200/70 dark:hover:bg-white/15 flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>

                    <div className="flex items-center gap-1.5 px-0.5">
                      {promoSlides.map((slide, idx) => (
                        <button
                          key={slide.id}
                          type="button"
                          onClick={() => setHeroIdx(idx)}
                          aria-label={`Lihat slide promo ${idx + 1}`}
                          className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                            idx === safeHeroIdx
                              ? 'w-5 bg-accent'
                              : 'w-1.5 bg-slate-400/55 dark:bg-white/35 hover:bg-slate-500 dark:hover:bg-white/60'
                          }`}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setHeroIdx((prev) => (prev + 1) % promoSlides.length)
                      }
                      aria-label="Slide iklan berikutnya"
                      className="w-6 h-6 rounded-full hover:bg-slate-200/70 dark:hover:bg-white/15 flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Horizontal Sliding Track */}
                  <div
                    className={`flex ${
                      dragOffsetX !== 0
                        ? 'transition-none'
                        : 'transition-transform duration-500 ease-out'
                    }`}
                    style={{
                      transform: `translateX(calc(-${safeHeroIdx * 100}% + ${dragOffsetX}px))`,
                    }}
                  >
                    {promoSlides.map((slide) => (
                      <div
                        key={slide.id}
                        className="relative w-full shrink-0 flex flex-col overflow-hidden"
                      >
                        {/* Top Accent Strip */}
                        <div
                          className={`relative z-20 h-1.5 w-full ${slide.topBarClass}`}
                        />

                        {/* Sapuan Radial Tint Lembut Sisi Kanan Sesuai Tema Slide & Mode */}
                        <div
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-0 z-0 ${slide.rightGlowClass}`}
                        />

                        {/* Ilustrasi Vektor Bold-Outline Mengambang di Sisi Kanan (Tanpa Kotak Pembungkus) */}
                        <div className="hidden md:flex absolute inset-y-0 right-2 lg:right-4 w-[40%] lg:w-[42%] items-center justify-center pointer-events-none z-0 pt-6">
                          <HeroIllustration
                            variant={slide.variant}
                            className="w-full h-52 lg:h-56"
                          />
                        </div>

                        {/* Blok Teks & CTA Sisi Kiri (Aman dari Tumpang Tindih SVG) */}
                        <div className="relative z-10 p-6 sm:p-7 md:py-8 md:max-w-[60%] lg:max-w-[58%] space-y-3">
                          <div className="flex flex-wrap items-center gap-2 pr-28 md:pr-0">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold tracking-wider uppercase ${slide.badgeClass}`}
                            >
                              {slide.variant === 'arena' && (
                                <AppIcon name="solar:stars-bold-duotone" size={15} />
                              )}
                              {slide.variant === 'daily' && (
                                <AppIcon name="fluent-color:flag-24" size={15} />
                              )}
                              {slide.variant === 'shop' && (
                                <AppIcon name="solar:bag-4-bold-duotone" size={15} />
                              )}
                              {slide.variant === 'classroom' && (
                                <AppIcon
                                  name="solar:square-academic-cap-bold-duotone"
                                  size={15}
                                />
                              )}
                              {slide.badgeLabel}
                            </span>
                            <span className="text-xs font-semibold text-text-secondary">
                              {slide.subLabel}
                            </span>
                          </div>

                          <h2 className="font-heading text-xl sm:text-2xl font-bold text-text-primary tracking-tight leading-snug">
                            {slide.title}
                          </h2>

                          <p className="text-sm text-text-secondary leading-relaxed">
                            {slide.description}
                          </p>

                          <div className="pt-1 flex flex-wrap items-center gap-2.5">
                            <button
                              type="button"
                              onClick={slide.onPrimary}
                              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold active:border-b-0 active:translate-y-[2px] transition-all duration-200 ease-out cursor-pointer ${slide.ctaClass}`}
                            >
                              {slide.variant === 'arena' && (
                                <AppIcon name="solar:add-circle-bold-duotone" size={18} />
                              )}
                              {slide.variant === 'daily' && (
                                <AppIcon name="fluent-color:flag-24" size={18} />
                              )}
                              {slide.variant === 'shop' && (
                                <AppIcon name="solar:bag-4-bold-duotone" size={18} />
                              )}
                              {slide.variant === 'classroom' && (
                                <AppIcon
                                  name="solar:square-academic-cap-bold-duotone"
                                  size={18}
                                />
                              )}
                              <span>{slide.ctaLabel}</span>
                            </button>

                            <button
                              type="button"
                              onClick={slide.onSecondary}
                              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-elevated hover:bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle border-b-4 border-b-slate-300/90 dark:border-b-border-tactile active:translate-y-[2px] text-xs font-bold text-text-primary cursor-pointer transition-all duration-200 ease-out"
                            >
                              {slide.variant === 'arena' && (
                                <AppIcon name="fluent-color:trophy-24" size={16} />
                              )}
                              {slide.variant === 'daily' && (
                                <AppIcon name="fluent-color:coin-multiple-24" size={16} />
                              )}
                              {slide.variant === 'shop' && (
                                <AppIcon name="fluent-color:coin-multiple-24" size={16} />
                              )}
                              {slide.variant === 'classroom' && (
                                <AppIcon
                                  name="solar:graph-up-bold-duotone"
                                  size={16}
                                  className="text-emerald-500"
                                />
                              )}
                              <span>{slide.secondaryLabel}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {hasActiveSearch ? (
                /* HASIL PENCARIAN QUIZ */
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-heading text-lg font-bold text-text-primary flex items-center gap-2">
                      <AppIcon
                        name="solar:magnifer-bold-duotone"
                        size={19}
                        className="text-accent-text"
                      />
                      <span>
                        Hasil Pencarian &ldquo;{searchQuery.trim()}&rdquo;
                      </span>
                      <span className="text-xs font-mono font-bold text-text-secondary tabular-nums">
                        ({searchResults.length})
                      </span>
                    </h2>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSearchFilter('all')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 ease-out active:translate-y-[2px] active:border-b-0 cursor-pointer ${
                          searchFilter === 'all'
                            ? 'bg-accent text-white border-b-[3px] border-accent-lip shadow-xs'
                            : 'bg-surface border-[1.5px] border-slate-300 dark:border-border-subtle border-b-[3px] border-b-slate-300/90 dark:border-b-border-tactile text-text-secondary hover:text-text-primary'
                        }`}
                      >
                        Semua
                      </button>
                      <button
                        type="button"
                        onClick={() => setSearchFilter('teacher')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 ease-out active:translate-y-[2px] active:border-b-0 cursor-pointer ${
                          searchFilter === 'teacher'
                            ? 'bg-violet text-white border-b-[3px] border-violet-lip shadow-xs'
                            : 'bg-surface border-[1.5px] border-slate-300 dark:border-border-subtle border-b-[3px] border-b-slate-300/90 dark:border-b-border-tactile text-text-secondary hover:text-violet-text'
                        }`}
                      >
                        Quiz Guru
                      </button>
                      <button
                        type="button"
                        onClick={() => setSearchFilter('recommended')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 ease-out active:translate-y-[2px] active:border-b-0 cursor-pointer ${
                          searchFilter === 'recommended'
                            ? 'bg-success text-[#0F131F] border-b-[3px] border-success-lip shadow-xs'
                            : 'bg-surface border-[1.5px] border-slate-300 dark:border-border-subtle border-b-[3px] border-b-slate-300/90 dark:border-b-border-tactile text-text-secondary hover:text-success-text'
                        }`}
                      >
                        Rekomendasi
                      </button>
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-danger-soft border-[1.5px] border-danger/40 border-b-[3px] border-b-danger/60 active:translate-y-[2px] active:border-b-0 text-danger-text text-xs font-bold cursor-pointer hover:bg-danger/20 transition-all duration-200 ease-out"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reset</span>
                      </button>
                    </div>
                  </div>

                  {searchResults.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                      {searchResults.map((quiz) => (
                        <QuizCard
                          key={quiz.id}
                          title={quiz.title}
                          subject={quiz.subject}
                          questionCount={quiz.questions?.length || 0}
                          schoolLevel={quiz.schoolLevel}
                          mode={quiz.mode}
                          authorName={quiz.authorName}
                          authorRole={quiz.authorRole}
                          gameCode={quiz.gameCode}
                          banner={quiz.banner}
                          onClick={() => router.push(`/Play/${quiz.gameCode}`)}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="w-full bg-surface border-2 border-border-subtle border-b-4 border-b-border-tactile rounded-2xl p-8 text-center">
                      <p className="text-sm text-text-secondary font-medium">
                        Tidak ditemukan quiz yang cocok dengan &ldquo;
                        {searchQuery.trim()}&rdquo;.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                /* EKSPLORASI KUIS PILIHAN */
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-heading text-lg font-bold text-text-primary mr-1 inline-flex items-center gap-2">
                        <AppIcon
                          name="solar:filter-bold-duotone"
                          size={19}
                          className="text-accent-text"
                        />
                        <span>Kuis Pilihan</span>
                      </h2>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setExploreTab('recommended');
                            setCarouselOffset(0);
                            setShowAllGrid(false);
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 ease-out active:translate-y-[2px] active:border-b-0 cursor-pointer tabular-nums ${
                            exploreTab === 'recommended'
                              ? 'bg-accent text-white border-b-[3px] border-accent-lip shadow-xs'
                              : 'bg-surface text-text-secondary border-[1.5px] border-slate-300 dark:border-border-subtle border-b-[3px] border-b-slate-300/90 dark:border-b-border-tactile hover:text-accent-text'
                          }`}
                        >
                          Rekomendasi ({recommendedQuizzes.length})
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setExploreTab('teacher');
                            setCarouselOffset(0);
                            setShowAllGrid(false);
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 ease-out active:translate-y-[2px] active:border-b-0 cursor-pointer tabular-nums ${
                            exploreTab === 'teacher'
                              ? 'bg-violet text-white border-b-[3px] border-violet-lip shadow-xs'
                              : 'bg-surface text-text-secondary border-[1.5px] border-slate-300 dark:border-border-subtle border-b-[3px] border-b-slate-300/90 dark:border-b-border-tactile hover:text-violet-text'
                          }`}
                        >
                          Quiz Guru ({teacherQuizzes.length})
                        </button>

                        {!isUserPublicLevel && (
                          <button
                            type="button"
                            onClick={() => {
                              setExploreTab('public');
                              setCarouselOffset(0);
                              setShowAllGrid(false);
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 ease-out active:translate-y-[2px] active:border-b-0 cursor-pointer tabular-nums ${
                              exploreTab === 'public'
                                ? 'bg-success text-[#0F131F] border-b-[3px] border-success-lip shadow-xs'
                                : 'bg-surface text-text-secondary border-[1.5px] border-slate-300 dark:border-border-subtle border-b-[3px] border-b-slate-300/90 dark:border-b-border-tactile hover:text-success-text'
                            }`}
                          >
                            Public ({publicQuizzes.length})
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setExploreTab('all');
                            setCarouselOffset(0);
                            setShowAllGrid(false);
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 ease-out active:translate-y-[2px] active:border-b-0 cursor-pointer tabular-nums ${
                            exploreTab === 'all'
                              ? 'bg-slate-800 text-white dark:bg-elevated dark:text-text-primary border-b-[3px] border-slate-950 dark:border-b-border-tactile shadow-xs'
                              : 'bg-surface text-text-secondary border-[1.5px] border-slate-300 dark:border-border-subtle border-b-[3px] border-b-slate-300/90 dark:border-b-border-tactile hover:text-text-primary'
                          }`}
                        >
                          Semua ({allQuizzes.length})
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {!showAllGrid && tabQuizzes.length > 3 && (
                        <button
                          type="button"
                          onClick={() =>
                            setCarouselOffset((prev) =>
                              prev + 3 >= tabQuizzes.length ? 0 : prev + 3,
                            )
                          }
                          title="Geser kuis berikutnya"
                          aria-label="Geser kuis berikutnya"
                          className="w-8 h-8 rounded-xl bg-surface hover:bg-elevated border-2 border-border-subtle text-text-secondary hover:text-text-primary flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setShowAllGrid((prev) => !prev)}
                        className="text-xs font-bold text-accent-text hover:underline cursor-pointer transition-colors"
                      >
                        {showAllGrid ? 'Ringkas' : 'Lihat Semua'}
                      </button>
                    </div>
                  </div>

                  {visibleGridQuizzes.length === 0 ? (
                    <div className="rounded-2xl bg-surface border-2 border-border-subtle border-b-4 border-b-border-tactile p-8 text-center space-y-3">
                      <FileQuestion className="w-7 h-7 text-text-muted mx-auto" />
                      <p className="text-sm font-bold text-text-primary">
                        Belum ada quiz di kategori ini
                      </p>
                      <button
                        type="button"
                        onClick={() => setIsCreateModalOpen(true)}
                        className="px-4 py-2.5 rounded-xl bg-accent hover:bg-accent-hover border-b-4 border-accent-lip active:border-b-0 active:translate-y-[3px] text-white text-xs font-bold cursor-pointer transition-all"
                      >
                        {isTeacher
                          ? `Buat Quiz (${userLevelLabel})`
                          : 'Buat Quiz Latihan'}
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                      {visibleGridQuizzes.map((quiz) => (
                        <QuizCard
                          key={quiz.id}
                          title={quiz.title}
                          subject={quiz.subject}
                          questionCount={quiz.questions?.length || 0}
                          schoolLevel={quiz.schoolLevel}
                          mode={quiz.mode}
                          authorName={quiz.authorName}
                          authorRole={quiz.authorRole}
                          gameCode={quiz.gameCode}
                          banner={quiz.banner}
                          onClick={() => router.push(`/Play/${quiz.gameCode}`)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TANTANGAN HARIAN */}
              <div id="daily-challenge-section">
                <DailyChallengeSection
                  userSchoolLevel={user.schoolLevel}
                  onCoinsUpdated={(newCoins) => setLiveCoins(newCoins)}
                />
              </div>
            </div>

            {/* RIGHT 4 COLS: STATISTIK & PROFIL + KELAS SAYA */}
            <div className="lg:col-span-4 space-y-6">
              <UserProfileCard
                user={user}
                externalCoins={liveCoins}
                onCoinsChange={(newCoins) => setLiveCoins(newCoins)}
                totalQuizzes={allQuizzes.length}
                recommendedCount={recommendedQuizzes.length}
                teacherQuizCount={teacherQuizzes.length}
              />

              <QuickJoinClassCard user={user} />
            </div>
          </section>
        </main>
      </div>

      {/* Modal Pemilihan Jenis Quiz (Latihan vs Ulangan) */}
      <CreateQuizModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        user={user}
      />
    </div>
  );
}
