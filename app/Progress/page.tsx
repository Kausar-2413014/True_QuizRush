'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  Award,
  CheckCircle2,
  ClipboardList,
  Clock,
  Flame,
  GraduationCap,
  Layers,
  Loader2,
  Lock,
  Play,
  RefreshCw,
  Target,
  TrendingUp,
} from 'lucide-react';
import Background from '@/app/Login/components/Background';
import DashboardNavbar from '@/app/Dashboard/components/DashboardNavbar';
import CreateQuizModal from '@/app/Dashboard/components/CreateQuizModal';
import { UserData } from '@/app/Dashboard/components/UserProfileCard';
import { apiClient } from '@/app/lib/api-client';
import { formatSchoolLevel } from '@/app/lib/school-level';
import {
  AssignedQuizProgressItem,
  QuizAttemptRecord,
  SchoolLevel,
} from '@/app/types/api';
import {
  ActivityCalendarCard,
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
  assignedQuizzes: AssignedQuizProgressItem[];
  recentAttempts: QuizAttemptRecord[];
  activeDates: string[];
}

export default function ProgressPage() {
  const router = useRouter();

  const [data, setData] = useState<ProgressApiResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [isQuizModalOpen, setIsQuizModalOpen] = useState<boolean>(false);
  const [assignedFilter, setAssignedFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const usernameRef = useRef<string | null>(null);
  const schoolLevelRef = useRef<string | null>(null);

  const fetchProgress = useCallback(
    async () => {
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
    },
    [router]
  );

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
    assignedQuizzes,
    recentAttempts,
    activeDates,
  } = data;

  const visibleAssigned = assignedQuizzes.filter((item) => {
    if (assignedFilter === 'pending') return item.status === 'pending';
    if (assignedFilter === 'completed') return item.status === 'completed';
    return true;
  });

  const activeLevelHeading = `Jenjang ${formatSchoolLevel(profile.schoolLevel)}`;

  return (
    <div className="relative min-h-screen w-full bg-[#0b1026] text-white overflow-x-hidden select-none">
      <Background />

      <div className="relative z-10 flex flex-col min-h-screen">
        <DashboardNavbar
          role={profile.role}
          onOpenCreateQuiz={() => setIsQuizModalOpen(true)}
        />

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 py-6 space-y-6">
          {/* Header Row */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-white flex items-center gap-2.5">
                <TrendingUp className="w-7 h-7 text-cyan-400" />
                <span>My Progress — {activeLevelHeading}</span>
              </h1>
              <p className="text-xs md:text-sm text-gray-400 mt-1">
                Pantau perkembangan skor kuis yang diberikan guru, akurasi jawaban,
                dan pencapaian belajar{' '}
                <span className="text-cyan-300 font-semibold">{profile.name}</span>{' '}
                ({profile.role} • Akun Jenjang {formatSchoolLevel(profile.schoolLevel)}).
              </p>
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
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#151c36]/90 hover:bg-[#1d274a] border border-purple-500/40 text-xs font-bold text-purple-200 transition-all cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                <span>{refreshing ? 'Menyinkronkan...' : 'Sinkronkan Nilai'}</span>
              </button>

              <Link
                href="/Shop"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#151c36]/90 hover:bg-[#1d274a] border border-cyan-500/40 text-xs font-bold text-cyan-200 shadow-[0_0_15px_rgba(34,211,238,0.15)] transition-all"
              >
                <span>Tukar {profile.coins.toLocaleString('id-ID')} Koin di Shop</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Status Jenjang Progress (Terkunci sesuai Jenjang Akun) */}
          <div className="bg-[#151c36]/80 backdrop-blur-md border border-cyan-500/25 rounded-2xl p-3.5 space-y-2.5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-bold text-gray-300">
                <GraduationCap className="w-4 h-4 text-purple-300 shrink-0" />
                <span>Progress per Jenjang Pendidikan:</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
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
                        className="px-3.5 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 bg-[#0b1026]/50 text-gray-500 border-white/10 opacity-65 cursor-not-allowed select-none"
                      >
                        <Lock className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                        <span>Jenjang {formatSchoolLevel(lvl.level)}</span>
                        <span className="px-1.5 py-0.5 rounded bg-white/5 text-gray-400 text-[9px] font-extrabold">
                          Terkunci
                        </span>
                      </button>
                    );
                  }

                  return (
                    <div
                      key={lvl.level}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-2 bg-purple-600 text-white border-purple-400 shadow-[0_0_12px_rgba(168,85,247,0.4)]"
                    >
                      <span>Jenjang {formatSchoolLevel(lvl.level)}</span>
                      <span className="px-1.5 py-0.5 rounded bg-cyan-500/25 text-cyan-200 text-[9px] font-extrabold">
                        Aktif (Akunmu)
                      </span>
                      <span className="text-[10px] opacity-90">{lvl.masteryPercent}%</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <p className="text-[11px] text-gray-400 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-amber-300/80 shrink-0" />
              <span>
                Progress jenjang lain dikunci otomatis karena akun ini terdaftar di{' '}
                <strong className="text-cyan-300">
                  Jenjang {formatSchoolLevel(profile.schoolLevel)}
                </strong>
                .
              </span>
            </p>
          </div>

          {/* 4 KPI Cards Row */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="bg-linear-to-br from-[#103052] via-[#132245] to-[#151c36] border border-cyan-400/60 rounded-2xl p-5 shadow-[0_0_25px_rgba(34,211,238,0.18)] flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-cyan-300">
                  Total XP Belajar
                </span>
                <div className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300">
                  <Award className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <p className="text-3xl font-black text-white">
                  {summary.totalXp.toLocaleString('id-ID')}
                </p>
                <p className="text-xs font-semibold text-cyan-300 mt-1">
                  +{summary.weeklyXp} XP minggu ini
                </p>
              </div>
            </div>

            <div className="bg-[#151c36]/90 border border-purple-500/30 rounded-2xl p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-gray-300">
                  Kuis Selesai
                </span>
                <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-purple-300">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <p className="text-3xl font-black text-white">{summary.completedCount}</p>
                <p className="text-xs font-medium text-gray-400 mt-1">
                  {summary.latihanCount} Latihan • {summary.ulanganCount} Ulangan
                </p>
              </div>
            </div>

            <div className="bg-[#151c36]/90 border border-amber-500/30 rounded-2xl p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-gray-300">
                  Akurasi Jawaban
                </span>
                <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-300">
                  <Target className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <p className="text-3xl font-black text-white">{summary.overallAccuracy}%</p>
                <p
                  className={`text-xs font-semibold mt-1 ${
                    summary.accuracyDelta >= 0 ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {summary.completedCount < 2
                    ? 'Kerjakan minimal 2 kuis untuk lihat tren'
                    : summary.accuracyDelta >= 0
                    ? `Meningkat ${summary.accuracyDelta}% dibanding sesi awal`
                    : `Turun ${Math.abs(summary.accuracyDelta)}% dibanding sesi awal`}
                </p>
              </div>
            </div>

            <div className="bg-[#151c36]/90 border border-orange-500/30 rounded-2xl p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-gray-300">
                  Streak Harian
                </span>
                <div className="w-8 h-8 rounded-xl bg-orange-500/15 border border-orange-400/40 flex items-center justify-center text-orange-300">
                  <Flame className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <p className="text-3xl font-black text-white">{summary.streakDays} Hari</p>
                <p className="text-xs font-medium text-amber-300/90 mt-1">
                  Kerjakan quiz setiap hari untuk jaga progres
                </p>
              </div>
            </div>
          </section>

          {/* Middle Bento Row: Bar Chart Skor + Target Jenjang */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8">
              <ScoreComparisonBarChart sessions={sessionChart} />
            </div>
            <div className="lg:col-span-4">
              <TargetMasteryCard
                levelLabel={activeLevelHeading}
                masteryPercent={summary.masteryPercent}
                assignedCompleted={summary.assignedCompleted}
                assignedTotal={summary.assignedTotal}
                subjectBreakdown={subjectBreakdown}
              />
            </div>
          </section>

          {/* Daftar Terstruktur Kuis dari Guru */}
          <section className="bg-[#151c36]/90 backdrop-blur-md border border-cyan-500/30 rounded-3xl p-5 md:p-6 shadow-[0_0_25px_rgba(0,195,255,0.08)] space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="text-base md:text-lg font-extrabold text-white flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-cyan-400" />
                  <span>Daftar Kuis dari Guru (Terstruktur)</span>
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  Setiap kuis baru yang diberikan guru di kelas langsung masuk di sini.
                  Progresmu otomatis dihitung sesuai kemampuan dan nilai yang kamu capai.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAssignedFilter('all')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-all ${
                    assignedFilter === 'all'
                      ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/60'
                      : 'bg-[#0b1026]/70 text-gray-400 border-white/10'
                  }`}
                >
                  Semua ({assignedQuizzes.length})
                </button>
                <button
                  type="button"
                  onClick={() => setAssignedFilter('pending')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-all ${
                    assignedFilter === 'pending'
                      ? 'bg-amber-500/20 text-amber-200 border-amber-400/60'
                      : 'bg-[#0b1026]/70 text-gray-400 border-white/10'
                  }`}
                >
                  Belum Dikerjakan ({summary.assignedPending})
                </button>
                <button
                  type="button"
                  onClick={() => setAssignedFilter('completed')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-all ${
                    assignedFilter === 'completed'
                      ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/60'
                      : 'bg-[#0b1026]/70 text-gray-400 border-white/10'
                  }`}
                >
                  Selesai ({summary.assignedCompleted})
                </button>
              </div>
            </div>

            {visibleAssigned.length === 0 ? (
              <div className="bg-[#0b1026]/65 border border-dashed border-gray-700 rounded-2xl p-8 text-center">
                <Layers className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                <p className="text-sm font-semibold text-gray-300">
                  {assignedQuizzes.length === 0
                    ? 'Belum ada kuis dari guru di kelas yang kamu ikuti pada jenjang ini.'
                    : 'Tidak ada kuis pada status filter ini.'}
                </p>
                <Link
                  href="/Class"
                  className="inline-flex items-center gap-1.5 mt-3 px-4 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-xs font-bold text-cyan-200"
                >
                  Buka Halaman Kelas →
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {visibleAssigned.map((item) => {
                  const isDone = item.status === 'completed';
                  const displayScore = item.accuracyPercent ?? item.score ?? 0;
                  const isCrossLevel = item.quizSchoolLevel !== profile.schoolLevel;

                  return (
                    <div
                      key={item.contentId}
                      className={`bg-[#0b1026]/80 border rounded-2xl p-4 flex flex-col justify-between gap-3 transition-all ${
                        isDone
                          ? 'border-emerald-500/35'
                          : 'border-amber-500/35 hover:border-cyan-400/60'
                      }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-500/20 text-purple-200 border border-purple-400/35">
                              Jenjang {formatSchoolLevel(item.quizSchoolLevel)}
                            </span>
                            {isCrossLevel && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-200 border border-indigo-400/35">
                                Lintas Jenjang
                              </span>
                            )}
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
                              {item.subject}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-white/5 text-gray-300 border border-white/10">
                              #{item.linkedQuizCode}
                            </span>
                          </div>

                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                              isDone
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                                : 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                            }`}
                          >
                            {isDone ? 'Selesai' : 'Belum Dikerjakan'}
                          </span>
                        </div>

                        <h3 className="text-sm md:text-base font-extrabold text-white">
                          {item.linkedQuizTitle || item.title}
                        </h3>
                        <p className="text-xs text-gray-400 mt-0.5">
                          Kelas:{' '}
                          <span className="text-gray-200 font-semibold">
                            {item.className}
                          </span>{' '}
                          • Guru: {item.teacherName}
                        </p>
                      </div>

                      {isDone ? (
                        <div className="pt-3 border-t border-white/10 space-y-2">
                          {item.isGradePublished || profile.role === 'Teacher' ? (
                            <>
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-gray-300 font-medium">
                                  Capaian: {item.correctCount ?? 0}/{item.totalQuestions} soal benar
                                </span>
                                <span className="font-extrabold text-emerald-300">
                                  Skor {item.score ?? displayScore}%
                                </span>
                              </div>
                              <div className="w-full h-2 bg-[#151c36] rounded-full overflow-hidden border border-white/10">
                                <div
                                  className="h-full rounded-full bg-linear-to-r from-emerald-400 to-cyan-400 transition-all duration-500"
                                  style={{
                                    width: `${Math.min(100, item.score ?? displayScore)}%`,
                                  }}
                                />
                              </div>
                            </>
                          ) : (
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-amber-200/90 font-medium">
                                Selesai dikerjakan • Menunggu publikasi guru
                              </span>
                              <span className="font-bold text-amber-300">
                                Nilai Tersembunyi
                              </span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                          <span className="text-[11px] text-gray-400 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-amber-300" />
                            {item.dueDate
                              ? `Batas: ${item.dueDate}`
                              : `${item.totalQuestions} Soal`}
                          </span>

                          <Link
                            href={item.playUrl}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-linear-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-extrabold shadow-[0_0_12px_rgba(34,211,238,0.35)] transition-all"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>Kerjakan Sekarang</span>
                          </Link>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Bottom Bento Row: Tren Kecepatan & Ketepatan + Kalender Aktivitas */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7">
              <SpeedAccuracyTrendCard attempts={recentAttempts} />
            </div>
            <div className="lg:col-span-5">
              <ActivityCalendarCard activeDates={activeDates} />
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