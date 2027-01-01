'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  CircleDashed,
  Clock,
  Loader2,
  Lock,
  RefreshCw,
  RotateCcw,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import AppIcon from '@/app/components/AppIcon';
import Background from '@/app/Login/components/Background';
import DashboardNavbar from '@/app/Dashboard/components/DashboardNavbar';
import CreateQuizModal from '@/app/Dashboard/components/CreateQuizModal';
import { UserData } from '@/app/Dashboard/components/UserProfileCard';
import DeveloperBadge from '@/app/components/DeveloperBadge';
import UserAvatar from '@/app/components/UserAvatar';
import { apiClient } from '@/app/lib/api-client';
import { formatSchoolLevel } from '@/app/lib/school-level';
import {
  AvailableQuizProgressItem,
  QuizAttemptRecord,
  SchoolLevel,
} from '@/app/types/api';
import {
  ActivityCalendarCard,
  BentoKpiIllustration,
  ScoreComparisonBarChart,
  SessionChartPoint,
  SpeedAccuracyTrendCard,
  SubjectBreakdownItem,
  TargetMasteryCard,
} from './components/ProgressCharts';

interface LevelSummary {
  level: 'ALL' | SchoolLevel;
  completedCount: number;
  latihanCount: number;
  ulanganCount: number;
  dailyChallengeCount?: number;
  assignedTotal: number;
  assignedCompleted: number;
  assignedPending: number;
  availableQuizzesTotal: number;
  availableQuizzesCompleted: number;
  availableQuizzesPending: number;
  completionPercent: number;
  overallAccuracy: number;
  avgScore: number;
  masteryPercent: number;
  isLocked?: boolean;
}

interface ProgressApiResponse {
  profile: UserData & { coins: number };
  selectedLevel: 'ALL' | SchoolLevel;
  lockedLevel?: SchoolLevel;
  summary: LevelSummary & {
    totalXp: number;
    weeklyXp: number;
    accuracyDelta: number;
    streakDays: number;
  };
  allSummary?: LevelSummary;
  levelBreakdown: LevelSummary[];
  subjectBreakdown: SubjectBreakdownItem[];
  sessionChart: SessionChartPoint[];
  availableQuizzes: AvailableQuizProgressItem[];
  recentAttempts: QuizAttemptRecord[];
  activeDates: string[];
}

type QuizStatusFilter = 'all' | 'completed' | 'pending';

export default function ProgressPage() {
  const router = useRouter();

  const [data, setData] = useState<ProgressApiResponse | null>(null);
  const [statusFilter, setStatusFilter] = useState<QuizStatusFilter>('all');
  const [quizSearch, setQuizSearch] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [isQuizModalOpen, setIsQuizModalOpen] = useState<boolean>(false);

  const usernameRef = useRef<string | null>(null);

  const fetchProgress = useCallback(async () => {
    try {
      let targetUsername = usernameRef.current;
      if (!targetUsername) {
        const currentUser = await apiClient.getCurrentUser();
        if (!currentUser?.username) {
          router.push('/Login');
          return;
        }
        targetUsername = String(currentUser.username);
        usernameRef.current = targetUsername;
      }
      const json: ProgressApiResponse = await apiClient.getProgressHistory(
        targetUsername,
        'ALL'
      );
      setData(json);
    } catch (error) {
      console.warn('Gagal memuat progress:', error);
      router.push('/Login');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [router]);

  // Muat pertama kali (jenjang tetap terkunci sesuai akun, progres sinkron dengan semua kuis tersedia)
  useEffect(() => {
    let active = true;
    const loadInitialProgress = async () => {
      try {
        let targetUsername = usernameRef.current;
        if (!targetUsername) {
          const currentUser = await apiClient.getCurrentUser();
          if (!currentUser?.username) {
            router.push('/Login');
            return;
          }
          targetUsername = String(currentUser.username);
          usernameRef.current = targetUsername;
        }
        const json: ProgressApiResponse = await apiClient.getProgressHistory(
          targetUsername,
          'ALL'
        );
        if (active) setData(json);
      } catch (error) {
        console.warn('Gagal memuat progress awal:', error);
        router.push('/Login');
      } finally {
        if (active) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    };
    void loadInitialProgress();
    return () => {
      active = false;
    };
  }, [router]);

  // Auto-sync setiap kali pengguna kembali dari halaman pengerjaan kuis (/Play)
  useEffect(() => {
    const handleFocus = () => {
      setRefreshing(true);
      void fetchProgress();
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [fetchProgress]);

  const filteredCatalogQuizzes = useMemo(() => {
    const list = data?.availableQuizzes || [];
    const q = quizSearch.trim().toLowerCase();

    return list
      .filter((item) => {
        if (statusFilter === 'completed' && item.status !== 'completed') {
          return false;
        }
        if (statusFilter === 'pending' && item.status !== 'pending') {
          return false;
        }
        if (!q) return true;
        const haystack = [
          item.title,
          item.subject,
          item.gameCode,
          item.authorName,
          item.mode,
          formatSchoolLevel(item.schoolLevel),
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => {
        if (a.status !== b.status) {
          return a.status === 'completed' ? -1 : 1;
        }
        if (a.status === 'completed' && b.status === 'completed') {
          return (
            new Date(b.lastCompletedAt || b.createdAt).getTime() -
            new Date(a.lastCompletedAt || a.createdAt).getTime()
          );
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [data?.availableQuizzes, statusFilter, quizSearch]);

  if (loading || !data) {
    return (
      <div className="relative min-h-screen w-full bg-[#112A46] text-[#F2F6FB] flex flex-col items-center justify-center">
        <Background />
        <div className="relative z-10 flex flex-col items-center gap-3">
          <Loader2 className="w-10 h-10 text-[#C4D2E1] animate-spin" />
          <p className="text-sm text-[#E1E8F0] font-medium tracking-wide">
            Memuat perkembangan belajarmu...
          </p>
        </div>
      </div>
    );
  }

  const {
    profile,
    summary,
    levelBreakdown,
    subjectBreakdown,
    sessionChart,
    availableQuizzes = [],
    recentAttempts,
    activeDates,
  } = data;

  const activeScopeHeading = `Jenjang ${formatSchoolLevel(profile.schoolLevel)}`;

  return (
    <div className="relative min-h-screen w-full bg-[#112A46] text-[#F2F6FB] overflow-x-hidden select-none">
      <Background />

      <div className="relative z-10 flex flex-col min-h-screen">
        <DashboardNavbar
          role={profile.role}
          onOpenCreateQuiz={() => setIsQuizModalOpen(true)}
        />

        <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 md:px-7 py-6 space-y-5">
          {/* TOP GREETING HEADER + CONTROLS */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <Link
                href="/Account"
                title="Pengaturan Akun & Foto Profil"
                className="shrink-0 hover:brightness-105 transition-all"
              >
                <UserAvatar
                  avatarUrl={profile.avatarUrl}
                  name={profile.name}
                  size="md"
                />
              </Link>
              <div className="min-w-0">
                <h1 className="font-heading text-2xl md:text-3xl font-bold tracking-tight uppercase text-[#F2F6FB] flex flex-wrap items-center gap-2.5">
                  <span>
                    MY PROGRESS — {profile.name}
                  </span>
                  {profile.role === 'Admin' && <DeveloperBadge />}
                </h1>
                <p className="text-xs md:text-sm text-[#C4D2E1] mt-0.5">
                  Ringkasan belajar {profile.role} •{' '}
                  <span className="text-[#F2F6FB] font-semibold">
                    {activeScopeHeading}
                  </span>{' '}
                  • <span className="font-mono-num">{summary.availableQuizzesCompleted}/{summary.availableQuizzesTotal}</span> Kuis Selesai • Rata-rata skor{' '}
                  <span className="font-mono-num">{summary.avgScore}%</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setRefreshing(true);
                  void fetchProgress();
                }}
                disabled={refreshing}
                title="Sinkronkan nilai kuis terbaru"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1B3B5A] hover:bg-[#34506D] border border-[#557392] text-xs font-bold text-[#F2F6FB] transition-colors cursor-pointer disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
                />
                <span>
                  {refreshing ? 'Menyinkronkan...' : 'Sinkronkan Nilai'}
                </span>
              </button>

              <Link
                href="/Shop"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1B3B5A] hover:bg-[#34506D] border border-[#557392] text-xs font-bold text-amber-300 font-mono-num transition-colors"
              >
                <AppIcon name="fluent-color:coin-multiple-24" className="w-4 h-4" />
                <span>{profile.coins.toLocaleString('id-ID')} Koin</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* STATUS JENJANG PROGRESS (TERKUNCI SESUAI AKUN) */}
          <section className="qr-card rounded-2xl px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#34506D]">
              <AppIcon name="solar:square-academic-cap-bold-duotone" className="w-4 h-4 text-[#112A46]" />
              <span>Progress Jenjang (Terkunci sesuai Akun):</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {levelBreakdown.map((lvl) => {
                const isOwnLevel = profile.schoolLevel === lvl.level;
                const isLocked = !isOwnLevel || Boolean(lvl.isLocked);

                if (isLocked) {
                  return (
                    <button
                      key={lvl.level}
                      type="button"
                      disabled
                      title={`Terkunci — Akunmu terdaftar pada Jenjang ${formatSchoolLevel(profile.schoolLevel)}`}
                      className="px-3 py-1 rounded-xl text-[11px] font-semibold border inline-flex items-center gap-1 bg-[#E1E8F0] text-[#7A8CA6] border-[#C4D2E1] opacity-80 cursor-not-allowed"
                    >
                      <Lock className="w-3 h-3 shrink-0" />
                      <span>{formatSchoolLevel(lvl.level)}</span>
                    </button>
                  );
                }

                return (
                  <div
                    key={lvl.level}
                    className="px-3.5 py-1 rounded-xl text-xs font-bold border inline-flex items-center gap-2 bg-[#112A46] text-[#F2F6FB] border-[#112A46]"
                  >
                    <span>Jenjang {formatSchoolLevel(lvl.level)}</span>
                    <span className="font-mono-num px-1.5 py-0.5 rounded bg-[#557392] text-[#F2F6FB] text-[10px] font-bold">
                      Aktif • {summary.masteryPercent}%
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ROW 1: 3 LARGE BENTO KPI CARDS */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Bento KPI 1: Total XP Belajar */}
            <div className="relative overflow-hidden rounded-2xl qr-card p-5 flex flex-col justify-between min-h-38">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#E1E8F0] border border-[#C4D2E1] flex items-center justify-center">
                  <AppIcon name="fluent-color:ribbon-star-24" className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-[#34506D]">
                  Total XP Belajar
                </span>
              </div>

              <div className="relative z-10 flex items-end justify-between gap-3 mt-3">
                <div>
                  <p className="font-mono-num text-3xl md:text-4xl font-bold text-[#0A1B2E] leading-none">
                    {summary.totalXp.toLocaleString('id-ID')}
                  </p>
                  <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-semibold">
                    <span className="font-mono-num px-2 py-0.5 rounded-full bg-[#E1E8F0] text-[#112A46] border border-[#C4D2E1] inline-flex items-center gap-1">
                      <TrendingUp className="w-3 h-3 text-emerald-700" />+
                      {summary.weeklyXp} XP
                    </span>
                    <span className="text-[#557392]">minggu ini</span>
                  </div>
                </div>

                <BentoKpiIllustration variant="xp" />
              </div>
            </div>

            {/* Bento KPI 2: Kuis Selesai & Akurasi */}
            <div className="relative overflow-hidden rounded-2xl qr-card p-5 flex flex-col justify-between min-h-38">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#E1E8F0] border border-[#C4D2E1] flex items-center justify-center">
                  <AppIcon name="fluent-color:checkmark-circle-24" className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-[#34506D]">
                  Kuis Tersedia Selesai &amp; Akurasi
                </span>
              </div>

              <div className="relative z-10 flex items-end justify-between gap-3 mt-3">
                <div>
                  <div className="flex items-baseline gap-2">
                    <p className="font-mono-num text-3xl md:text-4xl font-bold text-[#0A1B2E] leading-none">
                      {summary.availableQuizzesCompleted}
                      <span className="text-xl md:text-2xl text-[#557392]">
                        /{summary.availableQuizzesTotal}
                      </span>
                    </p>
                    <span className="font-mono-num text-sm font-bold text-[#34506D]">
                      ({summary.overallAccuracy}%)
                    </span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                    <span className="font-mono-num px-2 py-0.5 rounded-full bg-[#E1E8F0] text-[#112A46] border border-[#C4D2E1]">
                      {summary.completedCount} Sesi
                    </span>
                    <span className="text-[#557392]">
                      • {summary.latihanCount} Latihan • {summary.ulanganCount}{' '}
                      Ulangan
                      {(summary.dailyChallengeCount || 0) > 0
                        ? ` • ${summary.dailyChallengeCount} Harian`
                        : ''}
                    </span>
                  </div>
                </div>

                <BentoKpiIllustration variant="quiz" />
              </div>
            </div>

            {/* Bento KPI 3: Streak Harian & Tren */}
            <div className="relative overflow-hidden rounded-2xl qr-card p-5 flex flex-col justify-between min-h-38">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#E1E8F0] border border-[#C4D2E1] flex items-center justify-center">
                  <AppIcon name="fluent-emoji-flat:fire" className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-[#34506D]">
                  Streak Harian &amp; Tren
                </span>
              </div>

              <div className="relative z-10 flex items-end justify-between gap-3 mt-3">
                <div>
                  <p className="font-mono-num text-3xl md:text-4xl font-bold text-[#0A1B2E] leading-none">
                    {summary.streakDays} Hari
                  </p>
                  <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-semibold">
                    <span
                      className={`font-mono-num px-2 py-0.5 rounded-full bg-[#E1E8F0] border border-[#C4D2E1] inline-flex items-center gap-1 ${
                        summary.accuracyDelta >= 0
                          ? 'text-emerald-700'
                          : 'text-rose-700'
                      }`}
                    >
                      {summary.accuracyDelta >= 0 ? (
                        <TrendingUp className="w-3 h-3" />
                      ) : (
                        <TrendingDown className="w-3 h-3" />
                      )}
                      {summary.accuracyDelta >= 0
                        ? `+${summary.accuracyDelta}%`
                        : `${summary.accuracyDelta}%`}
                    </span>
                    <span className="text-[#557392]">tren akurasi</span>
                  </div>
                </div>

                <BentoKpiIllustration variant="streak" />
              </div>
            </div>
          </section>

          {/* ROW 2: 2-COLUMN BENTO (Tren Sesi Terakhir 7 cols + Kalender Aktivitas 5 cols) */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-7">
              <SpeedAccuracyTrendCard attempts={recentAttempts} />
            </div>
            <div className="lg:col-span-5">
              <ActivityCalendarCard
                activeDates={activeDates}
                streakDays={summary.streakDays}
                coins={profile.coins}
              />
            </div>
          </section>

          {/* ROW 3: 2-COLUMN BENTO (Target & Mapel Multi-Ring 5 cols + Matriks Skor 7 cols) */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-5">
              <TargetMasteryCard
                levelLabel={activeScopeHeading}
                masteryPercent={summary.masteryPercent}
                availableCompleted={summary.availableQuizzesCompleted}
                availableTotal={summary.availableQuizzesTotal}
                completionPercent={summary.completionPercent}
                subjectBreakdown={subjectBreakdown}
              />
            </div>
            <div className="lg:col-span-7">
              <ScoreComparisonBarChart sessions={sessionChart} />
            </div>
          </section>

          {/* ROW 4: DAFTAR PROGRES SEMUA KUIS TERSEDIA */}
          <section className="qr-card rounded-2xl p-5 md:p-6 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="font-heading text-base md:text-lg font-bold text-[#0A1B2E] flex items-center gap-2">
                  <AppIcon name="solar:layers-bold-duotone" className="w-4 h-4 text-[#557392]" />
                  <span>Progres Semua Kuis Tersedia</span>
                </h2>
                <p className="text-xs text-[#34506D] mt-0.5">
                  Otomatis tersinkronisasi setiap kali kamu menyelesaikan kuis
                  apa pun —{' '}
                  <span className="text-emerald-700 font-bold font-mono-num">
                    {summary.availableQuizzesCompleted} selesai
                  </span>{' '}
                  dari{' '}
                  <span className="text-[#0A1B2E] font-bold font-mono-num">
                    {summary.availableQuizzesTotal} kuis tersedia
                  </span>{' '}
                  (<span className="font-mono-num">{summary.completionPercent}%</span>)
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <AppIcon name="solar:magnifer-bold-duotone" className="w-4 h-4 text-[#557392] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={quizSearch}
                    onChange={(e) => setQuizSearch(e.target.value)}
                    placeholder="Cari kuis, mapel, kode..."
                    className="pl-8 pr-3 py-1.5 rounded-xl bg-white border border-[#C4D2E1] focus:border-[#557392] focus:outline-none text-xs text-[#0A1B2E] placeholder-[#7A8CA6] w-48 sm:w-56"
                  />
                </div>

                <div className="inline-flex items-center rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] p-0.5 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setStatusFilter('all')}
                    className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                      statusFilter === 'all'
                        ? 'bg-[#112A46] text-[#F2F6FB]'
                        : 'text-[#34506D] hover:text-[#0A1B2E]'
                    }`}
                  >
                    Semua ({availableQuizzes.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatusFilter('completed')}
                    className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                      statusFilter === 'completed'
                        ? 'bg-[#557392] text-[#F2F6FB]'
                        : 'text-[#34506D] hover:text-[#0A1B2E]'
                    }`}
                  >
                    Selesai ({summary.availableQuizzesCompleted})
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatusFilter('pending')}
                    className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                      statusFilter === 'pending'
                        ? 'bg-[#34506D] text-[#F2F6FB]'
                        : 'text-[#34506D] hover:text-[#0A1B2E]'
                    }`}
                  >
                    Belum ({summary.availableQuizzesPending})
                  </button>
                </div>
              </div>
            </div>

            {/* Progress Bar Keseluruhan Kuis Tersedia */}
            <div className="space-y-1.5">
              <div className="w-full h-2.5 rounded-full bg-[#E1E8F0] border border-[#C4D2E1] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#557392] transition-all duration-700"
                  style={{ width: `${summary.completionPercent}%` }}
                />
              </div>
            </div>

            {filteredCatalogQuizzes.length === 0 ? (
              <div className="bg-[#E1E8F0] border border-dashed border-[#C4D2E1] rounded-xl p-6 text-center">
                <p className="text-xs text-[#34506D]">
                  Tidak ada kuis yang cocok dengan filter saat ini.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
                {filteredCatalogQuizzes.map((quiz) => {
                  const isDone = quiz.status === 'completed';

                  return (
                    <div
                      key={quiz.id}
                      className={`rounded-xl border p-3.5 flex items-center justify-between gap-3 transition-colors ${
                        isDone
                          ? 'bg-emerald-50 border-emerald-300 hover:border-emerald-400'
                          : 'bg-[#E1E8F0] border-[#C4D2E1] hover:border-[#557392]'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border mt-0.5 ${
                            isDone
                              ? 'bg-emerald-100 border-emerald-300 text-emerald-700'
                              : 'bg-white border-[#C4D2E1] text-[#112A46]'
                          }`}
                        >
                          {isDone ? (
                            <AppIcon name="fluent-color:checkmark-circle-24" className="w-5 h-5" />
                          ) : (
                            <CircleDashed className="w-4 h-4" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="text-xs sm:text-sm font-bold text-[#0A1B2E] truncate">
                              {quiz.title}
                            </p>
                            <span className="px-1.5 py-0.5 rounded-md text-[9px] font-semibold bg-white text-[#34506D] border border-[#C4D2E1] shrink-0">
                              {formatSchoolLevel(quiz.schoolLevel)}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded-md text-[9px] font-semibold border shrink-0 ${
                                quiz.mode === 'Ulangan'
                                  ? 'bg-rose-50 text-rose-800 border-rose-300'
                                  : 'bg-[#112A46] text-[#F2F6FB] border-[#112A46]'
                              }`}
                            >
                              {quiz.mode}
                            </span>
                          </div>

                          <p className="text-[11px] text-[#34506D] truncate mt-0.5">
                            {quiz.subject} • {quiz.totalQuestions} soal •{' '}
                            {quiz.authorName} •{' '}
                            <span className="font-mono text-[#112A46] font-semibold">
                              {quiz.gameCode}
                            </span>
                          </p>

                          {isDone && (
                            <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[10px] font-bold">
                              {quiz.isGradePublished &&
                              quiz.bestScore !== undefined ? (
                                <span className="font-mono-num px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                                  Skor Terbaik: {quiz.bestScore}%
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300">
                                  Selesai • Nilai Menunggu Rilis
                                </span>
                              )}
                              <span className="text-[#557392] inline-flex items-center gap-1 font-mono-num">
                                <Clock className="w-3 h-3" />
                                {quiz.attemptsCount}x dikerjakan
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      <Link
                        href={quiz.playUrl}
                        className={`px-3 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5 shrink-0 transition-colors ${
                          isDone
                            ? 'bg-white hover:bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB]'
                        }`}
                      >
                        {isDone ? (
                          <>
                            <RotateCcw className="w-3 h-3" />
                            <span>Ulangi</span>
                          </>
                        ) : (
                          <>
                            <AppIcon name="solar:play-bold-duotone" className="w-3.5 h-3.5" />
                            <span>Kerjakan</span>
                          </>
                        )}
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </main>
      </div>

      <CreateQuizModal
        isOpen={isQuizModalOpen}
        onClose={() => setIsQuizModalOpen(false)}
        user={profile}
      />
    </div>
  );
}
