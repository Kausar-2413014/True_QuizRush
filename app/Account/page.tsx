'use client';

import React, { useEffect, useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  BookOpen,
  Camera,
  Check,
  ClipboardCheck,
  Copy,
  GraduationCap,
  Hash,
  Loader2,
  Play,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  UserCog,
} from 'lucide-react';
import Background from '@/app/Login/components/Background';
import DashboardNavbar from '@/app/Dashboard/components/DashboardNavbar';
import { UserData } from '@/app/Dashboard/components/UserProfileCard';
import CreateQuizModal from '@/app/Dashboard/components/CreateQuizModal';
import { CreatedQuizRecord } from '@/app/Createquiz/types';
import DeveloperBadge from '@/app/components/DeveloperBadge';
import UserAvatar from '@/app/components/UserAvatar';
import AvatarPickerModal from './components/AvatarPickerModal';
import { apiClient } from '@/app/lib/api-client';
import { usePopup } from '@/app/components/PopupProvider';
import {
  formatSchoolLevel,
  SCHOOL_LEVEL_OPTIONS,
} from '@/app/lib/school-level';

export default function AccountPage() {
  const router = useRouter();
  const { showSuccess, showError, showConfirm } = usePopup();

  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isQuizModalOpen, setIsQuizModalOpen] = useState<boolean>(false);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState<boolean>(false);

  // Form Edit Identitas
  const [nameInput, setNameInput] = useState<string>('');
  const [schoolLevelInput, setSchoolLevelInput] = useState<string>('SMP');
  const [savingProfile, setSavingProfile] = useState<boolean>(false);
  const [profileFeedback, setProfileFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Daftar Quiz yang Pernah Dibuat
  const [myQuizzes, setMyQuizzes] = useState<CreatedQuizRecord[]>([]);
  const [loadingQuizzes, setLoadingQuizzes] = useState<boolean>(true);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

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
        setNameInput(userData.name);
        setSchoolLevelInput(userData.schoolLevel || 'SMP');

        const quizData = await apiClient.getQuizzes({ author: userData.username });
        if (active) {
          const list: CreatedQuizRecord[] = Array.isArray(quizData)
            ? quizData
            : Array.isArray(quizData?.quizzes)
              ? quizData.quizzes
              : [];
          setMyQuizzes(list);
        }
      } catch (error) {
        console.error('Error loading account data:', error);
        router.push('/Login');
      } finally {
        if (active) {
          setLoading(false);
          setLoadingQuizzes(false);
        }
      }
    };

    void init();
    return () => {
      active = false;
    };
  }, [router]);

  const handleSaveProfile = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;

    const trimmedName = nameInput.trim();
    if (!trimmedName) {
      setProfileFeedback({
        type: 'error',
        text: 'Nama tidak boleh kosong.',
      });
      return;
    }

    setSavingProfile(true);
    setProfileFeedback(null);

    try {
      const data = await apiClient.updateProfile(trimmedName, schoolLevelInput);
      if (data?.user) {
        setUser(data.user);
        setNameInput(data.user.name);
        setSchoolLevelInput(data.user.schoolLevel);
        setProfileFeedback({
          type: 'success',
          text: 'Identitas akun berhasil diperbarui!',
        });
      } else {
        setProfileFeedback({
          type: 'error',
          text: 'Gagal memperbarui identitas akun.',
        });
      }
    } catch (error: unknown) {
      console.error('Error updating profile:', error);
      setProfileFeedback({
        type: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Terjadi kesalahan saat menghubungi server.',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      await showSuccess(`Kode Quiz kamu adalah: ${code}`, 'Kode Quiz', 'Tutup');
    }
  };

  const handleDeleteQuiz = async (quiz: CreatedQuizRecord) => {
    if (!user) return;
    const confirmed = await showConfirm({
      title: 'Hapus Quiz Ini?',
      message: `Quiz "${quiz.title}" (Kode: ${quiz.gameCode}) akan dihapus permanen beserta datanya.`,
      confirmText: 'Ya, Hapus',
      cancelText: 'Batal',
      destructive: true,
    });
    if (!confirmed) return;

    try {
      await apiClient.deleteQuiz(quiz.id);
      setMyQuizzes((prev) => prev.filter((item) => item.id !== quiz.id));
      await showSuccess(`Quiz "${quiz.title}" berhasil dihapus.`, 'Quiz Terhapus');
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Gagal menghapus quiz.';
      await showError(message, 'Gagal Menghapus');
    }
  };

  if (loading || !user) {
    return (
      <div className="relative min-h-screen w-full bg-[#0b1026] text-white flex flex-col items-center justify-center">
        <Background />
        <div className="relative z-10 flex flex-col items-center gap-3">
          <Loader2 className="w-10 h-10 text-cyan-400 animate-spin" />
          <p className="text-sm text-cyan-200 font-medium tracking-wide">
            Memuat pengaturan akun...
          </p>
        </div>
      </div>
    );
  }

  const isTeacher = user.role === 'Teacher';
  const isAdmin = user.role === 'Admin';
  const hasProfileChanged =
    nameInput.trim() !== user.name || schoolLevelInput !== user.schoolLevel;

  return (
    <div className="relative min-h-screen w-full bg-[#0b1026] text-white overflow-x-hidden">
      <Background />

      <div className="relative z-10 flex flex-col min-h-screen">
        <DashboardNavbar
          role={user.role}
          onOpenCreateQuiz={() => setIsQuizModalOpen(true)}
        />

        {/* Sub-Header */}
        <div className="bg-[#101733]/90 backdrop-blur-md border-b border-cyan-500/25 px-4 py-3">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => router.push('/Dashboard')}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-400/35 text-cyan-300 text-xs font-bold transition-all cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Beranda</span>
            </button>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold border bg-purple-500/15 text-purple-300 border-purple-400/40">
              <UserCog className="w-3.5 h-3.5" />
              PENGATURAN AKUN & KODE QUIZ
            </span>
          </div>
        </div>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-7">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            {/* KOLOM KIRI (5/12): UBAH IDENTITAS AKUN */}
            <div className="lg:col-span-5 rounded-3xl bg-[#151c36]/95 backdrop-blur-md border-2 border-purple-500/35 p-6 shadow-[0_0_30px_rgba(139,92,246,0.18)] space-y-6">
              {/* Kartu Pratinjau Profil */}
              <div className="flex items-start gap-4 pb-5 border-b border-white/10">
                <button
                  type="button"
                  onClick={() => setIsAvatarModalOpen(true)}
                  title="Ubah Foto Profil"
                  className="relative group shrink-0 cursor-pointer focus:outline-none"
                >
                  <UserAvatar
                    avatarUrl={user.avatarUrl}
                    name={user.name}
                    size="lg"
                    className="group-hover:brightness-110 transition-all"
                  />
                  <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-linear-to-r from-cyan-500 to-blue-600 border-2 border-[#151c36] text-white flex items-center justify-center shadow-[0_0_12px_rgba(34,211,238,0.6)] group-hover:scale-110 transition-transform">
                    <Camera className="w-3 h-3" />
                  </span>
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-lg font-extrabold text-white truncate">
                      {user.name}
                    </h1>
                    {isAdmin && <DeveloperBadge />}
                  </div>
                  <p className="text-xs text-cyan-300/80 font-mono truncate">
                    @{user.username}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        isAdmin
                          ? 'bg-purple-500/20 text-cyan-200 border-cyan-400/50'
                          : isTeacher
                          ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                          : 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40'
                      }`}
                    >
                      {isAdmin || isTeacher ? (
                        <ShieldCheck className="w-3 h-3" />
                      ) : (
                        <UserCheck className="w-3 h-3" />
                      )}
                      {isAdmin ? 'Admin Developer' : user.role}
                    </span>

                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-500/20 text-purple-200 border border-purple-500/40">
                      <GraduationCap className="w-3 h-3" />
                      Jenjang {formatSchoolLevel(user.schoolLevel)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsAvatarModalOpen(true)}
                    className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 text-[11px] font-extrabold transition-all cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Ubah Foto Profil / Avatar</span>
                  </button>
                </div>
              </div>

              {/* Form Ganti Nama & Jenjang */}
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1.5">
                    Username (Permanen)
                  </label>
                  <input
                    type="text"
                    disabled
                    value={`@${user.username}`}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#0b1026]/60 border border-white/10 text-xs text-gray-400 font-mono cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1.5">
                    Nama Lengkap / Nama Tampilan
                  </label>
                  <input
                    type="text"
                    required
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Masukkan nama baru..."
                    className="w-full px-4 py-3 rounded-xl bg-[#0b1026] border border-cyan-500/35 focus:border-cyan-400 text-sm text-white placeholder-gray-500 focus:outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1.5">
                    Jenjang Pendidikan / Kategori
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {SCHOOL_LEVEL_OPTIONS.map((lvl) => (
                      <button
                        key={lvl.value}
                        type="button"
                        onClick={() => setSchoolLevelInput(lvl.value)}
                        className={`py-2.5 px-2 rounded-xl border text-xs font-extrabold transition-all cursor-pointer ${
                          schoolLevelInput === lvl.value
                            ? 'bg-purple-500/25 border-purple-400 text-white shadow-[0_0_15px_rgba(168,85,247,0.25)]'
                            : 'bg-[#0b1026] border-white/10 text-gray-400 hover:text-white'
                        }`}
                      >
                        {lvl.label}
                      </button>
                    ))}
                  </div>
                </div>

                {profileFeedback && (
                  <div
                    className={`p-3 rounded-xl text-xs font-semibold border ${
                      profileFeedback.type === 'success'
                        ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                        : 'bg-rose-500/15 border-rose-400/40 text-rose-200'
                    }`}
                  >
                    {profileFeedback.text}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={savingProfile || !hasProfileChanged}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-linear-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-extrabold shadow-[0_0_18px_rgba(0,195,255,0.35)] transition-all active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                >
                  {savingProfile ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>Simpan Perubahan Identitas</span>
                </button>
              </form>
            </div>

            {/* KOLOM KANAN (7/12): QUIZ YANG PERNAH DIBUAT + KODE QUIZ */}
            <div className="lg:col-span-7 rounded-3xl bg-[#151c36]/95 backdrop-blur-md border border-cyan-500/30 p-6 shadow-lg space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
                <div>
                  <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    <span>Quiz yang Pernah Dibuat ({myQuizzes.length})</span>
                  </h2>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Salin kode angka 6 digit untuk dimasukkan di kolom{' '}
                    <strong className="text-cyan-300">
                      Masukkan kode game
                    </strong>{' '}
                    di Beranda.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsQuizModalOpen(true)}
                  className="px-4 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/45 text-cyan-200 text-xs font-extrabold transition-all cursor-pointer"
                >
                  + Buat Quiz Baru
                </button>
              </div>

              {loadingQuizzes ? (
                <div className="py-12 flex justify-center">
                  <Loader2 className="w-7 h-7 text-cyan-400 animate-spin" />
                </div>
              ) : myQuizzes.length === 0 ? (
                <div className="py-12 px-6 rounded-2xl bg-[#0b1026]/80 border border-dashed border-white/15 text-center space-y-3">
                  <p className="text-sm font-bold text-gray-300">
                    Kamu belum membuat Quiz apa pun
                  </p>
                  <p className="text-xs text-gray-500">
                    Buat Quiz Latihan atau Quiz Ulangan untuk mendapatkan Kode
                    Quiz 6 digit otomatis.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsQuizModalOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-linear-to-r from-cyan-500 to-blue-600 text-white text-xs font-extrabold cursor-pointer"
                  >
                    Buat Quiz Sekarang
                  </button>
                </div>
              ) : (
                <div className="space-y-3.5 max-h-[68vh] overflow-y-auto pr-1">
                  {myQuizzes.map((quiz) => {
                    const isLatihan = quiz.mode === 'Latihan';
                    const isCopied = copiedCode === quiz.gameCode;

                    return (
                      <div
                        key={quiz.id}
                        className="p-4 rounded-2xl bg-[#0b1026]/90 border border-cyan-500/25 hover:border-cyan-400/50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        {/* Info Quiz */}
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                                isLatihan
                                  ? 'bg-cyan-500/15 border-cyan-400/40 text-cyan-300'
                                  : 'bg-purple-500/20 border-purple-400/45 text-purple-300'
                              }`}
                            >
                              {isLatihan ? (
                                <BookOpen className="w-3 h-3" />
                              ) : (
                                <ClipboardCheck className="w-3 h-3" />
                              )}
                              {quiz.mode}
                            </span>

                            <span className="px-2 py-0.5 rounded-md bg-white/5 text-[10px] font-bold text-gray-300">
                              {quiz.subject} • {formatSchoolLevel(quiz.schoolLevel)}
                            </span>

                            <span className="text-[11px] text-gray-400 font-semibold">
                              {quiz.questions.length} Soal
                            </span>
                          </div>

                          <h3 className="text-sm font-extrabold text-white truncate">
                            {quiz.title}
                          </h3>

                          <p className="text-[11px] text-gray-500">
                            Dibuat:{' '}
                            {new Date(quiz.createdAt).toLocaleDateString(
                              'id-ID',
                              {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              }
                            )}
                          </p>
                        </div>

                        {/* Kotak Kode Quiz + Tombol Aksi */}
                        <div className="flex flex-wrap sm:flex-col items-stretch sm:items-end gap-2 shrink-0">
                          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#151c36] border border-amber-400/45">
                            <Hash className="w-3.5 h-3.5 text-amber-400" />
                            <span className="font-mono text-sm font-black tracking-widest text-amber-300">
                              {quiz.gameCode}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyCode(quiz.gameCode)}
                              title="Salin Kode Quiz"
                              className="p-1 rounded-lg hover:bg-white/10 text-gray-300 hover:text-white transition-colors cursor-pointer"
                            >
                              {isCopied ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                router.push(`/Play/${quiz.gameCode}`)
                              }
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-200 text-xs font-extrabold transition-all cursor-pointer"
                            >
                              <Play className="w-3.5 h-3.5" />
                              <span>Mainkan</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteQuiz(quiz)}
                              title="Hapus Quiz"
                              className="p-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/40 text-rose-300 transition-all cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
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

      <AvatarPickerModal
        isOpen={isAvatarModalOpen}
        onClose={() => setIsAvatarModalOpen(false)}
        currentAvatarUrl={user.avatarUrl}
        userName={user.name}
        onAvatarUpdated={(newAvatarUrl) => {
          setUser((prev) =>
            prev ? { ...prev, avatarUrl: newAvatarUrl } : prev,
          );
          setProfileFeedback({
            type: 'success',
            text: 'Foto profil berhasil diperbarui!',
          });
        }}
      />
    </div>
  );
}