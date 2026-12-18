'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ChevronLeft,
  ChevronRight,
  Coins,
  FileQuestion,
  Flame,
  Gamepad2,
  GraduationCap,
  Loader2,
  Plus,
  Search,
  ShoppingBag,
  Target,
  Trophy,
  X,
} from 'lucide-react';
import Background from '../Login/components/Background';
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

const CARD_GRADIENTS = [
  'bg-linear-to-br from-cyan-600 via-blue-700 to-indigo-900',
  'bg-linear-to-br from-purple-600 via-fuchsia-700 to-indigo-900',
  'bg-linear-to-br from-emerald-600 via-teal-700 to-cyan-900',
  'bg-linear-to-br from-amber-500 via-orange-600 to-rose-900',
  'bg-linear-to-br from-sky-500 via-indigo-600 to-purple-900',
];

type DashboardSearchFilter = 'all' | 'teacher' | 'recommended';
type ExploreTab = 'recommended' | 'teacher' | 'public' | 'all';

type HeroPromoVariant = 'arena' | 'daily' | 'shop' | 'classroom';

function HeroPromoArtwork({ variant }: { variant: HeroPromoVariant }) {
  return (
    <div className="relative w-44 sm:w-52 h-40 sm:h-44 flex items-center justify-center shrink-0">
      <svg
        viewBox="0 0 210 180"
        className="w-full h-full drop-shadow-[0_0_24px_rgba(34,211,238,0.4)]"
        fill="none"
      >
        <circle
          cx="112"
          cy="94"
          r="68"
          fill="#1D2A5E"
          fillOpacity="0.6"
          stroke="#22D3EE"
          strokeOpacity="0.35"
          strokeDasharray="5 5"
        />
        <circle cx="164" cy="40" r="6" fill="#FBBF24" />
        <circle cx="48" cy="46" r="4" fill="#A855F7" />
        <circle cx="168" cy="144" r="5" fill="#22D3EE" />

        {variant === 'arena' && (
          <g transform="rotate(-10 108 96)">
            <rect
              x="48"
              y="60"
              width="120"
              height="72"
              rx="34"
              fill="#0F1738"
              stroke="#38BDF8"
              strokeWidth="3"
            />
            <rect x="64" y="84" width="24" height="8" rx="4" fill="#22D3EE" />
            <rect x="72" y="76" width="8" height="24" rx="4" fill="#22D3EE" />
            <circle cx="136" cy="78" r="6" fill="#FBBF24" />
            <circle cx="150" cy="92" r="6" fill="#F43F5E" />
            <circle cx="136" cy="106" r="6" fill="#10B981" />
            <circle cx="122" cy="92" r="6" fill="#A855F7" />
            <rect
              x="94"
              y="84"
              width="20"
              height="10"
              rx="5"
              fill="#1E293B"
              stroke="#64748B"
            />
          </g>
        )}

        {variant === 'daily' && (
          <g>
            <circle cx="112" cy="94" r="42" fill="#F59E0B" />
            <circle cx="112" cy="94" r="33" fill="#FDE047" />
            <circle
              cx="112"
              cy="94"
              r="24"
              fill="#D97706"
              fillOpacity="0.25"
            />
            <path
              d="M112 72 L117 85 L131 87 L120 96 L123 110 L112 103 L101 110 L104 96 L93 87 L107 85 Z"
              fill="#FFFBEB"
            />
          </g>
        )}

        {variant === 'shop' && (
          <g>
            <path
              d="M72 78 H152 L144 134 C143 139 138 143 133 143 H91 C86 143 81 139 80 134 Z"
              fill="#3B0764"
              stroke="#C084FC"
              strokeWidth="3"
            />
            <path
              d="M92 78 C92 60, 132 60, 132 78"
              stroke="#22D3EE"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <polygon
              points="112,92 126,108 112,126 98,108"
              fill="#22D3EE"
              stroke="#CFFAFE"
              strokeWidth="2"
            />
          </g>
        )}

        {variant === 'classroom' && (
          <g>
            <rect
              x="60"
              y="56"
              width="104"
              height="74"
              rx="14"
              fill="#0B2942"
              stroke="#34D399"
              strokeWidth="3"
            />
            <rect x="74" y="72" width="52" height="8" rx="4" fill="#34D399" />
            <rect x="74" y="88" width="74" height="6" rx="3" fill="#94A3B8" />
            <rect x="74" y="102" width="60" height="6" rx="3" fill="#94A3B8" />
            <circle cx="144" cy="112" r="14" fill="#10B981" />
            <path
              d="M138 112 L142 116 L150 107"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        )}

        <path
          d="M66 36 L69 44 L77 47 L69 50 L66 58 L63 50 L55 47 L63 44 Z"
          fill="#FBBF24"
        />
      </svg>
    </div>
  );
}

const PROMO_SLIDE_COUNT = 4;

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
          ).sort(
            (a: CreatedQuizRecord, b: CreatedQuizRecord) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          );

          setAllQuizzes(loadedQuizzes);

          const userLevel = String(userData.schoolLevel || '').toUpperCase();
          const filtered = loadedQuizzes
            .filter(
              (q) =>
                q.mode !== 'Ulangan' &&
                q.mode === 'Latihan' &&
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

  // Auto-slide iklan QuizRush otomatis setiap 3 detik
  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % PROMO_SLIDE_COUNT);
    }, 3000);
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
      <div className="relative min-h-screen w-full bg-[#0b1026] text-white flex flex-col items-center justify-center">
        <Background />
        <div className="relative z-10 flex flex-col items-center gap-3">
          <Loader2 className="w-10 h-10 text-cyan-400 animate-spin" />
          <p className="text-sm text-cyan-200 font-medium">Memuat data akun...</p>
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
      variant: 'arena' as HeroPromoVariant,
      badge: 'QUIZRUSH ARENA',
      tag: '13 MINI-GAME & WHEEL',
      title: 'Mainkan Kuis Interaktif Seru dengan 13 Mini-Game & Power-Up!',
      description:
        'Mode Latihan dilengkapi Spinning Wheel berhadiah, 13 Mini-Game acak anti-bosan, dan koin hadiah otomatis hingga 1.000+ Koin per sesi.',
      bgClass:
        'from-[#1d2c66]/95 via-[#181f47]/95 to-[#281954]/95 border-cyan-400/40 shadow-[0_0_32px_rgba(34,211,238,0.16)]',
      tagClass: 'bg-cyan-500/20 border-cyan-400/35 text-cyan-200',
      ctaLabel: 'Buat Quiz Baru',
      ctaClass:
        'bg-linear-to-r from-cyan-400 to-blue-500 text-[#071324] shadow-[0_0_20px_rgba(34,211,238,0.45)]',
      secondaryLabel: 'Lihat Pencapaian',
      onPrimary: () => setIsCreateModalOpen(true),
      onSecondary: () => router.push('/Achievement'),
    },
    {
      id: 'promo-daily',
      variant: 'daily' as HeroPromoVariant,
      badge: 'TANTANGAN HARIAN',
      tag: '10 SOAL ACAK TIAP HARI',
      title: 'Selesaikan Tantangan Harian & Raih Hingga +100 Koin Tiap Hari!',
      description: `Setiap hari tersedia 10 soal acak baru khusus jenjang ${userLevelLabel} yang berbeda dari hari kemarin, lengkap dengan fakta seru pembahasannya.`,
      bgClass:
        'from-[#2c1d59]/95 via-[#1b1f4a]/95 to-[#13294b]/95 border-amber-400/45 shadow-[0_0_32px_rgba(251,191,36,0.16)]',
      tagClass: 'bg-amber-500/20 border-amber-400/40 text-amber-200',
      ctaLabel: 'Main Tantangan',
      ctaClass:
        'bg-linear-to-r from-[#ffb800] to-amber-400 text-[#0b1026] shadow-[0_0_20px_rgba(251,191,36,0.4)]',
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
      variant: 'shop' as HeroPromoVariant,
      badge: 'QUIZRUSH SHOP',
      tag: '24 POWER-UP + ITEM LANGKA',
      title: 'Klaim Bonus Harian & Koleksi Power-Up Langka di Shop!',
      description:
        'Tukarkan koinmu untuk 50:50 Neon, Koin Ganda 2x, Perisai Poin, hingga Putar Roda Instan yang langsung tersimpan ke Tas Power-Up di Arena.',
      bgClass:
        'from-[#2b174f]/95 via-[#191c43]/95 to-[#122645]/95 border-purple-400/45 shadow-[0_0_32px_rgba(168,85,247,0.18)]',
      tagClass: 'bg-purple-500/20 border-purple-400/40 text-purple-200',
      ctaLabel: 'Kunjungi Shop',
      ctaClass:
        'bg-linear-to-r from-purple-400 to-fuchsia-500 text-white shadow-[0_0_20px_rgba(168,85,247,0.45)]',
      secondaryLabel: 'Klaim +500 Koin',
      onPrimary: () => router.push('/Shop'),
      onSecondary: () => router.push('/Shop'),
    },
    {
      id: 'promo-class',
      variant: 'classroom' as HeroPromoVariant,
      badge: 'RUANG KELAS & PROKTORING',
      tag: 'KELAS DIGITAL TERPADU',
      title: 'Kelola Materi, Tugas & Ulangan Kelas dengan Penilaian Instan!',
      description:
        'Gabung kelas lewat kode 6 karakter, unduh materi, kumpulkan hingga 10 lampiran tugas, serta pantau grafik perkembanganmu di My Progress.',
      bgClass:
        'from-[#0f2f4d]/95 via-[#142044]/95 to-[#1e1948]/95 border-emerald-400/45 shadow-[0_0_32px_rgba(16,185,129,0.16)]',
      tagClass: 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200',
      ctaLabel: 'Buka Ruang Kelas',
      ctaClass:
        'bg-linear-to-r from-emerald-400 to-teal-500 text-[#071324] shadow-[0_0_20px_rgba(16,185,129,0.4)]',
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
    <div className="relative min-h-screen w-full bg-[#0b1026] text-white overflow-x-hidden select-none">
      {/* Animasi Background */}
      <Background />

      <div className="relative z-10 flex flex-col min-h-screen">
        <DashboardNavbar
          role={user.role}
          onOpenCreateQuiz={() => setIsCreateModalOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          quizzes={allQuizzes}
        />

        <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 md:px-7 py-6 space-y-6">
          {/* TOP BAR: GREETING + INPUT KODE GAME + AKSI CEPAT */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight flex flex-wrap items-center gap-2">
                <span>
                  Welcome back,{' '}
                  <span className="font-black text-cyan-300 uppercase">
                    {user.name}
                  </span>
                </span>
                {user.role === 'Admin' && <DeveloperBadge />}
              </h1>
              <p className="text-xs text-gray-400 mt-0.5">
                {user.role} • Jenjang {userLevelLabel} •{' '}
                {allQuizzes.length} kuis siap dimainkan
              </p>
            </div>

            <div className="w-full lg:max-w-md">
              <GameCodeInput />
            </div>
          </div>

          {/* MAIN 2-COLUMN LAYOUT: LEFT 8 COLS (HERO + KUIS + TANTANGAN) | RIGHT 4 COLS (STATISTIK & PROFIL ATAS + PINTASAN KELAS BAWAH) */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* LEFT 8 COLS */}
            <div className="lg:col-span-8 space-y-6 min-w-0">
              {/* HERO CAROUSEL IKLAN QUIZRUSH OTOMATIS (SWIPE + TRANSISI HALUS) */}
              {!hasActiveSearch && (
                <div
                  onPointerDown={handleHeroPointerDown}
                  onPointerMove={handleHeroPointerMove}
                  onPointerUp={handleHeroPointerEnd}
                  onPointerCancel={handleHeroPointerEnd}
                  onPointerLeave={handleHeroPointerEnd}
                  className="relative overflow-hidden rounded-3xl border border-cyan-400/35 shadow-[0_0_32px_rgba(34,211,238,0.16)] touch-pan-y select-none cursor-grab active:cursor-grabbing"
                >
                  {/* Kontrol Slide (Panah + Indikator) di Kanan Atas */}
                  <div className="absolute top-4 right-5 flex items-center gap-2 z-20">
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
                      className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>

                    <div className="flex items-center gap-1.5">
                      {promoSlides.map((slide, idx) => (
                        <button
                          key={slide.id}
                          type="button"
                          onClick={() => setHeroIdx(idx)}
                          aria-label={`Lihat slide promo ${idx + 1}`}
                          className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                            idx === safeHeroIdx
                              ? 'w-6 bg-cyan-400'
                              : 'w-2 bg-white/25 hover:bg-white/50'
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
                      className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Horizontal Sliding Track */}
                  <div
                    className={`flex h-full ${
                      dragOffsetX !== 0
                        ? 'transition-none'
                        : 'transition-transform duration-700 ease-out'
                    }`}
                    style={{
                      transform: `translateX(calc(-${safeHeroIdx * 100}% + ${dragOffsetX}px))`,
                    }}
                  >
                    {promoSlides.map((slide) => (
                      <div
                        key={slide.id}
                        className={`w-full shrink-0 h-full bg-linear-to-r p-6 sm:p-7 flex flex-col sm:flex-row items-center justify-between gap-5 ${slide.bgClass}`}
                      >
                        <div className="space-y-3 flex-1 text-center sm:text-left pt-2 sm:pt-0">
                          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/45 text-amber-200 text-[11px] font-extrabold">
                              <Flame className="w-3.5 h-3.5 text-amber-300" />
                              {slide.badge}
                            </span>
                            <span
                              className={`px-2.5 py-1 rounded-full border text-[11px] font-bold ${slide.tagClass}`}
                            >
                              {slide.tag}
                            </span>
                          </div>

                          <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-white tracking-tight leading-snug">
                            {slide.title}
                          </h2>

                          <p className="text-xs sm:text-sm text-gray-300 max-w-lg leading-relaxed">
                            {slide.description}
                          </p>

                          <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-3">
                            <button
                              type="button"
                              onClick={slide.onPrimary}
                              className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-full hover:brightness-110 text-xs sm:text-sm font-black transition-all active:scale-95 cursor-pointer ${slide.ctaClass}`}
                            >
                              {slide.variant === 'arena' && (
                                <Plus className="w-4 h-4" />
                              )}
                              {slide.variant === 'daily' && (
                                <Target className="w-4 h-4" />
                              )}
                              {slide.variant === 'shop' && (
                                <ShoppingBag className="w-4 h-4" />
                              )}
                              {slide.variant === 'classroom' && (
                                <GraduationCap className="w-4 h-4" />
                              )}
                              <span>{slide.ctaLabel}</span>
                            </button>

                            <button
                              type="button"
                              onClick={slide.onSecondary}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-[11px] font-bold text-gray-200 cursor-pointer transition-colors"
                            >
                              {slide.variant === 'arena' && (
                                <Trophy className="w-3.5 h-3.5 text-amber-300" />
                              )}
                              {slide.variant === 'daily' && (
                                <Coins className="w-3.5 h-3.5 text-amber-300" />
                              )}
                              {slide.variant === 'shop' && (
                                <Coins className="w-3.5 h-3.5 text-amber-300" />
                              )}
                              {slide.variant === 'classroom' && (
                                <Gamepad2 className="w-3.5 h-3.5 text-cyan-300" />
                              )}
                              <span>{slide.secondaryLabel}</span>
                            </button>
                          </div>
                        </div>

                        <HeroPromoArtwork variant={slide.variant} />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {hasActiveSearch ? (
                /* HASIL PENCARIAN QUIZ */
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                      <Search className="w-5 h-5 text-cyan-400" />
                      <span>
                        Hasil Pencarian &ldquo;{searchQuery.trim()}&rdquo;
                      </span>
                      <span className="ml-1 px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 text-xs font-extrabold">
                        {searchResults.length} Quiz
                      </span>
                    </h2>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSearchFilter('all')}
                        className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                          searchFilter === 'all'
                            ? 'bg-cyan-500 text-[#071324]'
                            : 'bg-[#151c36] border border-white/10 text-gray-300'
                        }`}
                      >
                        Semua
                      </button>
                      <button
                        type="button"
                        onClick={() => setSearchFilter('teacher')}
                        className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                          searchFilter === 'teacher'
                            ? 'bg-amber-400 text-[#071324]'
                            : 'bg-[#151c36] border border-white/10 text-gray-300'
                        }`}
                      >
                        Quiz Guru
                      </button>
                      <button
                        type="button"
                        onClick={() => setSearchFilter('recommended')}
                        className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                          searchFilter === 'recommended'
                            ? 'bg-purple-500 text-white'
                            : 'bg-[#151c36] border border-white/10 text-gray-300'
                        }`}
                      >
                        Rekomendasi
                      </button>
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-400/40 text-rose-300 text-xs font-bold cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reset</span>
                      </button>
                    </div>
                  </div>

                  {searchResults.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                      {searchResults.map((quiz, idx) => (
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
                          imageColor={
                            CARD_GRADIENTS[idx % CARD_GRADIENTS.length]
                          }
                          onClick={() => router.push(`/Play/${quiz.gameCode}`)}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="w-full bg-[#151c36]/80 border border-cyan-900/50 rounded-3xl p-8 text-center">
                      <p className="text-sm text-gray-400">
                        Tidak ditemukan quiz yang cocok dengan &ldquo;
                        {searchQuery.trim()}&rdquo;.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                /* "New Games" / Eksplorasi Quiz Pilihan */
                <div className="space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base md:text-lg font-extrabold text-white mr-1">
                        Kuis Pilihan
                      </h2>

                      <button
                        type="button"
                        onClick={() => {
                          setExploreTab('recommended');
                          setCarouselOffset(0);
                          setShowAllGrid(false);
                        }}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
                          exploreTab === 'recommended'
                            ? 'bg-cyan-500 text-[#071324] border-cyan-300'
                            : 'bg-[#151c36]/85 text-gray-300 border-white/10 hover:border-cyan-400/40'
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
                        className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
                          exploreTab === 'teacher'
                            ? 'bg-amber-400 text-[#071324] border-amber-300'
                            : 'bg-[#151c36]/85 text-gray-300 border-white/10 hover:border-amber-400/40'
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
                          className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
                            exploreTab === 'public'
                              ? 'bg-emerald-400 text-[#071324] border-emerald-300'
                              : 'bg-[#151c36]/85 text-gray-300 border-white/10 hover:border-emerald-400/40'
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
                        className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
                          exploreTab === 'all'
                            ? 'bg-purple-500 text-white border-purple-400'
                            : 'bg-[#151c36]/85 text-gray-300 border-white/10 hover:border-purple-400/40'
                        }`}
                      >
                        Semua ({allQuizzes.length})
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowAllGrid((prev) => !prev)}
                      className="text-xs font-bold text-cyan-300 hover:text-cyan-200 cursor-pointer"
                    >
                      {showAllGrid ? 'Ringkas' : 'Lihat Semua'}
                    </button>
                  </div>

                  {visibleGridQuizzes.length === 0 ? (
                    <div className="rounded-3xl bg-[#151c36]/80 border border-cyan-900/50 p-8 text-center space-y-3">
                      <FileQuestion className="w-8 h-8 text-cyan-400 mx-auto" />
                      <p className="text-sm font-bold text-white">
                        Belum ada quiz di kategori ini
                      </p>
                      <button
                        type="button"
                        onClick={() => setIsCreateModalOpen(true)}
                        className="px-5 py-2 rounded-full bg-cyan-500 text-[#071324] text-xs font-extrabold cursor-pointer"
                      >
                        {isTeacher
                          ? `Buat Quiz (${userLevelLabel})`
                          : 'Buat Quiz Latihan'}
                      </button>
                    </div>
                  ) : (
                    <div className="relative flex items-center gap-3">
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {visibleGridQuizzes.map((quiz, idx) => (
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
                            imageColor={
                              CARD_GRADIENTS[
                                (idx + carouselOffset) % CARD_GRADIENTS.length
                              ]
                            }
                            onClick={() => router.push(`/Play/${quiz.gameCode}`)}
                          />
                        ))}
                      </div>

                      {!showAllGrid && tabQuizzes.length > 3 && (
                        <button
                          type="button"
                          onClick={() =>
                            setCarouselOffset((prev) =>
                              prev + 3 >= tabQuizzes.length ? 0 : prev + 3
                            )
                          }
                          title="Geser kuis berikutnya"
                          aria-label="Geser kuis berikutnya"
                          className="hidden sm:flex w-10 h-10 rounded-full bg-white text-[#0b1026] hover:bg-cyan-200 items-center justify-center shadow-[0_0_16px_rgba(255,255,255,0.25)] shrink-0 cursor-pointer transition-all active:scale-95"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* BOTTOM-LEFT WIDE STRIP: TANTANGAN HARIAN ("Last Downloads" Position) */}
              <div id="daily-challenge-section">
                <DailyChallengeSection
                  userSchoolLevel={user.schoolLevel}
                  onCoinsUpdated={(newCoins) => setLiveCoins(newCoins)}
                />
              </div>
            </div>

            {/* RIGHT 4 COLS: STATISTIK & PROFIL (ATAS) + PINTASAN KELAS (BAWAH) */}
            <div className="lg:col-span-4 space-y-5">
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
