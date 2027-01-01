'use client';

import React, { useEffect, useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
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
} from 'lucide-react';
import AppIcon from '@/app/components/AppIcon';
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
      <div className="relative min-h-screen w-full bg-[#112A46] text-[#F2F6FB] flex flex-col items-center justify-center">
        <Background />
        <div className="relative z-10 flex flex-col items-center gap-3">
          <Loader2 className="w-10 h-10 text-[#C4D2E1] animate-spin" />
          <p className="text-sm text-[#E1E8F0] font-medium tracking-wide">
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
    <div className="relative min-h-screen w-full bg-[#112A46] text-[#F2F6FB] overflow-x-hidden">
      <Background />

      <div className="relative z-10 flex flex-col min-h-screen">
        <DashboardNavbar
          role={user.role}
          onOpenCreateQuiz={() => setIsQuizModalOpen(true)}
        />

        {/* Sub-Header */}
        <div className="bg-[#0A1B2E]/90 backdrop-blur-md border-b border-[#34506D]/60 px-4 py-3">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => router.push('/Dashboard')}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#1B3B5A] hover:bg-[#34506D] border border-[#557392]/60 text-[#F2F6FB] text-xs font-bold transition-all cursor-pointer"
            >
              <AppIcon name="solar:arrow-left-bold-duotone" className="w-4 h-4" />
              <span>Kembali ke Beranda</span>
            </button>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border bg-[#1B3B5A] text-[#E1E8F0] border-[#557392]">
              <AppIcon name="solar:settings-bold-duotone" className="w-4 h-4" />
              PENGATURAN AKUN & KODE QUIZ
            </span>
          </div>
        </div>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-7">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            {/* KOLOM KIRI (5/12): UBAH IDENTITAS AKUN */}
            <div className="lg:col-span-5 rounded-2xl qr-card p-6 space-y-6">
              {/* Kartu Pratinjau Profil */}
              <div className="flex items-start gap-4 pb-5 border-b border-[#C4D2E1]">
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
                    className="group-hover:brightness-105 transition-all"
                  />
                  <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#112A46] border-2 border-[#F2F6FB] text-[#F2F6FB] flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Camera className="w-3 h-3" />
                  </span>
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="font-heading text-lg font-bold tracking-tight text-[#0A1B2E] truncate">
                      {user.name}
                    </h1>
                    {isAdmin && <DeveloperBadge />}
                  </div>
                  <p className="text-xs text-[#557392] font-mono truncate">
                    @{user.username}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                        isAdmin
                          ? 'bg-[#112A46] text-[#F2F6FB] border-[#112A46]'
                          : isTeacher
                          ? 'bg-amber-50 text-amber-800 border-amber-300'
                          : 'bg-[#E1E8F0] text-[#112A46] border-[#C4D2E1]'
                      }`}
                    >
                      {isAdmin || isTeacher ? (
                        <ShieldCheck className="w-3 h-3" />
                      ) : (
                        <UserCheck className="w-3 h-3" />
                      )}
                      {isAdmin ? 'Admin Developer' : user.role}
                    </span>

                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E1E8F0] text-[#34506D] border border-[#C4D2E1]">
                      <GraduationCap className="w-3 h-3 text-[#112A46]" />
                      Jenjang {formatSchoolLevel(user.schoolLevel)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsAvatarModalOpen(true)}
                    className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E1E8F0] hover:bg-[#C4D2E1] border border-[#C4D2E1] text-[#0A1B2E] text-[11px] font-bold transition-colors cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5 text-[#34506D]" />
                    <span>Ubah Foto Profil / Avatar</span>
                  </button>
                </div>
              </div>

              {/* Form Ganti Nama & Jenjang */}
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#34506D] mb-1.5">
                    Username (Permanen)
                  </label>
                  <input
                    type="text"
                    disabled
                    value={`@${user.username}`}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] text-xs text-[#557392] font-mono cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#34506D] mb-1.5">
                    Nama Lengkap / Nama Tampilan
                  </label>
                  <input
                    type="text"
                    required
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Masukkan nama baru..."
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#C4D2E1] focus:border-[#557392] text-sm text-[#0A1B2E] placeholder-[#7A8CA6] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#34506D] mb-1.5">
                    Jenjang Pendidikan / Kategori
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {SCHOOL_LEVEL_OPTIONS.map((lvl) => (
                      <button
                        key={lvl.value}
                        type="button"
                        onClick={() => setSchoolLevelInput(lvl.value)}
                        className={`py-2.5 px-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                          schoolLevelInput === lvl.value
                            ? 'bg-[#557392] border-[#557392] text-[#F2F6FB]'
                            : 'bg-[#E1E8F0] border-[#C4D2E1] text-[#34506D] hover:text-[#0A1B2E] hover:border-[#7A8CA6]'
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
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'bg-rose-50 border-rose-300 text-rose-800'
                    }`}
                  >
                    {profileFeedback.text}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={savingProfile || !hasProfileChanged}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#112A46] hover:bg-[#1B3B5A] text-[#F2F6FB] text-xs font-bold transition-colors active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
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
            <div className="lg:col-span-7 rounded-2xl qr-card p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#C4D2E1]">
                <div>
                  <h2 className="font-heading text-base font-bold text-[#0A1B2E] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#557392]" />
                    <span>Quiz yang Pernah Dibuat ({myQuizzes.length})</span>
                  </h2>
                  <p className="text-xs text-[#34506D] mt-0.5">
                    Salin kode angka 6 digit untuk dimasukkan di kolom{' '}
                    <strong className="text-[#112A46]">
                      Masukkan kode game
                    </strong>{' '}
                    di Beranda.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsQuizModalOpen(true)}
                  className="px-4 py-2 rounded-xl bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] text-xs font-bold transition-colors cursor-pointer"
                >
                  + Buat Quiz Baru
                </button>
              </div>

              {loadingQuizzes ? (
                <div className="py-12 flex justify-center">
                  <Loader2 className="w-7 h-7 text-[#557392] animate-spin" />
                </div>
              ) : myQuizzes.length === 0 ? (
                <div className="py-12 px-6 rounded-xl bg-[#E1E8F0] border border-dashed border-[#C4D2E1] text-center space-y-3">
                  <p className="text-sm font-bold text-[#0A1B2E]">
                    Kamu belum membuat Quiz apa pun
                  </p>
                  <p className="text-xs text-[#34506D]">
                    Buat Quiz Latihan atau Quiz Ulangan untuk mendapatkan Kode
                    Quiz 6 digit otomatis.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsQuizModalOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] text-xs font-bold transition-colors cursor-pointer"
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
                        className="p-4 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] hover:border-[#557392] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        {/* Info Quiz */}
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                isLatihan
                                  ? 'bg-[#112A46] border-[#112A46] text-[#F2F6FB]'
                                  : 'bg-amber-50 border-amber-300 text-amber-800'
                              }`}
                            >
                              {isLatihan ? (
                                <BookOpen className="w-3 h-3" />
                              ) : (
                                <ClipboardCheck className="w-3 h-3" />
                              )}
                              {quiz.mode}
                            </span>

                            <span className="px-2 py-0.5 rounded-md bg-white border border-[#C4D2E1] text-[10px] font-semibold text-[#34506D]">
                              {quiz.subject} • {formatSchoolLevel(quiz.schoolLevel)}
                            </span>

                            <span className="text-[11px] text-[#557392] font-medium font-mono-num">
                              {quiz.questions.length} Soal
                            </span>
                          </div>

                          <h3 className="text-sm font-bold text-[#0A1B2E] truncate">
                            {quiz.title}
                          </h3>

                          <p className="text-[11px] text-[#557392]">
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
                          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-[#C4D2E1]">
                            <Hash className="w-3.5 h-3.5 text-[#557392]" />
                            <span className="font-mono text-sm font-bold tracking-widest text-[#112A46]">
                              {quiz.gameCode}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyCode(quiz.gameCode)}
                              title="Salin Kode Quiz"
                              className="p-1 rounded-lg hover:bg-[#E1E8F0] text-[#34506D] hover:text-[#0A1B2E] transition-colors cursor-pointer"
                            >
                              {isCopied ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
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
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] text-xs font-bold transition-colors cursor-pointer"
                            >
                              <Play className="w-3.5 h-3.5" />
                              <span>Mainkan</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteQuiz(quiz)}
                              title="Hapus Quiz"
                              className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-700 transition-colors cursor-pointer"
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