'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  Ban,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Coins,
  Eye,
  FileQuestion,
  GraduationCap,
  Layers,
  Loader2,
  Lock,
  Play,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import Background from '@/app/Login/components/Background';
import DashboardNavbar from '@/app/Dashboard/components/DashboardNavbar';
import CreateQuizModal from '@/app/Dashboard/components/CreateQuizModal';
import { UserData } from '@/app/Dashboard/components/UserProfileCard';
import DeveloperBadge from '@/app/components/DeveloperBadge';
import UserAvatar from '@/app/components/UserAvatar';
import QuestionImageViewer from '@/app/components/QuestionImageViewer';
import { usePopup } from '@/app/components/PopupProvider';
import { apiClient } from '@/app/lib/api-client';
import { formatSchoolLevel } from '@/app/lib/school-level';

type AdminTab = 'users' | 'quizzes' | 'classes' | 'reset';

interface AdminOverview {
  users: {
    total: number;
    teachers: number;
    students: number;
    admins: number;
    banned: number;
  };
  quizzes: {
    total: number;
    latihan: number;
    ulangan: number;
    questions: number;
  };
  classes: {
    total: number;
    contents: number;
    submissions: number;
  };
  progressRecords: number;
}

interface AdminUserRow {
  id: string;
  username: string;
  name: string;
  email: string;
  role: string;
  schoolLevel: string;
  avatarUrl?: string | null;
  coins: number;
  isBanned: boolean;
  banReason: string | null;
  bannedAt: string | null;
  bannedUntil?: string | null;
  vulgarWarningCount?: number;
  vulgarStageWarnings?: number;
  vulgarBanStage?: number;
  lastVulgarWarningAt?: string | null;
  createdAt: string;
  _count: {
    quizzes: number;
    teacherClasses: number;
    studentClasses: number;
    submissions: number;
    progressRecords: number;
  };
}

interface InspectedUserResponse {
  passwordMasked: string;
  user: {
    id: string;
    username: string;
    name: string;
    email: string;
    role: string;
    schoolLevel: string;
    avatarUrl?: string | null;
    coins: number;
    isBanned: boolean;
    banReason: string | null;
    bannedAt: string | null;
    bannedUntil?: string | null;
    vulgarWarningCount?: number;
    vulgarStageWarnings?: number;
    vulgarBanStage?: number;
    lastVulgarWarningAt?: string | null;
    createdAt: string;
    updatedAt: string;
    achievements: {
      extraXp: number;
      dailyClaims: number;
      lastDailyClaimDate: string | null;
      quizzesCreated: number;
      gamesJoined: number;
      activeDates: string[];
      claimedChallengeIds: string[];
      redeemedItems: string[];
    } | null;
    quizzes: Array<{
      id: string;
      gameCode: string;
      title: string;
      subject: string;
      schoolLevel: string;
      mode: string;
      createdAt: string;
      _count: { questions: number };
    }>;
    teacherClasses: Array<{
      id: string;
      code: string;
      name: string;
      subject: string;
      schoolLevel: string;
      _count: { students: number; contents: number };
    }>;
    studentClasses: Array<{
      joinedAt: string;
      class: {
        id: string;
        code: string;
        name: string;
        subject: string;
        schoolLevel: string;
        teacherName: string;
      };
    }>;
    progressRecords: Array<{
      id: string;
      gameCode: string;
      quizTitle: string;
      subject: string;
      mode: string;
      correctCount: number;
      totalQuestions: number;
      score: number;
      earnedPoints: number;
      createdAt: string;
    }>;
    submissions: Array<{
      id: string;
      status: string;
      grade: number | null;
      quizCode: string | null;
      quizTitle: string | null;
      submittedAt: string;
      content: {
        id: string;
        title: string;
        type: string;
        class: { id: string; name: string };
      };
    }>;
  };
}

interface AdminQuizQuestion {
  id: string;
  orderIndex: number;
  type: string;
  prompt: string;
  imageUrl?: string | null;
  options: string[];
  correctOptionIndex: number;
  referenceKeywords: string[];
  keywordMatchMode: string;
  essaySampleAnswer: string;
  timeLimitSeconds: number;
  basePoints: number;
}

interface AdminQuizRow {
  id: string;
  gameCode: string;
  title: string;
  subject: string;
  schoolLevel: string;
  mode: string;
  authorUsername: string;
  authorName: string;
  authorRole: string;
  createdAt: string;
  questions: AdminQuizQuestion[];
  classContents: Array<{
    id: string;
    title: string;
    type: string;
    class: { id: string; name: string; code: string };
    _count: { submissions: number };
  }>;
  _count: { progressRecords: number };
}

interface AdminClassRow {
  id: string;
  code: string;
  name: string;
  subject: string;
  schoolLevel: string;
  teacherUsername: string;
  teacherName: string;
  createdAt: string;
  _count: { students: number; contents: number };
  contents: Array<{
    id: string;
    type: string;
    title: string;
    linkedQuizCode: string | null;
    dueDate: string | null;
    createdAt: string;
    _count: { submissions: number };
  }>;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D', 'E', 'F'];

function formatShortDate(iso?: string | null): string {
  if (!iso) return '-';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '-';
  return dt.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const { showSuccess, showError, showConfirm } = usePopup();

  const [currentUser, setCurrentUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [isQuizModalOpen, setIsQuizModalOpen] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('users');

  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [quizzes, setQuizzes] = useState<AdminQuizRow[]>([]);
  const [classes, setClasses] = useState<AdminClassRow[]>([]);

  // Filters
  const [userSearch, setUserSearch] = useState<string>('');
  const [quizSearch, setQuizSearch] = useState<string>('');
  const [quizModeFilter, setQuizModeFilter] = useState<
    'ALL' | 'Latihan' | 'Ulangan'
  >('ALL');
  const [expandedQuizId, setExpandedQuizId] = useState<string | null>(null);

  // Inspect User Modal
  const [inspectLoading, setInspectLoading] = useState<boolean>(false);
  const [inspectedUser, setInspectedUser] =
    useState<InspectedUserResponse | null>(null);

  // Ban Modal
  const [banTarget, setBanTarget] = useState<AdminUserRow | null>(null);
  const [banReasonInput, setBanReasonInput] = useState<string>('');
  const [banSubmitting, setBanSubmitting] = useState<boolean>(false);

  // Reset Website
  const [resetConfirmText, setResetConfirmText] = useState<string>('');
  const [resetting, setResetting] = useState<boolean>(false);

  const loadAllAdminData = useCallback(async () => {
    const [overviewData, usersData, quizzesData, classesData] =
      await Promise.all([
        apiClient.getAdminOverview(),
        apiClient.getAdminUsers(),
        apiClient.getAdminQuizzes(),
        apiClient.getAdminClasses(),
      ]);
    setOverview(overviewData as AdminOverview);
    setUsers(Array.isArray(usersData?.users) ? usersData.users : []);
    setQuizzes(Array.isArray(quizzesData?.quizzes) ? quizzesData.quizzes : []);
    setClasses(Array.isArray(classesData?.classes) ? classesData.classes : []);
  }, []);

  useEffect(() => {
    let active = true;
    const bootstrap = async () => {
      try {
        const me: UserData | null = await apiClient.getCurrentUser();
        if (!active) return;
        if (!me) {
          router.replace('/Login');
          return;
        }
        if (me.role !== 'Admin') {
          router.replace('/Dashboard');
          return;
        }
        setCurrentUser(me);

        const [overviewData, usersData, quizzesData, classesData] =
          await Promise.all([
            apiClient.getAdminOverview(),
            apiClient.getAdminUsers(),
            apiClient.getAdminQuizzes(),
            apiClient.getAdminClasses(),
          ]);
        if (!active) return;
        setOverview(overviewData as AdminOverview);
        setUsers(Array.isArray(usersData?.users) ? usersData.users : []);
        setQuizzes(
          Array.isArray(quizzesData?.quizzes) ? quizzesData.quizzes : [],
        );
        setClasses(
          Array.isArray(classesData?.classes) ? classesData.classes : [],
        );
      } catch (error) {
        console.error('Failed to load Admin Panel:', error);
        if (active) router.replace('/Dashboard');
      } finally {
        if (active) setLoading(false);
      }
    };

    void bootstrap();
    return () => {
      active = false;
    };
  }, [router]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await loadAllAdminData();
    } catch (error: unknown) {
      await showError(
        error instanceof Error ? error.message : 'Gagal memuat ulang data.',
        'Gagal Sinkronisasi',
      );
    } finally {
      setRefreshing(false);
    }
  };

  const handleInspectUser = async (username: string) => {
    setInspectLoading(true);
    setInspectedUser(null);
    try {
      const data = await apiClient.inspectAdminUser(username);
      setInspectedUser(data as InspectedUserResponse);
    } catch (error: unknown) {
      await showError(
        error instanceof Error ? error.message : 'Gagal memuat detail akun.',
        'Inspeksi Gagal',
      );
    } finally {
      setInspectLoading(false);
    }
  };

  const handleOpenBanModal = (target: AdminUserRow) => {
    if (target.role === 'Admin') return;
    if (target.isBanned) {
      void handleUnbanUser(target);
      return;
    }
    setBanTarget(target);
    setBanReasonInput('');
  };

  const handleUnbanUser = async (target: AdminUserRow) => {
    const confirmed = await showConfirm({
      title: 'Cabut Ban Akun?',
      message: `Akun ${target.name} (@${target.username}) akan diaktifkan kembali dan dapat login ke QuizRush.`,
      confirmText: 'Ya, Cabut Ban',
      cancelText: 'Batal',
    });
    if (!confirmed) return;

    try {
      const res = await apiClient.toggleAdminUserBan(target.username, false);
      await loadAllAdminData();
      if (inspectedUser?.user.username === target.username) {
        await handleInspectUser(target.username);
      }
      await showSuccess(res.message || 'Ban berhasil dicabut.', 'Akun Aktif');
    } catch (error: unknown) {
      await showError(
        error instanceof Error ? error.message : 'Gagal mencabut ban akun.',
        'Aksi Gagal',
      );
    }
  };

  const handleConfirmBan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!banTarget || banSubmitting) return;
    setBanSubmitting(true);
    try {
      const res = await apiClient.toggleAdminUserBan(
        banTarget.username,
        true,
        banReasonInput.trim() || undefined,
      );
      const bannedUsername = banTarget.username;
      setBanTarget(null);
      setBanReasonInput('');
      await loadAllAdminData();
      if (inspectedUser?.user.username === bannedUsername) {
        await handleInspectUser(bannedUsername);
      }
      await showSuccess(res.message || 'Akun berhasil di-ban.', 'Akun Di-Ban');
    } catch (error: unknown) {
      await showError(
        error instanceof Error ? error.message : 'Gagal mem-ban akun.',
        'Ban Gagal',
      );
    } finally {
      setBanSubmitting(false);
    }
  };

  const handleDeleteUser = async (target: AdminUserRow) => {
    if (target.role === 'Admin') return;
    const confirmed = await showConfirm({
      title: 'Hapus Akun Permanen?',
      message: `Akun ${target.name} (@${target.username}) beserta seluruh kuis, kelas, dan progres miliknya akan dihapus permanen.`,
      confirmText: 'Ya, Hapus Akun',
      cancelText: 'Batal',
      destructive: true,
    });
    if (!confirmed) return;

    try {
      const res = await apiClient.deleteAdminUser(target.username);
      if (inspectedUser?.user.username === target.username) {
        setInspectedUser(null);
      }
      await loadAllAdminData();
      await showSuccess(res.message || 'Akun berhasil dihapus.', 'Akun Dihapus');
    } catch (error: unknown) {
      await showError(
        error instanceof Error ? error.message : 'Gagal menghapus akun.',
        'Hapus Gagal',
      );
    }
  };

  const handleDeleteQuiz = async (quiz: AdminQuizRow) => {
    const confirmed = await showConfirm({
      title: 'Hapus Quiz & Semua Soalnya?',
      message: `Quiz "${quiz.title}" (#${quiz.gameCode}) milik ${quiz.authorName} beserta ${quiz.questions.length} soalnya akan dihapus permanen.`,
      confirmText: 'Ya, Hapus Quiz',
      cancelText: 'Batal',
      destructive: true,
    });
    if (!confirmed) return;

    try {
      const res = await apiClient.deleteAdminQuiz(quiz.id);
      await loadAllAdminData();
      await showSuccess(res.message || 'Quiz berhasil dihapus.', 'Quiz Dihapus');
    } catch (error: unknown) {
      await showError(
        error instanceof Error ? error.message : 'Gagal menghapus quiz.',
        'Hapus Gagal',
      );
    }
  };

  const handleDeleteClass = async (cls: AdminClassRow) => {
    const confirmed = await showConfirm({
      title: 'Hapus Kelas Permanen?',
      message: `Kelas "${cls.name}" (${cls.code}) beserta ${cls._count.contents} materi/tugas/ulangan di dalamnya akan dihapus permanen.`,
      confirmText: 'Ya, Hapus Kelas',
      cancelText: 'Batal',
      destructive: true,
    });
    if (!confirmed) return;

    try {
      const res = await apiClient.deleteAdminClass(cls.id);
      await loadAllAdminData();
      await showSuccess(
        res.message || 'Kelas berhasil dihapus.',
        'Kelas Dihapus',
      );
    } catch (error: unknown) {
      await showError(
        error instanceof Error ? error.message : 'Gagal menghapus kelas.',
        'Hapus Gagal',
      );
    }
  };

  const handleResetWebsite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (resetConfirmText.trim().toUpperCase() !== 'RESET QUIZRUSH') {
      await showError(
        'Ketik tepat "RESET QUIZRUSH" pada kolom konfirmasi sebelum mereset website.',
        'Konfirmasi Tidak Cocok',
      );
      return;
    }

    const confirmed = await showConfirm({
      title: 'RESET ULANG SELURUH WEBSITE?',
      message:
        'Semua akun non-Admin, seluruh Quiz, Soal, Ulangan, Kelas, Tugas, Progres, dan Transaksi Shop akan DIHAPUS PERMANEN. Hanya 2 akun Admin Developer (Admin Kausar & Admin Sam) yang dipertahankan.',
      confirmText: 'YA, RESET SEKARANG',
      cancelText: 'Batal',
      destructive: true,
    });
    if (!confirmed) return;

    setResetting(true);
    try {
      const res = await apiClient.resetWebsite(resetConfirmText.trim());
      setResetConfirmText('');
      setInspectedUser(null);
      await loadAllAdminData();
      await showSuccess(
        res.message || 'Website berhasil direset ulang.',
        'Reset Website Selesai',
      );
    } catch (error: unknown) {
      await showError(
        error instanceof Error ? error.message : 'Gagal mereset website.',
        'Reset Gagal',
      );
    } finally {
      setResetting(false);
    }
  };

  if (loading || !currentUser) {
    return (
      <div className="relative min-h-screen w-full bg-[#112A46] text-[#F2F6FB] flex flex-col items-center justify-center">
        <Background />
        <div className="relative z-10 flex flex-col items-center gap-3">
          <Loader2 className="w-10 h-10 text-[#C4D2E1] animate-spin" />
          <p className="text-sm text-[#E1E8F0] font-medium tracking-wide">
            Memverifikasi otoritas Admin Developer...
          </p>
        </div>
      </div>
    );
  }

  const normalizedUserSearch = userSearch.trim().toLowerCase();
  const filteredUsers = normalizedUserSearch
    ? users.filter(
        (u) =>
          u.username.toLowerCase().includes(normalizedUserSearch) ||
          u.name.toLowerCase().includes(normalizedUserSearch) ||
          u.email.toLowerCase().includes(normalizedUserSearch) ||
          u.role.toLowerCase().includes(normalizedUserSearch),
      )
    : users;

  const normalizedQuizSearch = quizSearch.trim().toLowerCase();
  const filteredQuizzes = quizzes.filter((q) => {
    if (quizModeFilter !== 'ALL' && q.mode !== quizModeFilter) return false;
    if (!normalizedQuizSearch) return true;
    return (
      q.title.toLowerCase().includes(normalizedQuizSearch) ||
      q.subject.toLowerCase().includes(normalizedQuizSearch) ||
      q.gameCode.toLowerCase().includes(normalizedQuizSearch) ||
      q.authorName.toLowerCase().includes(normalizedQuizSearch) ||
      q.authorUsername.toLowerCase().includes(normalizedQuizSearch)
    );
  });

  return (
    <div className="relative min-h-screen w-full bg-[#112A46] text-[#F2F6FB] overflow-x-hidden">
      <Background />

      <div className="relative z-10 flex flex-col min-h-screen">
        <DashboardNavbar
          role={currentUser.role}
          onOpenCreateQuiz={() => setIsQuizModalOpen(true)}
        />

        <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 md:px-7 py-6 space-y-6">
          {/* HERO HEADER ADMIN DEVELOPER */}
          <section className="rounded-2xl qr-card p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#112A46] text-[11px] font-bold uppercase tracking-wider text-[#F2F6FB]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#C4D2E1]" />
                  Developer Control Center
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-[10px] font-semibold text-emerald-800">
                  <Lock className="w-3 h-3" />
                  Privasi Password Aktif
                </span>
              </div>

              <h1 className="font-heading text-2xl md:text-3xl font-bold tracking-tight text-[#0A1B2E] flex flex-wrap items-center gap-2.5">
                <span>{currentUser.name}</span>
                <DeveloperBadge />
              </h1>
              <p className="text-xs md:text-sm text-[#34506D]">
                Otoritas penuh pengembang QuizRush (@{currentUser.username}) —
                inspeksi seluruh akun (password terenkripsi &amp; disembunyikan),
                kelola data Quiz, Soal &amp; Ulangan, ban akun, hingga reset
                ulang website.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#557392] hover:bg-[#34506D] text-xs font-bold text-[#F2F6FB] transition-colors cursor-pointer disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
                />
                <span>{refreshing ? 'Menyinkronkan...' : 'Segarkan Data'}</span>
              </button>

              <Link
                href="/Dashboard"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#E1E8F0] hover:bg-[#C4D2E1] border border-[#C4D2E1] text-xs font-bold text-[#0A1B2E] transition-colors"
              >
                <span>Kembali ke Beranda</span>
              </Link>
            </div>
          </section>

          {/* OVERVIEW 4 KPI CARDS */}
          {overview && (
            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="rounded-2xl qr-card p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-[#34506D]">
                    Total Akun Terdaftar
                  </span>
                  <div className="p-2 rounded-xl bg-[#E1E8F0] text-[#112A46]">
                    <Users className="w-4 h-4" />
                  </div>
                </div>
                <p className="font-mono-num text-3xl font-bold text-[#0A1B2E]">
                  {overview.users.total}
                </p>
                <p className="text-[11px] text-[#557392] mt-1.5 font-mono-num">
                  {overview.users.admins} Admin • {overview.users.teachers} Guru
                  • {overview.users.students} Siswa
                  {overview.users.banned > 0 && (
                    <span className="text-rose-700 font-bold">
                      {' '}
                      • {overview.users.banned} Banned
                    </span>
                  )}
                </p>
              </div>

              <div className="rounded-2xl qr-card p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-[#34506D]">
                    Data Quiz &amp; Bank Soal
                  </span>
                  <div className="p-2 rounded-xl bg-[#E1E8F0] text-[#112A46]">
                    <FileQuestion className="w-4 h-4" />
                  </div>
                </div>
                <p className="font-mono-num text-3xl font-bold text-[#0A1B2E]">
                  {overview.quizzes.total}
                </p>
                <p className="text-[11px] text-[#557392] mt-1.5 font-mono-num">
                  {overview.quizzes.latihan} Latihan •{' '}
                  {overview.quizzes.ulangan} Ulangan •{' '}
                  <span className="text-[#112A46] font-bold">
                    {overview.quizzes.questions} Butir Soal
                  </span>
                </p>
              </div>

              <div className="rounded-2xl qr-card p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-[#34506D]">
                    Ruang Kelas &amp; Tugas
                  </span>
                  <div className="p-2 rounded-xl bg-[#E1E8F0] text-[#112A46]">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                </div>
                <p className="font-mono-num text-3xl font-bold text-[#0A1B2E]">
                  {overview.classes.total}
                </p>
                <p className="text-[11px] text-[#557392] mt-1.5 font-mono-num">
                  {overview.classes.contents} Konten Kelas •{' '}
                  {overview.classes.submissions} Pengumpulan
                </p>
              </div>

              <div className="rounded-2xl qr-card p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-[#34506D]">
                    Total Sesi Pengerjaan
                  </span>
                  <div className="p-2 rounded-xl bg-[#E1E8F0] text-[#112A46]">
                    <Layers className="w-4 h-4" />
                  </div>
                </div>
                <p className="font-mono-num text-3xl font-bold text-[#0A1B2E]">
                  {overview.progressRecords}
                </p>
                <p className="text-[11px] text-[#557392] mt-1.5">
                  Rekaman nilai kuis &amp; ulangan tersimpan
                </p>
              </div>
            </section>
          )}

          {/* TAB NAVIGATION */}
          <div className="flex flex-wrap items-center gap-2 qr-card p-2 rounded-2xl">
            <button
              type="button"
              onClick={() => setActiveTab('users')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'users'
                  ? 'bg-[#112A46] text-[#F2F6FB]'
                  : 'text-[#34506D] hover:bg-[#E1E8F0] hover:text-[#0A1B2E]'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Kelola Akun ({users.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('quizzes')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'quizzes'
                  ? 'bg-[#112A46] text-[#F2F6FB]'
                  : 'text-[#34506D] hover:bg-[#E1E8F0] hover:text-[#0A1B2E]'
              }`}
            >
              <FileQuestion className="w-4 h-4" />
              <span>Data Quiz, Soal &amp; Ulangan ({quizzes.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('classes')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'classes'
                  ? 'bg-[#557392] text-[#F2F6FB]'
                  : 'text-[#34506D] hover:bg-[#E1E8F0] hover:text-[#0A1B2E]'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>Kelas &amp; Konten ({classes.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('reset')}
              className={`ml-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'reset'
                  ? 'bg-rose-600 text-white'
                  : 'text-rose-700 hover:bg-rose-50 border border-rose-300'
              }`}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Website</span>
            </button>
          </div>

          {/* =====================================================
              TAB 1: KELOLA AKUN (PASSWORD DISEMBUNYIKAN + BAN)
             ===================================================== */}
          {activeTab === 'users' && (
            <section className="rounded-2xl qr-card p-5 md:p-6 space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading text-lg font-bold text-[#0A1B2E]">
                    Daftar Seluruh Akun Pengguna
                  </h2>
                  <p className="text-xs text-[#34506D]">
                    Klik <strong>Inspeksi</strong> untuk melihat seluruh data
                    akun, kuis, kelas, dan nilai. Demi privasi, password tidak
                    pernah ditampilkan.
                  </p>
                </div>

                <div className="relative w-full md:w-80">
                  <Search className="w-4 h-4 text-[#557392] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Cari nama, username, email, role..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#C4D2E1] focus:border-[#557392] text-xs text-[#0A1B2E] placeholder-[#7A8CA6] focus:outline-none"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[820px]">
                  <thead>
                    <tr className="border-b border-[#C4D2E1] text-[11px] font-extrabold uppercase tracking-wider text-[#34506D] bg-[#E1E8F0]">
                      <th className="py-3 px-3 rounded-tl-xl">Pengguna</th>
                      <th className="py-3 px-3">Role &amp; Jenjang</th>
                      <th className="py-3 px-3">Password</th>
                      <th className="py-3 px-3">Aktivitas</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3 text-right rounded-tr-xl">Aksi Admin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#C4D2E1] text-xs">
                    {filteredUsers.map((u) => {
                      const isAdminRow = u.role === 'Admin';
                      return (
                        <tr
                          key={u.id}
                          className={`hover:bg-[#E1E8F0]/60 transition-colors ${
                            u.isBanned ? 'bg-rose-50/70' : ''
                          }`}
                        >
                          <td className="py-3.5 px-3">
                            <div className="flex items-center gap-2.5">
                              <UserAvatar
                                avatarUrl={u.avatarUrl}
                                name={u.name}
                                size="xs"
                              />
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="font-extrabold text-[#0A1B2E]">
                                    {u.name}
                                  </span>
                                  {isAdminRow && <DeveloperBadge compact />}
                                </div>
                                <p className="text-[11px] font-mono text-[#112A46]">
                                  @{u.username}
                                </p>
                                <p className="text-[10px] text-[#557392]">
                                  {u.email}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-3">
                            <div className="flex flex-col gap-1 items-start">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                                  isAdminRow
                                    ? 'bg-[#112A46] text-[#F2F6FB] border-[#112A46]'
                                    : u.role === 'Teacher'
                                    ? 'bg-amber-50 text-amber-800 border-amber-300'
                                    : 'bg-[#E1E8F0] text-[#112A46] border-[#C4D2E1]'
                                }`}
                              >
                                {isAdminRow ? 'Admin Developer' : u.role}
                              </span>
                              <span className="text-[10px] text-[#34506D]">
                                Jenjang {formatSchoolLevel(u.schoolLevel)} •{' '}
                                {u.coins.toLocaleString('id-ID')} Koin
                              </span>
                            </div>
                          </td>

                          <td className="py-3.5 px-3">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#E1E8F0] border border-[#C4D2E1] text-[10px] text-[#34506D] font-mono">
                              <Lock className="w-3 h-3 text-emerald-700" />
                              •••••••• (Privasi)
                            </span>
                          </td>

                          <td className="py-3.5 px-3 text-[11px] text-[#0A1B2E]">
                            <div>
                              {u._count.quizzes} Quiz •{' '}
                              {u._count.teacherClasses +
                                u._count.studentClasses}{' '}
                              Kelas
                            </div>
                            <div className="text-[10px] text-[#557392]">
                              {u._count.progressRecords} Sesi •{' '}
                              {u._count.submissions} Tugas
                            </div>
                          </td>

                          <td className="py-3.5 px-3">
                            {u.isBanned ? (
                              <div className="space-y-0.5">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 border border-rose-300 text-rose-800 text-[10px] font-black">
                                  <Ban className="w-3 h-3" />
                                  {u.bannedUntil ? 'BANNED SEMENTARA' : 'BANNED PERMANEN'}
                                </span>
                                {u.bannedUntil && (
                                  <p className="text-[10px] text-amber-800 font-semibold">
                                    Hingga {formatShortDate(u.bannedUntil)}
                                  </p>
                                )}
                                {u.banReason && (
                                  <p className="text-[10px] text-rose-700 max-w-[180px] truncate">
                                    {u.banReason}
                                  </p>
                                )}
                              </div>
                            ) : (
                              <div className="space-y-0.5">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-[10px] font-bold">
                                  <CheckCircle2 className="w-3 h-3" />
                                  Aktif
                                </span>
                                {(u.vulgarWarningCount ?? 0) > 0 && (
                                  <p className="text-[10px] text-amber-800 font-semibold">
                                    ⚠ {u.vulgarWarningCount}x Peringatan Vulgar
                                  </p>
                                )}
                              </div>
                            )}
                          </td>

                          <td className="py-3.5 px-3">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleInspectUser(u.username)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] text-[11px] font-bold transition-all cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Inspeksi</span>
                              </button>

                              {!isAdminRow && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleOpenBanModal(u)}
                                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition-all cursor-pointer ${
                                      u.isBanned
                                        ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-emerald-800'
                                        : 'bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-800'
                                    }`}
                                  >
                                    <Ban className="w-3.5 h-3.5" />
                                    <span>{u.isBanned ? 'Unban' : 'Ban'}</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleDeleteUser(u)}
                                    title="Hapus akun permanen"
                                    className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-700 transition-all cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}

                    {filteredUsers.length === 0 && (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-10 text-center text-sm text-[#557392]"
                        >
                          Tidak ada akun yang cocok dengan pencarian &ldquo;
                          {userSearch}&rdquo;.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* =====================================================
              TAB 2: DATA QUIZ, SOAL & ULANGAN
             ===================================================== */}
          {activeTab === 'quizzes' && (
            <section className="rounded-3xl qr-card p-5 md:p-6 space-y-5">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-black text-[#0A1B2E]">
                    Seluruh Data Quiz, Bank Soal &amp; Ulangan
                  </h2>
                  <p className="text-xs text-[#34506D]">
                    Buka detail soal untuk memeriksa pertanyaan, opsi pilihan
                    ganda, kunci jawaban, dan kata kunci esai.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1 bg-[#E1E8F0] p-1 rounded-xl border border-[#C4D2E1]">
                    {(['ALL', 'Latihan', 'Ulangan'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setQuizModeFilter(m)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                          quizModeFilter === m
                            ? 'bg-[#112A46] text-[#F2F6FB]'
                            : 'text-[#34506D] hover:text-[#0A1B2E]'
                        }`}
                      >
                        {m === 'ALL' ? 'Semua' : m}
                      </button>
                    ))}
                  </div>

                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 text-[#557392] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={quizSearch}
                      onChange={(e) => setQuizSearch(e.target.value)}
                      placeholder="Cari judul, mapel, kode, pembuat..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#C4D2E1] focus:border-[#557392] text-xs text-[#0A1B2E] placeholder-[#7A8CA6] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {filteredQuizzes.map((quiz) => {
                  const isExpanded = expandedQuizId === quiz.id;
                  const isUlangan = quiz.mode === 'Ulangan';

                  return (
                    <div
                      key={quiz.id}
                      className="rounded-2xl bg-[#E1E8F0] border border-[#C4D2E1] overflow-hidden"
                    >
                      <div className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black border ${
                                isUlangan
                                  ? 'bg-[#112A46] text-[#F2F6FB] border-[#112A46]'
                                  : 'bg-[#557392] text-[#F2F6FB] border-[#557392]'
                              }`}
                            >
                              {isUlangan ? (
                                <ClipboardCheck className="w-3 h-3" />
                              ) : (
                                <BookOpen className="w-3 h-3" />
                              )}
                              {quiz.mode}
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-white border border-[#C4D2E1] font-mono text-[10px] text-[#112A46] font-bold">
                              #{quiz.gameCode}
                            </span>
                            <span className="text-[11px] text-[#34506D]">
                              {quiz.subject} •{' '}
                              {formatSchoolLevel(quiz.schoolLevel)}
                            </span>
                          </div>

                          <h3 className="text-sm md:text-base font-extrabold text-[#0A1B2E]">
                            {quiz.title}
                          </h3>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#34506D]">
                            <span className="inline-flex items-center gap-1">
                              Pembuat:{' '}
                              <strong className="text-[#0A1B2E]">
                                {quiz.authorName}
                              </strong>{' '}
                              (@{quiz.authorUsername})
                              {quiz.authorRole === 'Admin' && (
                                <DeveloperBadge compact />
                              )}
                            </span>
                            <span>• {quiz.questions.length} Soal</span>
                            <span>
                              • {quiz._count.progressRecords}x Dimainkan
                            </span>
                            <span>• Dibuat {formatShortDate(quiz.createdAt)}</span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <Link
                            href={`/Play/${quiz.gameCode}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-[#F2F6FB] border border-[#C4D2E1] text-[#112A46] text-xs font-bold transition-all"
                          >
                            <Play className="w-3.5 h-3.5" />
                            <span>Buka</span>
                          </Link>

                          <button
                            type="button"
                            onClick={() =>
                              setExpandedQuizId(isExpanded ? null : quiz.id)
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] text-xs font-bold transition-all cursor-pointer"
                          >
                            <span>
                              {isExpanded
                                ? 'Tutup Soal'
                                : `Lihat ${quiz.questions.length} Soal`}
                            </span>
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteQuiz(quiz)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-700 text-xs font-bold transition-all cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="border-t border-[#C4D2E1] bg-white p-4 space-y-3">
                          {quiz.classContents.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-[#C4D2E1] text-[11px]">
                              <span className="font-bold text-emerald-800">
                                Tertaut di Kelas:
                              </span>
                              {quiz.classContents.map((cc) => (
                                <Link
                                  key={cc.id}
                                  href={`/Class/${cc.class.id}`}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-800 hover:bg-emerald-100"
                                >
                                  {cc.class.name} ({cc.type}: {cc.title} •{' '}
                                  {cc._count.submissions} pengumpulan)
                                </Link>
                              ))}
                            </div>
                          )}

                          {quiz.questions.length === 0 ? (
                            <p className="text-xs text-[#557392] italic">
                              Belum ada butir soal pada kuis ini.
                            </p>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {quiz.questions.map((q, idx) => (
                                <div
                                  key={q.id}
                                  className="rounded-xl bg-[#F2F6FB] border border-[#C4D2E1] p-3.5 space-y-2"
                                >
                                  <div className="flex items-center justify-between gap-2 text-[10px]">
                                    <span className="px-2 py-0.5 rounded bg-[#112A46] text-[#F2F6FB] font-black">
                                      Soal #{idx + 1} • {q.type}
                                    </span>
                                    <span className="text-[#557392]">
                                      {q.timeLimitSeconds}d • {q.basePoints} poin
                                    </span>
                                  </div>

                                  <p className="text-xs font-bold text-[#0A1B2E] leading-relaxed">
                                    {q.prompt}
                                  </p>

                                  {q.imageUrl && (
                                    <QuestionImageViewer
                                      imageUrl={q.imageUrl}
                                      alt={`Gambar Soal #${idx + 1}`}
                                      compact
                                    />
                                  )}

                                  {q.type === 'PG' ? (
                                    <div className="space-y-1 pt-1">
                                      {q.options.map((opt, oIdx) => {
                                        const isCorrect =
                                          oIdx === q.correctOptionIndex;
                                        return (
                                          <div
                                            key={oIdx}
                                            className={`px-2.5 py-1.5 rounded-lg text-[11px] flex items-center justify-between gap-2 border ${
                                              isCorrect
                                                ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold'
                                                : 'bg-white border-[#C4D2E1] text-[#34506D]'
                                            }`}
                                          >
                                            <span>
                                              {OPTION_LABELS[oIdx] || oIdx + 1}.{' '}
                                              {opt}
                                            </span>
                                            {isCorrect && (
                                              <span className="text-[9px] uppercase font-black text-emerald-700 shrink-0">
                                                Kunci ✓
                                              </span>
                                            )}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  ) : (
                                    <div className="space-y-1.5 pt-1 text-[11px]">
                                      <div className="px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-900">
                                        <span className="font-bold">
                                          Kata Kunci ({q.keywordMatchMode}):{' '}
                                        </span>
                                        {q.referenceKeywords.length > 0
                                          ? q.referenceKeywords.join(', ')
                                          : '-'}
                                      </div>
                                      {q.essaySampleAnswer && (
                                        <div className="px-2.5 py-1.5 rounded-lg bg-white border border-[#C4D2E1] text-[#34506D]">
                                          <span className="font-bold text-[#112A46]">
                                            Contoh Jawaban:{' '}
                                          </span>
                                          {q.essaySampleAnswer}
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

                {filteredQuizzes.length === 0 && (
                  <div className="py-12 text-center text-sm text-[#557392]">
                    Belum ada data quiz atau ulangan yang sesuai filter.
                  </div>
                )}
              </div>
            </section>
          )}

          {/* =====================================================
              TAB 3: KELAS & ULANGAN KELAS
             ===================================================== */}
          {activeTab === 'classes' && (
            <section className="rounded-3xl qr-card p-5 md:p-6 space-y-4">
              <div>
                <h2 className="text-lg font-black text-[#0A1B2E]">
                  Daftar Seluruh Kelas, Tugas &amp; Ulangan
                </h2>
                <p className="text-xs text-[#34506D]">
                  Pantau kelas yang dibuat guru, konten materi/ulangan, jumlah
                  pengumpulan siswa, atau hapus kelas jika diperlukan.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {classes.map((cls) => (
                  <div
                    key={cls.id}
                    className="rounded-2xl bg-[#E1E8F0] border border-[#C4D2E1] p-4 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-[#112A46] text-[#F2F6FB] font-mono text-[10px] font-black">
                              {cls.code}
                            </span>
                            <span className="text-[11px] text-[#34506D]">
                              {cls.subject} •{' '}
                              {formatSchoolLevel(cls.schoolLevel)}
                            </span>
                          </div>
                          <h3 className="text-base font-extrabold text-[#0A1B2E] mt-1">
                            {cls.name}
                          </h3>
                          <p className="text-[11px] text-[#34506D]">
                            Pengajar:{' '}
                            <strong className="text-[#0A1B2E]">
                              {cls.teacherName}
                            </strong>{' '}
                            (@{cls.teacherUsername}) • {cls._count.students}{' '}
                            Siswa • {cls._count.contents} Konten
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <Link
                            href={`/Class/${cls.id}`}
                            className="px-2.5 py-1.5 rounded-lg bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] text-[11px] font-bold"
                          >
                            Buka
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDeleteClass(cls)}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-700 cursor-pointer"
                            title="Hapus kelas"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {cls.contents.length > 0 && (
                        <div className="pt-2 border-t border-[#C4D2E1] space-y-1.5 max-h-48 overflow-y-auto pr-1">
                          {cls.contents.map((c) => (
                            <div
                              key={c.id}
                              className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white border border-[#C4D2E1] text-[11px]"
                            >
                              <div className="min-w-0 flex items-center gap-2">
                                <span className="px-1.5 py-0.5 rounded bg-[#112A46] text-[#F2F6FB] text-[9px] font-black uppercase shrink-0">
                                  {c.type}
                                </span>
                                <span className="text-[#0A1B2E] font-semibold truncate">
                                  {c.title}
                                </span>
                                {c.linkedQuizCode && (
                                  <span className="font-mono text-[10px] text-[#557392] shrink-0">
                                    #{c.linkedQuizCode}
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] text-[#557392] shrink-0">
                                {c._count.submissions} submisi
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {classes.length === 0 && (
                  <div className="col-span-full py-12 text-center text-sm text-[#557392]">
                    Belum ada kelas yang terdaftar.
                  </div>
                )}
              </div>
            </section>
          )}

          {/* =====================================================
              TAB 4: RESET ULANG WEBSITE (DANGER ZONE)
             ===================================================== */}
          {activeTab === 'reset' && (
            <section className="rounded-3xl bg-[#F2F6FB] border-2 border-rose-400 p-6 md:p-8 shadow-lg space-y-6 text-[#0A1B2E]">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-2xl bg-rose-100 border border-rose-300 text-rose-700 shrink-0">
                  <ShieldAlert className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-xl font-black text-rose-900">
                    Zona Berbahaya — Reset Ulang Website
                  </h2>
                  <p className="text-xs md:text-sm text-[#34506D] leading-relaxed">
                    Tindakan ini akan mengosongkan seluruh data operasional
                    QuizRush kembali ke kondisi awal bersih. Tindakan tidak
                    dapat dibatalkan setelah dijalankan.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="rounded-2xl bg-rose-50 border border-rose-300 p-4 space-y-2">
                  <h3 className="font-black text-rose-900 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    Data yang Akan Dihapus Permanen:
                  </h3>
                  <ul className="list-disc list-inside text-rose-800 space-y-1">
                    <li>Seluruh akun Student &amp; Teacher</li>
                    <li>Seluruh Quiz Latihan, Ulangan &amp; Bank Soal</li>
                    <li>
                      Seluruh Ruang Kelas, Materi, Tugas, Lampiran &amp; Submisi
                    </li>
                    <li>
                      Seluruh Riwayat Progres, Tantangan Harian &amp; Transaksi
                      Shop
                    </li>
                    <li>Reset saldo Koin &amp; XP akun Admin kembali ke 0</li>
                  </ul>
                </div>

                <div className="rounded-2xl bg-emerald-50 border border-emerald-300 p-4 space-y-2">
                  <h3 className="font-black text-emerald-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Data yang Tetap Dipertahankan:
                  </h3>
                  <ul className="list-disc list-inside text-emerald-800 space-y-1">
                    <li>
                      Akun Developer <strong>Admin Kausar</strong> (Muhammad
                      Kausar)
                    </li>
                    <li>
                      Akun Developer <strong>Admin Sam</strong> (Samuel
                      Georgiou)
                    </li>
                    <li>Konfigurasi sistem &amp; katalog item QuizRush Shop</li>
                  </ul>
                </div>
              </div>

              <form
                onSubmit={handleResetWebsite}
                className="rounded-2xl bg-[#E1E8F0] border border-[#C4D2E1] p-5 space-y-4 max-w-xl"
              >
                <div>
                  <label className="block text-xs font-bold text-[#0A1B2E] mb-1.5">
                    Ketik <span className="font-mono text-rose-700">RESET QUIZRUSH</span>{' '}
                    untuk mengonfirmasi:
                  </label>
                  <input
                    type="text"
                    value={resetConfirmText}
                    onChange={(e) => setResetConfirmText(e.target.value)}
                    placeholder="RESET QUIZRUSH"
                    className="w-full px-4 py-3 rounded-xl bg-white border border-rose-300 focus:border-rose-500 text-sm font-mono text-[#0A1B2E] placeholder-[#7A8CA6] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={
                    resetting ||
                    resetConfirmText.trim().toUpperCase() !== 'RESET QUIZRUSH'
                  }
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-black tracking-wide transition-all cursor-pointer"
                >
                  {resetting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <RotateCcw className="w-4 h-4" />
                  )}
                  <span>
                    {resetting
                      ? 'Mereset Website...'
                      : 'Jalankan Reset Ulang Website'}
                  </span>
                </button>
              </form>
            </section>
          )}
        </main>
      </div>

      {/* =====================================================
          MODAL INSPEKSI AKUN (PASSWORD DISEMBUNYIKAN)
         ===================================================== */}
      {(inspectLoading || inspectedUser) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A1B2E]/75 backdrop-blur-sm">
          <div className="relative w-full max-w-3xl max-h-[88vh] overflow-y-auto bg-[#F2F6FB] border border-[#C4D2E1] rounded-3xl p-6 shadow-2xl shadow-[#0A1B2E]/50 text-[#0A1B2E] space-y-5">
            <button
              type="button"
              onClick={() => {
                setInspectedUser(null);
                setInspectLoading(false);
              }}
              className="absolute top-4 right-4 p-2 rounded-full bg-[#E1E8F0] hover:bg-[#C4D2E1] text-[#34506D] hover:text-[#0A1B2E] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {inspectLoading || !inspectedUser ? (
              <div className="py-16 flex flex-col items-center gap-3">
                <Loader2 className="w-8 h-8 text-[#557392] animate-spin" />
                <p className="text-xs text-[#34506D]">
                  Memuat seluruh data akun...
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3.5 pr-8">
                  <UserAvatar
                    avatarUrl={inspectedUser.user.avatarUrl}
                    name={inspectedUser.user.name}
                    size="md"
                  />
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-xl font-black text-[#0A1B2E]">
                        {inspectedUser.user.name}
                      </h3>
                      {inspectedUser.user.role === 'Admin' && (
                        <DeveloperBadge />
                      )}
                      {inspectedUser.user.isBanned && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-50 border border-rose-300 text-rose-800 text-[10px] font-black">
                          BANNED
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-mono text-[#557392]">
                      @{inspectedUser.user.username} • {inspectedUser.user.email}
                    </p>
                  </div>
                </div>

                {/* Info Ringkas + Privasi Password */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  <div className="rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] p-3">
                    <p className="text-[10px] text-[#34506D]">Role &amp; Jenjang</p>
                    <p className="font-extrabold text-[#0A1B2E] mt-0.5">
                      {inspectedUser.user.role} •{' '}
                      {formatSchoolLevel(inspectedUser.user.schoolLevel)}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] p-3">
                    <p className="text-[10px] text-[#34506D]">Saldo Koin &amp; XP</p>
                    <p className="font-extrabold text-amber-700 mt-0.5 flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5" />
                      {inspectedUser.user.coins.toLocaleString('id-ID')} •{' '}
                      {inspectedUser.user.achievements?.extraXp ?? 0} XP
                    </p>
                  </div>

                  <div className="rounded-xl bg-emerald-50 border border-emerald-300 p-3 sm:col-span-2">
                    <p className="text-[10px] text-emerald-800 flex items-center gap-1 font-bold">
                      <Lock className="w-3 h-3" />
                      Password Akun (Privasi Terlindungi)
                    </p>
                    <p className="font-mono text-[11px] text-[#0A1B2E] mt-0.5">
                      {inspectedUser.passwordMasked}
                    </p>
                  </div>
                </div>

                {inspectedUser.user.isBanned && (
                  <div className="rounded-xl bg-rose-50 border border-rose-300 p-3 text-xs text-rose-800 space-y-1">
                    <div>
                      <strong>Alasan Ban:</strong>{' '}
                      {inspectedUser.user.banReason || '-'} (Sejak{' '}
                      {formatShortDate(inspectedUser.user.bannedAt)})
                    </div>
                    <div>
                      <strong>Durasi Ban:</strong>{' '}
                      {inspectedUser.user.bannedUntil
                        ? `Hingga ${formatShortDate(inspectedUser.user.bannedUntil)}`
                        : 'Permanen'}
                    </div>
                  </div>
                )}

                {(inspectedUser.user.vulgarWarningCount ?? 0) > 0 && (
                  <div className="rounded-xl bg-amber-50 border border-amber-300 p-3 text-xs text-amber-900">
                    <strong>Riwayat Moderasi Vulgar:</strong>{' '}
                    {inspectedUser.user.vulgarWarningCount}x total peringatan • Tahap Ban:{' '}
                    {inspectedUser.user.vulgarBanStage === 0
                      ? 'Belum pernah auto-ban'
                      : inspectedUser.user.vulgarBanStage === 1
                      ? 'Pernah Ban 1 Bulan'
                      : inspectedUser.user.vulgarBanStage === 2
                      ? 'Pernah Ban 1 Tahun'
                      : 'Ban Permanen'}
                  </div>
                )}

                {/* Quiz yang Dibuat */}
                <div className="space-y-2">
                  <h4 className="text-xs font-black uppercase tracking-wider text-[#112A46]">
                    Quiz yang Dibuat ({inspectedUser.user.quizzes.length})
                  </h4>
                  {inspectedUser.user.quizzes.length === 0 ? (
                    <p className="text-xs text-[#557392]">
                      Belum membuat quiz.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {inspectedUser.user.quizzes.map((q) => (
                        <Link
                          key={q.id}
                          href={`/Play/${q.gameCode}`}
                          className="p-3 rounded-xl bg-[#E1E8F0] hover:bg-white border border-[#C4D2E1] flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-[#0A1B2E] truncate">
                              {q.title}
                            </p>
                            <p className="text-[10px] text-[#34506D]">
                              {q.mode} • {q.subject} • {q._count.questions} soal
                            </p>
                          </div>
                          <span className="font-mono text-[10px] text-[#112A46] font-bold shrink-0">
                            #{q.gameCode}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {/* Riwayat Progres Terbaru */}
                <div className="space-y-2">
                  <h4 className="text-xs font-black uppercase tracking-wider text-[#112A46]">
                    Riwayat Pengerjaan Terbaru (
                    {inspectedUser.user.progressRecords.length})
                  </h4>
                  {inspectedUser.user.progressRecords.length === 0 ? (
                    <p className="text-xs text-[#557392]">
                      Belum ada riwayat pengerjaan kuis.
                    </p>
                  ) : (
                    <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                      {inspectedUser.user.progressRecords.map((p) => (
                        <div
                          key={p.id}
                          className="px-3 py-2 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-[#0A1B2E] truncate">
                              {p.quizTitle}
                            </p>
                            <p className="text-[10px] text-[#34506D]">
                              {p.mode} • {p.subject} • {p.correctCount}/
                              {p.totalQuestions} benar •{' '}
                              {formatShortDate(p.createdAt)}
                            </p>
                          </div>
                          <span className="px-2 py-0.5 rounded-lg bg-[#112A46] text-[#F2F6FB] font-black text-[11px] shrink-0">
                            Skor {p.score}%
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Submisi Tugas / Ulangan */}
                <div className="space-y-2">
                  <h4 className="text-xs font-black uppercase tracking-wider text-emerald-800">
                    Submisi Tugas &amp; Ulangan (
                    {inspectedUser.user.submissions.length})
                  </h4>
                  {inspectedUser.user.submissions.length === 0 ? (
                    <p className="text-xs text-[#557392]">
                      Belum ada pengumpulan tugas/ulangan kelas.
                    </p>
                  ) : (
                    <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                      {inspectedUser.user.submissions.map((s) => (
                        <div
                          key={s.id}
                          className="px-3 py-2 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-[#0A1B2E] truncate">
                              {s.content.title} ({s.content.class.name})
                            </p>
                            <p className="text-[10px] text-[#34506D]">
                              {s.content.type} • Status: {s.status} •{' '}
                              {formatShortDate(s.submittedAt)}
                            </p>
                          </div>
                          <span className="px-2 py-0.5 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-800 font-black text-[11px] shrink-0">
                            Nilai: {s.grade !== null ? s.grade : 'Belum dinilai'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* =====================================================
          MODAL BAN AKUN
         ===================================================== */}
      {banTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A1B2E]/75 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-[#F2F6FB] border border-[#C4D2E1] rounded-3xl p-6 shadow-2xl shadow-[#0A1B2E]/50 text-[#0A1B2E] space-y-4">
            <button
              type="button"
              onClick={() => setBanTarget(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-[#E1E8F0] hover:bg-[#C4D2E1] text-[#34506D] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-amber-100 border border-amber-300 text-amber-800">
                <Ban className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-[#0A1B2E]">Ban Akun</h3>
                <p className="text-xs text-[#34506D]">
                  {banTarget.name} (@{banTarget.username})
                </p>
              </div>
            </div>

            <form onSubmit={handleConfirmBan} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#34506D] mb-1.5">
                  Alasan Pemblokiran (Opsional)
                </label>
                <textarea
                  rows={3}
                  value={banReasonInput}
                  onChange={(e) => setBanReasonInput(e.target.value)}
                  placeholder="Contoh: Kecurangan ulangan / spam kuis..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#C4D2E1] focus:border-[#557392] text-xs text-[#0A1B2E] placeholder-[#7A8CA6] focus:outline-none resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setBanTarget(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-[#34506D] hover:text-[#0A1B2E] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={banSubmitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black cursor-pointer disabled:opacity-60"
                >
                  {banSubmitting && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                  <span>Konfirmasi Ban</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <CreateQuizModal
        isOpen={isQuizModalOpen}
        onClose={() => setIsQuizModalOpen(false)}
        user={currentUser}
      />
    </div>
  );
}
