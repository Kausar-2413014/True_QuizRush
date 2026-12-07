'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  FileQuestion,
  Globe,
  Loader2,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import Background from '../Login/components/Background';
import DashboardNavbar from './components/DashboardNavbar';
import GameCodeInput from './components/GameCodeInput';
import UserProfileCard, { UserData } from './components/UserProfileCard';
import CreateQuizModal from './components/CreateQuizModal';
import DailyChallengeSection from './components/DailyChallengeSection';
import QuizCard from './components/QuizCard';
import { CreatedQuizRecord } from '@/app/Createquiz/types';
import { apiClient } from '@/app/lib/api-client';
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

export default function DashboardPage() {
  const [user, setUser] = useState<UserData | null>(null);
  const [allQuizzes, setAllQuizzes] = useState<CreatedQuizRecord[]>([]);
  const [recommendedQuizzes, setRecommendedQuizzes] = useState<
    CreatedQuizRecord[]
  >([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchFilter, setSearchFilter] = useState<DashboardSearchFilter>('all');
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
            .slice(0, 10);

          setRecommendedQuizzes(filtered);
        }
      } catch (error) {
        console.error('Gagal memuat data dashboard:', error);
        router.push('/Login');
      } finally {
        if (active) setLoading(false);
      }
    };

    void fetchDashboardData();
    return () => {
      active = false;
    };
  }, [router]);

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
      .slice(0, 10);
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

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 py-6">
          {/* Top Section: Game Code & Profile */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
            <div className="lg:col-span-2">
              <GameCodeInput />
            </div>
            <div className="lg:col-span-1">
              <UserProfileCard
                user={user}
                externalCoins={liveCoins}
                onCoinsChange={(newCoins) => setLiveCoins(newCoins)}
              />
            </div>
          </div>

          {/* Hasil Pencarian Quiz (Guru + Rekomendasi) */}
          {hasActiveSearch && (
            <div className="mb-10">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Search className="w-5 h-5 text-cyan-400" />
                  <span>
                    Hasil Pencarian &ldquo;{searchQuery.trim()}&rdquo;
                  </span>
                  <span className="ml-1 px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 text-xs font-extrabold">
                    {searchResults.length} Quiz Ditemukan
                  </span>
                </h2>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSearchFilter('all')}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      searchFilter === 'all'
                        ? 'bg-cyan-500 text-[#071324]'
                        : 'bg-[#151c36] border border-white/10 text-gray-300 hover:border-cyan-400/40'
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
                        : 'bg-[#151c36] border border-white/10 text-gray-300 hover:border-amber-400/40'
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
                        : 'bg-[#151c36] border border-white/10 text-gray-300 hover:border-purple-400/40'
                    }`}
                  >
                    Rekomendasi
                  </button>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/40 text-rose-300 text-xs font-bold transition-all cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>

              {searchResults.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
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
                      imageColor={CARD_GRADIENTS[idx % CARD_GRADIENTS.length]}
                      onClick={() => router.push(`/Play/${quiz.gameCode}`)}
                    />
                  ))}
                </div>
              ) : (
                <div className="w-full bg-[#151c36]/80 backdrop-blur-sm border border-cyan-900/50 rounded-2xl p-8 text-center">
                  <p className="text-sm text-gray-400">
                    Tidak ditemukan quiz yang cocok dengan kata kunci &ldquo;
                    {searchQuery.trim()}&rdquo;.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Rekomendasi Section */}
          <div className="mb-10">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-400" />
                <span>Rekomendasi Jenjang {userLevelLabel}</span>
                {recommendedQuizzes.length > 0 && (
                  <span className="ml-1 px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 text-xs font-extrabold">
                    {recommendedQuizzes.length} / 10 Quiz Latihan
                  </span>
                )}
              </h2>

              {recommendedQuizzes.length > 0 && (
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-300 text-xs font-bold transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Buat Quiz Baru</span>
                </button>
              )}
            </div>

            {recommendedQuizzes.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {recommendedQuizzes.map((quiz, idx) => (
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
                    imageColor={CARD_GRADIENTS[idx % CARD_GRADIENTS.length]}
                    onClick={() => router.push(`/Play/${quiz.gameCode}`)}
                  />
                ))}
              </div>
            ) : (
              <div className="w-full bg-[#151c36]/80 backdrop-blur-sm border border-cyan-900/50 rounded-2xl p-12 flex flex-col items-center justify-center text-center shadow-[0_0_20px_rgba(0,0,0,0.2)]">
                <div className="w-20 h-20 bg-[#0b1026] rounded-full flex items-center justify-center mb-5 border-2 border-cyan-500/30 shadow-[0_0_15px_rgba(0,195,255,0.2)]">
                  <FileQuestion className="w-10 h-10 text-cyan-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2 tracking-wide">
                  Belum Ada Kuis Latihan Jenjang {userLevelLabel}
                </h3>
                <p className="text-sm text-gray-400 max-w-md font-medium">
                  {isTeacher
                    ? `Halo ${user.name}, saat ini belum ada Quiz Latihan untuk jenjang ${userLevelLabel} di server. Buat Quiz Ulangan atau Quiz Latihan pertama Anda sekarang.`
                    : `Halo ${user.name}, saat ini belum ada Quiz Latihan untuk jenjang ${userLevelLabel} di server. Kamu bisa membuat Quiz Latihan mandiri atau memasukkan kode game di atas.`}
                </p>

                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(true)}
                  className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 bg-linear-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-sm font-bold rounded-full shadow-[0_0_15px_rgba(0,195,255,0.4)] transition-all active:scale-95"
                >
                  <Plus className="w-4 h-4" />
                  <span>
                    {isTeacher
                      ? `Buat Quiz Ulangan / Latihan (${userLevelLabel})`
                      : `Buat Quiz Latihan Pertama (${userLevelLabel})`}
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* Quiz Public Section (Terbuka untuk Semua Jenjang) */}
          {!isUserPublicLevel && publicQuizzes.length > 0 && (
            <div className="mb-10">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Globe className="w-5 h-5 text-emerald-400" />
                  <span>Quiz Public (Untuk Semua Jenjang)</span>
                  <span className="ml-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-xs font-extrabold">
                    {publicQuizzes.length} Quiz Terbuka
                  </span>
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {publicQuizzes.map((quiz, idx) => (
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
                    imageColor={CARD_GRADIENTS[(idx + 2) % CARD_GRADIENTS.length]}
                    onClick={() => router.push(`/Play/${quiz.gameCode}`)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Tantangan Harian Section (5 Soal Acak Asik • 1x Sehari • Maks. +50 Koin) */}
          <DailyChallengeSection
            userSchoolLevel={user.schoolLevel}
            onCoinsUpdated={(newCoins) => setLiveCoins(newCoins)}
          />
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
