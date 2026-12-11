'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  GraduationCap,
  Home,
  Loader2,
  LogOut,
  Play,
  Plus,
  Search,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  Trophy,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { CreatedQuizRecord } from '@/app/Createquiz/types';
import { apiClient } from '@/app/lib/api-client';
import {
  formatSchoolLevel,
  getSchoolLevelSearchKeywords,
} from '@/app/lib/school-level';

type SearchTabFilter = 'all' | 'teacher' | 'recommended';

interface DashboardNavbarProps {
  role?: string;
  onOpenCreateQuiz: () => void;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  quizzes?: CreatedQuizRecord[];
}

export default function DashboardNavbar({
  role,
  onOpenCreateQuiz,
  searchQuery: controlledSearch,
  onSearchChange,
  quizzes: externalQuizzes,
}: DashboardNavbarProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [internalSearch, setInternalSearch] = useState<string>('');
  const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<SearchTabFilter>('all');
  const [fetchedQuizzes, setFetchedQuizzes] = useState<CreatedQuizRecord[]>([]);
  const [loadingQuizzes, setLoadingQuizzes] = useState<boolean>(false);
  const hasFetchedRef = useRef<boolean>(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const searchValue =
    controlledSearch !== undefined ? controlledSearch : internalSearch;

  const updateSearch = (val: string) => {
    if (onSearchChange) {
      onSearchChange(val);
    } else {
      setInternalSearch(val);
    }
  };

  const allQuizzes = useMemo(() => {
    const source = externalQuizzes ?? fetchedQuizzes;
    return [...source].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [externalQuizzes, fetchedQuizzes]);

  const loadQuizzes = async () => {
    if (externalQuizzes && externalQuizzes.length > 0) return;
    if (loadingQuizzes) return;
    setLoadingQuizzes(true);
    try {
      const data = await apiClient.getQuizzes();
      const list: CreatedQuizRecord[] = Array.isArray(data)
        ? data
        : Array.isArray(data?.quizzes)
          ? data.quizzes
          : [];
      setFetchedQuizzes(list);
      hasFetchedRef.current = true;
    } catch {
      // Abaikan jika user belum terautentikasi atau gagal mengambil daftar quiz
    } finally {
      setLoadingQuizzes(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredQuizzes = useMemo(() => {
    const q = searchValue.trim().toLowerCase();

    return allQuizzes.filter((quiz) => {
      if (activeTab === 'teacher' && quiz.authorRole !== 'Teacher') {
        return false;
      }
      if (activeTab === 'recommended' && quiz.mode !== 'Latihan') {
        return false;
      }
      if (!q) return true;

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
  }, [allQuizzes, searchValue, activeTab]);

  const handleOpenSearch = () => {
    setDropdownOpen(true);
    if (!externalQuizzes) {
      void loadQuizzes();
    }
  };

  const handleSelectQuiz = (gameCode: string) => {
    setDropdownOpen(false);
    setMobileSearchOpen(false);
    router.push(`/Play/${gameCode}`);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setDropdownOpen(false);
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      const trimmed = searchValue.trim();
      if (!trimmed) return;
      if (pathname !== '/Dashboard') {
        setDropdownOpen(false);
        setMobileSearchOpen(false);
        router.push(`/Dashboard?search=${encodeURIComponent(trimmed)}`);
      } else {
        setDropdownOpen(false);
      }
    }
  };

  const handleLogout = async () => {
    await apiClient.logout();
    router.push('/Login');
  };

  // Deteksi rute aktif untuk garis bawah biru neon
  const isBeranda = pathname === '/Dashboard';
  const isAchievement = pathname?.startsWith('/Achievement');
  const isProgress = pathname?.startsWith('/Progress');
  const isKelas = pathname?.startsWith('/Class');
  const isAdminPage = pathname?.startsWith('/Admin');
  const isCreditPage = pathname?.startsWith('/Credit');
  const isAdminRole = role === 'Admin';

  const getNavLinkClass = (isActive?: boolean) =>
    `flex items-center gap-1.5 pb-1 text-sm whitespace-nowrap transition-colors ${
      isActive
        ? 'text-cyan-400 font-bold border-b-2 border-cyan-400'
        : 'text-gray-400 hover:text-cyan-300 font-medium border-b-2 border-transparent'
    }`;

  const teacherCount = allQuizzes.filter((q) => q.authorRole === 'Teacher').length;
  const recommendedCount = allQuizzes.filter((q) => q.mode === 'Latihan').length;

  const renderSearchDropdown = () => (
    <div className="absolute left-0 right-0 top-full mt-2 w-full min-w-[320px] sm:w-[440px] max-w-[92vw] bg-[#111834]/95 backdrop-blur-xl border border-cyan-400/40 rounded-2xl shadow-[0_18px_50px_rgba(0,0,0,0.65),0_0_25px_rgba(0,195,255,0.2)] overflow-hidden z-50">
      {/* Header & Filter Tabs */}
      <div className="p-3 border-b border-white/10 bg-[#0b1026]/80 space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="font-bold text-cyan-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>
              {searchValue.trim()
                ? `Hasil Pencarian (${filteredQuizzes.length})`
                : `Semua Quiz Tercatat (${allQuizzes.length})`}
            </span>
          </span>
          {pathname === '/Dashboard' && searchValue.trim() && (
            <button
              type="button"
              onClick={() => setDropdownOpen(false)}
              className="text-cyan-300 hover:text-cyan-200 font-semibold underline cursor-pointer"
            >
              Tampilkan di Beranda
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
              activeTab === 'all'
                ? 'bg-cyan-500 text-[#071324]'
                : 'bg-white/5 text-gray-300 hover:bg-white/10'
            }`}
          >
            Semua ({allQuizzes.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('teacher')}
            className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
              activeTab === 'teacher'
                ? 'bg-amber-400 text-[#071324]'
                : 'bg-white/5 text-gray-300 hover:bg-white/10'
            }`}
          >
            Quiz Guru ({teacherCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('recommended')}
            className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
              activeTab === 'recommended'
                ? 'bg-purple-500 text-white'
                : 'bg-white/5 text-gray-300 hover:bg-white/10'
            }`}
          >
            Rekomendasi ({recommendedCount})
          </button>
        </div>
      </div>

      {/* Results List */}
      <div className="max-h-80 overflow-y-auto divide-y divide-white/5">
        {loadingQuizzes && allQuizzes.length === 0 ? (
          <div className="py-8 flex flex-col items-center justify-center gap-2 text-xs text-cyan-200">
            <Loader2 className="w-5 h-5 animate-spin text-cyan-400" />
            <span>Memuat daftar quiz...</span>
          </div>
        ) : filteredQuizzes.length > 0 ? (
          filteredQuizzes.map((quiz) => {
            const isTeacherQuiz = quiz.authorRole === 'Teacher';
            const isUlangan = quiz.mode === 'Ulangan';

            return (
              <button
                key={quiz.id}
                type="button"
                onClick={() => handleSelectQuiz(quiz.gameCode)}
                className="w-full text-left px-3.5 py-3 hover:bg-cyan-500/12 transition-colors flex items-center justify-between gap-3 cursor-pointer group"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                        isUlangan
                          ? 'bg-amber-500/15 text-amber-300 border-amber-400/40'
                          : 'bg-cyan-500/15 text-cyan-300 border-cyan-400/40'
                      }`}
                    >
                      {quiz.mode} • {formatSchoolLevel(quiz.schoolLevel)}
                    </span>

                    {isTeacherQuiz && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-200 border border-purple-400/40 text-[10px] font-bold">
                        <GraduationCap className="w-2.5 h-2.5" />
                        Guru
                      </span>
                    )}

                    <span className="text-[10px] font-mono font-bold text-gray-400">
                      #{quiz.gameCode}
                    </span>
                  </div>

                  <p className="text-sm font-bold text-white group-hover:text-cyan-300 truncate transition-colors">
                    {quiz.title}
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-gray-400">
                    <span className="inline-flex items-center gap-1 truncate max-w-36">
                      <BookOpen className="w-3 h-3 text-purple-300 shrink-0" />
                      <span className="truncate">{quiz.subject}</span>
                    </span>
                    <span>• {quiz.questions?.length || 0} Soal</span>
                    <span className="inline-flex items-center gap-1 truncate max-w-36">
                      <UserIcon className="w-3 h-3 text-cyan-400 shrink-0" />
                      <span className="truncate">{quiz.authorName}</span>
                    </span>
                  </div>
                </div>

                <div className="w-8 h-8 rounded-full bg-cyan-500/15 group-hover:bg-cyan-500 text-cyan-300 group-hover:text-white flex items-center justify-center shrink-0 transition-all">
                  <Play className="w-3.5 h-3.5 ml-0.5 fill-current" />
                </div>
              </button>
            );
          })
        ) : (
          <div className="py-8 px-4 text-center text-xs text-gray-400">
            Tidak ada quiz yang cocok dengan &ldquo;{searchValue.trim()}&rdquo;.
          </div>
        )}
      </div>
    </div>
  );

  return (
    <nav className="sticky top-0 z-40 w-full bg-[#0b1026]/85 backdrop-blur-md border-b border-cyan-500/30 shadow-[0_4px_30px_rgba(0,195,255,0.1)] px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/Dashboard" className="flex items-center gap-2 shrink-0">
          <Image
            src="/quiz-rush-logo.svg"
            alt="QuizRush"
            width={40}
            height={40}
            className="w-10 h-10 object-contain drop-shadow-[0_0_10px_rgba(0,195,255,0.8)]"
          />
          <span className="text-xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-cyan-400 to-blue-500 hidden xl:block">
            QuizRush
          </span>
        </Link>

        {/* Search Bar Desktop */}
        <div
          ref={searchContainerRef}
          className="flex-1 max-w-xs hidden lg:flex items-center relative"
        >
          <Search className="absolute left-3 w-4 h-4 text-cyan-300/70 pointer-events-none" />
          <input
            type="text"
            value={searchValue}
            onFocus={handleOpenSearch}
            onChange={(e) => {
              updateSearch(e.target.value);
              if (!dropdownOpen) handleOpenSearch();
            }}
            onKeyDown={handleSearchKeyDown}
            placeholder="Temukan quiz..."
            aria-label="Temukan quiz"
            className="w-full pl-10 pr-8 py-2 bg-[#1a2342] border border-cyan-500/30 rounded-full text-sm text-white placeholder-cyan-200/50 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
          />
          {searchValue && (
            <button
              type="button"
              onClick={() => updateSearch('')}
              aria-label="Hapus pencarian"
              className="absolute right-2.5 p-1 rounded-full text-gray-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          {dropdownOpen && renderSearchDropdown()}
        </div>

        {/* Nav Links */}
        <div className="hidden md:flex items-center gap-5 xl:gap-7">
          <Link href="/Dashboard" className={getNavLinkClass(isBeranda)}>
            <Home className="w-4 h-4" /> Beranda
          </Link>

          <Link href="/Achievement" className={getNavLinkClass(isAchievement)}>
            <Trophy className="w-4 h-4" /> Achievement
          </Link>

          <Link href="/Progress" className={getNavLinkClass(isProgress)}>
            <TrendingUp className="w-4 h-4" /> My Progress
          </Link>

          <Link href="/Class" className={getNavLinkClass(isKelas)}>
            <Users className="w-4 h-4" /> Kelas
          </Link>

          {isAdminRole ? (
            <Link
              href="/Admin"
              className={`flex items-center gap-1.5 pb-1 text-sm whitespace-nowrap transition-colors ${
                isAdminPage
                  ? 'text-amber-300 font-extrabold border-b-2 border-amber-400'
                  : 'text-amber-200/90 hover:text-amber-300 font-bold border-b-2 border-transparent'
              }`}
            >
              <ShieldAlert className="w-4 h-4 text-amber-400" /> Admin Panel
            </Link>
          ) : (
            <Link href="/Credit" className={getNavLinkClass(isCreditPage)}>
              <Sparkles className="w-4 h-4" /> Kredit
            </Link>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {isAdminRole ? (
            <Link
              href="/Admin"
              title="Buka Admin Developer Panel"
              className="md:hidden inline-flex items-center gap-1 px-2.5 py-2 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 text-xs font-extrabold"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Admin</span>
            </Link>
          ) : (
            <Link
              href="/Credit"
              title="Halaman Kredit & Tim Pengembang"
              className="md:hidden inline-flex items-center gap-1 px-2.5 py-2 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 text-xs font-extrabold"
            >
              <Sparkles className="w-4 h-4" />
              <span>Kredit</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => {
              const next = !mobileSearchOpen;
              setMobileSearchOpen(next);
              setDropdownOpen(next);
              if (next && !externalQuizzes) {
                void loadQuizzes();
              }
            }}
            title="Cari Quiz"
            aria-label="Cari Quiz"
            className="lg:hidden p-2 rounded-full bg-[#1a2342] border border-cyan-500/30 text-cyan-300 hover:border-cyan-400 cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenCreateQuiz}
            className="flex items-center gap-2 px-4 py-2 bg-linear-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs md:text-sm font-bold rounded-full shadow-[0_0_15px_rgba(0,195,255,0.4)] transition-all active:scale-95 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{role === 'Student' ? 'Buat Quiz Latihan' : 'Buat Quiz'}</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            title="Keluar Akun"
            className="flex items-center gap-1.5 px-3 py-2 bg-red-500/15 hover:bg-red-500/30 border border-red-500/30 text-red-300 text-xs font-bold rounded-full transition-all whitespace-nowrap cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Search Drawer */}
      {mobileSearchOpen && (
        <div className="lg:hidden max-w-7xl mx-auto pt-3 relative">
          <div className="relative flex items-center">
            <Search className="absolute left-3 w-4 h-4 text-cyan-300/70 pointer-events-none" />
            <input
              type="text"
              value={searchValue}
              onFocus={() => setDropdownOpen(true)}
              onChange={(e) => {
                updateSearch(e.target.value);
                setDropdownOpen(true);
              }}
              onKeyDown={handleSearchKeyDown}
              placeholder="Cari judul, mapel, kode, atau guru..."
              className="w-full pl-10 pr-8 py-2 bg-[#1a2342] border border-cyan-500/30 rounded-full text-sm text-white placeholder-cyan-200/50 focus:outline-none focus:border-cyan-400"
            />
            {searchValue && (
              <button
                type="button"
                onClick={() => updateSearch('')}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 p-1 rounded-full text-gray-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {dropdownOpen && renderSearchDropdown()}
        </div>
      )}
    </nav>
  );
}
