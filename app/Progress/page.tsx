'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  Award,
  CheckCircle2,
  Coins,
  Flame,
  GraduationCap,
  Loader2,
  Lock,
  RefreshCw,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import Background from '@/app/Login/components/Background';
import DashboardNavbar from '@/app/Dashboard/components/DashboardNavbar';
import CreateQuizModal from '@/app/Dashboard/components/CreateQuizModal';
import { UserData } from '@/app/Dashboard/components/UserProfileCard';
import DeveloperBadge from '@/app/components/DeveloperBadge';
import UserAvatar from '@/app/components/UserAvatar';
import { apiClient } from '@/app/lib/api-client';
import { formatSchoolLevel } from '@/app/lib/school-level';
import { QuizAttemptRecord, SchoolLevel } from '@/app/types/api';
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
  assignedTotal: number;
  assignedCompleted: number;
  assignedPending: number;
  overallAccuracy: number;
  avgScore: number;
  masteryPercent: number;
  isLocked?: boolean;
}

interface ProgressApiResponse {
  profile: UserData & { coins: number };
  selectedLevel: SchoolLevel;
  lockedLevel?: SchoolLevel;
  summary: LevelSummary & {
    totalXp: number;
    weeklyXp: number;
    accuracyDelta: number;
    streakDays: number;
  };
  levelBreakdown: LevelSummary[];
  subjectBreakdown: SubjectBreakdownItem[];
  sessionChart: SessionChartPoint[];
  recentAttempts: QuizAttemptRecord[];
  activeDates: string[];
}

export default function ProgressPage() {
  const router = useRouter();

  const [data, setData] = useState<ProgressApiResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [isQuizModalOpen, setIsQuizModalOpen] = useState<boolean>(false);

  const usernameRef = useRef<string | null>(null);
  const schoolLevelRef = useRef<string | null>(null);

  const fetchProgress = useCallback(async () => {
    try {
      let targetUsername = usernameRef.current;
      let targetLevel = schoolLevelRef.current;
      if (!targetUsername || !targetLevel) {
        const currentUser = await apiClient.getCurrentUser();
        if (!currentUser?.username) {
          router.push('/Login');
          return;
        }
        targetUsername = String(currentUser.username);
        targetLevel = String(currentUser.schoolLevel || 'SD');
        usernameRef.current = targetUsername;
        schoolLevelRef.current = targetLevel;
      }
      const json: ProgressApiResponse = await apiClient.getProgressHistory(
        targetUsername,
        targetLevel
      );
      setData(json);
    } catch (error) {
      console.error('Error loading progress:', error);
      router.push('/Login');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [router]);

  // Muat pertama kali (otomatis terkunci pada jenjang akun)
  useEffect(() => {
    let active = true;
    const loadInitialProgress = async () => {
      try {
        let targetUsername = usernameRef.current;
        let targetLevel = schoolLevelRef.current;
        if (!targetUsername || !targetLevel) {
          const currentUser = await apiClient.getCurrentUser();
          if (!currentUser?.username) {
            router.push('/Login');
            return;
          }
          targetUsername = String(currentUser.username);
          targetLevel = String(currentUser.schoolLevel || 'SD');
          usernameRef.current = targetUsername;
          schoolLevelRef.current = targetLevel;
        }
        const json: ProgressApiResponse = await apiClient.getProgressHistory(
          targetUsername,
          targetLevel
        );
        if (active) setData(json);
      } catch (error) {
        console.error('Error loading progress:', error);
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

  // Auto-sync setiap kali student kembali dari halaman pengerjaan kuis (/Play)
  useEffect(() => {
    const handleFocus = () => {
      setRefreshing(true);
      void fetchProgress();
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [fetchProgress]);

  if (loading || !data) {
    return (
      <div className="relative min-h-screen w-full bg-[#0b1026] text-white flex flex-col items-center justify-center">
        <Background />
        <div className="relative z-10 flex flex-col items-center gap-3">
          <Loader2 className="w-10 h-10 text-cyan-400 animate-spin" />
          <p className="text-sm text-cyan-200 font-medium tracking-wide">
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
    recentAttempts,
    activeDates,
  } = data;

  const activeLevelHeading = `Jenjang ${formatSchoolLevel(profile.schoolLevel)}`;

  return (
    <div className="relative min-h-screen w-full bg-[#0b1026] text-white overflow-x-hidden select-none">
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
                className="shrink-0 hover:brightness-110 transition-all"
              >
                <UserAvatar
                  avatarUrl={profile.avatarUrl}
                  name={profile.name}
                  size="md"
                />
              </Link>
              <div className="min-w-0">
                <h1 className="text-2xl md:text-3xl font-black tracking-tight uppercase text-white flex flex-wrap items-center gap-2.5">
                  <span className="bg-linear-to-r from-cyan-300 via-sky-300 to-purple-300 bg-clip-text text-transparent">
                    MY PROGRESS — {profile.name}
                  </span>
                  {profile.role === 'Admin' && <DeveloperBadge />}
                </h1>
                <p className="text-xs md:text-sm text-gray-400 mt-0.5">
                  Ringkasan belajar harian {profile.role} •{' '}
                  <span className="text-cyan-300 font-semibold">
                    {activeLevelHeading}
                  </span>{' '}
                  • Rata-rata skor {summary.avgScore}%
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
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#151c36]/90 hover:bg-[#1d274a] border border-purple-500/40 text-xs font-bold text-purple-200 transition-all cursor-pointer disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
                />
                <span>{refreshing ? 'Menyinkronkan...' : 'Sinkronkan Nilai'}</span>
              </button>

              <Link
                href="/Shop"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#151c36]/90 hover:bg-[#1d274a] border border-amber-400/45 text-xs font-bold text-amber-300 shadow-[0_0_15px_rgba(251,191,36,0.16)] transition-all"
              >
                <Coins className="w-3.5 h-3.5" />
                <span>{profile.coins.toLocaleString('id-ID')} Koin</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* STATUS JENJANG PROGRESS (TERKUNCI SESUAI AKUN) */}
          <section className="bg-[#151c36]/80 backdrop-blur-md border border-cyan-500/25 rounded-2xl px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-gray-300">
              <GraduationCap className="w-4 h-4 text-purple-300 shrink-0" />
              <span>Progress Jenjang (Terkunci sesuai Akun):</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {levelBreakdown.map((lvl) => {
                const isOwnLevel = profile.schoolLevel === lvl.level;
                const isLocked = Boolean(lvl.isLocked ?? !isOwnLevel);

                if (isLocked) {
                  return (
                    <button
                      key={lvl.level}
                      type="button"
                      disabled
                      title={`Terkunci — Akunmu terdaftar pada Jenjang ${formatSchoolLevel(profile.schoolLevel)}`}
                      className="px-3 py-1 rounded-xl text-[11px] font-bold border inline-flex items-center gap-1 bg-[#0b1026]/55 text-gray-500 border-white/10 opacity-65 cursor-not-allowed"
                    >
                      <Lock className="w-3 h-3 shrink-0" />
                      <span>{formatSchoolLevel(lvl.level)}</span>
                    </button>
                  );
                }

                return (
                  <div
                    key={lvl.level}
                    className="px-3.5 py-1 rounded-xl text-xs font-bold border inline-flex items-center gap-2 bg-purple-600 text-white border-purple-400 shadow-[0_0_12px_rgba(168,85,247,0.4)]"
                  >
                    <span>Jenjang {formatSchoolLevel(lvl.level)}</span>
                    <span className="px-1.5 py-0.5 rounded bg-cyan-500/25 text-cyan-200 text-[9px] font-extrabold">
                      Aktif • {lvl.masteryPercent}%
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ROW 1: 3 LARGE BENTO KPI CARDS */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Bento KPI 1: Total XP Belajar */}
            <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-purple-900/55 via-[#181c3f] to-[#151c36] border border-purple-400/40 p-5 shadow-[0_0_24px_rgba(168,85,247,0.14)] flex flex-col justify-between min-h-38">
              <div className="pointer-events-none absolute -right-10 -bottom-10 w-40 h-40 rounded-full border-24 border-purple-400/10" />

              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-purple-500/25 border border-purple-400/45 flex items-center justify-center text-purple-200">
                  <Award className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-bold text-purple-200">
                  Total XP Belajar
                </span>
              </div>

              <div className="relative z-10 flex items-end justify-between gap-3 mt-3">
                <div>
                  <p className="text-3xl md:text-4xl font-black text-white leading-none tabular-nums">
                    {summary.totalXp.toLocaleString('id-ID')}
                  </p>
                  <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-bold">
                    <span className="px-2 py-0.5 rounded-full bg-white/10 text-cyan-200 border border-white/15 inline-flex items-center gap-1">
                      <TrendingUp className="w-3 h-3 text-emerald-300" />+
                      {summary.weeklyXp} XP
                    </span>
                    <span className="text-gray-300">minggu ini</span>
                  </div>
                </div>

                <BentoKpiIllustration variant="xp" />
              </div>
            </div>

            {/* Bento KPI 2: Kuis Selesai & Akurasi */}
            <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-cyan-900/55 via-[#132449] to-[#151c36] border border-cyan-400/45 p-5 shadow-[0_0_24px_rgba(34,211,238,0.16)] flex flex-col justify-between min-h-38">
              <div className="pointer-events-none absolute -right-10 -bottom-10 w-40 h-40 rounded-full border-24 border-cyan-400/10" />

              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-cyan-500/25 border border-cyan-400/45 flex items-center justify-center text-cyan-200">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-bold text-cyan-200">
                  Kuis Selesai &amp; Akurasi
                </span>
              </div>

              <div className="relative z-10 flex items-end justify-between gap-3 mt-3">
                <div>
                  <div className="flex items-baseline gap-2">
                    <p className="text-3xl md:text-4xl font-black text-white leading-none tabular-nums">
                      {summary.completedCount}
                    </p>
                    <span className="text-sm font-extrabold text-cyan-300">
                      ({summary.overallAccuracy}%)
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-bold">
                    <span className="px-2 py-0.5 rounded-full bg-white/10 text-cyan-200 border border-white/15">
                      {summary.latihanCount} Latihan
                    </span>
                    <span className="text-gray-300">
                      • {summary.ulanganCount} Ulangan
                    </span>
                  </div>
                </div>

                <BentoKpiIllustration variant="quiz" />
              </div>
            </div>

            {/* Bento KPI 3: Streak Harian & Tren */}
            <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-amber-900/45 via-[#251b3d] to-[#151c36] border border-amber-400/40 p-5 shadow-[0_0_24px_rgba(251,191,36,0.12)] flex flex-col justify-between min-h-38">
              <div className="pointer-events-none absolute -right-10 -bottom-10 w-40 h-40 rounded-full border-24 border-amber-400/10" />

              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-amber-500/25 border border-amber-400/45 flex items-center justify-center text-amber-200">
                  <Flame className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-bold text-amber-200">
                  Streak Harian &amp; Tren
                </span>
              </div>

              <div className="relative z-10 flex items-end justify-between gap-3 mt-3">
                <div>
                  <p className="text-3xl md:text-4xl font-black text-white leading-none tabular-nums">
                    {summary.streakDays} Hari
                  </p>
                  <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-bold">
                    <span
                      className={`px-2 py-0.5 rounded-full bg-white/10 border border-white/15 inline-flex items-center gap-1 ${
                        summary.accuracyDelta >= 0
                          ? 'text-emerald-300'
                          : 'text-rose-300'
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
                    <span className="text-gray-300">tren akurasi</span>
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
                levelLabel={activeLevelHeading}
                masteryPercent={summary.masteryPercent}
                assignedCompleted={summary.assignedCompleted}
                assignedTotal={summary.assignedTotal}
                subjectBreakdown={subjectBreakdown}
              />
            </div>
            <div className="lg:col-span-7">
              <ScoreComparisonBarChart sessions={sessionChart} />
            </div>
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
