'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import AppIcon from '@/app/components/AppIcon';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { CreatedQuizRecord } from '@/app/Createquiz/types';
import { apiClient } from '@/app/lib/api-client';
import {
  formatSchoolLevel,
  getSchoolLevelSearchKeywords,
} from '@/app/lib/school-level';
import { useTheme } from '@/app/components/ThemeContext';
import ThemeToggleSwitch from '@/app/components/ThemeToggleSwitch';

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
  const { isLight } = useTheme();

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
        ? isLight
          ? 'text-[#1D4ED8] font-bold border-b-2 border-[#1D4ED8]'
          : 'text-[#F2F6FB] font-semibold border-b-2 border-[#C4D2E1]'
        : isLight
          ? 'text-[#1E3A8A]/75 hover:text-[#1D4ED8] font-semibold border-b-2 border-transparent'
          : 'text-[#A1B2C4] hover:text-[#F2F6FB] font-medium border-b-2 border-transparent'
    }`;

  const teacherCount = allQuizzes.filter((q) => q.authorRole === 'Teacher').length;
  const recommendedCount = allQuizzes.filter((q) => q.mode === 'Latihan').length;

  const renderSearchDropdown = () => (
    <div className="absolute left-0 right-0 top-full mt-2 w-full min-w-[320px] sm:w-[440px] max-w-[92vw] bg-[#F2F6FB] border border-[#C4D2E1] rounded-2xl shadow-2xl shadow-[#0A1B2E]/45 overflow-hidden z-50 text-[#0A1B2E]">
      {/* Header & Filter Tabs */}
      <div className="p-3 border-b border-[#C4D2E1] bg-[#E1E8F0] space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="font-semibold text-[#112A46] flex items-center gap-1.5">
            <AppIcon name="solar:magnifer-bold-duotone" className="w-3.5 h-3.5 text-[#557392]" />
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
              className="text-[#34506D] hover:text-[#112A46] font-semibold underline cursor-pointer"
            >
              Tampilkan di Beranda
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
              activeTab === 'all'
                ? 'bg-[#112A46] text-[#F2F6FB]'
                : 'bg-[#F2F6FB] text-[#34506D] border border-[#C4D2E1] hover:bg-[#C4D2E1]/40'
            }`}
          >
            Semua ({allQuizzes.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('teacher')}
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
              activeTab === 'teacher'
                ? 'bg-[#557392] text-[#F2F6FB]'
                : 'bg-[#F2F6FB] text-[#34506D] border border-[#C4D2E1] hover:bg-[#C4D2E1]/40'
            }`}
          >
            Quiz Guru ({teacherCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('recommended')}
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
              activeTab === 'recommended'
                ? 'bg-[#34506D] text-[#F2F6FB]'
                : 'bg-[#F2F6FB] text-[#34506D] border border-[#C4D2E1] hover:bg-[#C4D2E1]/40'
            }`}
          >
            Rekomendasi ({recommendedCount})
          </button>
        </div>
      </div>

      {/* Results List */}
      <div className="max-h-80 overflow-y-auto divide-y divide-[#E1E8F0]">
        {loadingQuizzes && allQuizzes.length === 0 ? (
          <div className="py-8 flex flex-col items-center justify-center gap-2 text-xs text-[#34506D]">
            <Loader2 className="w-5 h-5 animate-spin text-[#557392]" />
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
                className="w-full text-left px-3.5 py-3 hover:bg-[#E1E8F0]/75 transition-colors flex items-center justify-between gap-3 cursor-pointer group"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
                        isUlangan
                          ? 'bg-[#34506D] text-[#F2F6FB] border-[#34506D]'
                          : 'bg-[#E1E8F0] text-[#112A46] border-[#C4D2E1]'
                      }`}
                    >
                      {quiz.mode} • {formatSchoolLevel(quiz.schoolLevel)}
                    </span>

                    {isTeacherQuiz && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F2F6FB] text-[#34506D] border border-[#C4D2E1] text-[10px] font-medium">
                        <AppIcon name="solar:square-academic-cap-bold-duotone" className="w-3 h-3 text-[#557392]" />
                        Guru
                      </span>
                    )}

                    <span className="text-[10px] font-mono-num font-semibold text-[#557392]">
                      #{quiz.gameCode}
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-[#0A1B2E] group-hover:text-[#34506D] truncate transition-colors">
                    {quiz.title}
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-[#557392]">
                    <span className="inline-flex items-center gap-1 truncate max-w-36">
                      <AppIcon name="solar:book-2-bold-duotone" className="w-3 h-3 text-[#7A8CA6]" />
                      <span className="truncate">{quiz.subject}</span>
                    </span>
                    <span>• {quiz.questions?.length || 0} Soal</span>
                    <span className="inline-flex items-center gap-1 truncate max-w-36">
                      <AppIcon name="solar:user-rounded-bold-duotone" className="w-3 h-3 text-[#557392]" />
                      <span className="truncate">{quiz.authorName}</span>
                    </span>
                  </div>
                </div>

                <div className="w-8 h-8 rounded-full bg-[#E1E8F0] group-hover:bg-[#557392] text-[#112A46] group-hover:text-[#F2F6FB] flex items-center justify-center shrink-0 transition-colors">
                  <AppIcon name="solar:play-bold-duotone" className="w-3.5 h-3.5 ml-0.5" />
                </div>
              </button>
            );
          })
        ) : (
          <div className="py-8 px-4 text-center text-xs text-[#557392]">
            Tidak ada quiz yang cocok dengan &ldquo;{searchValue.trim()}&rdquo;.
          </div>
        )}
      </div>
    </div>
  );

  return (
    <nav
      className={`sticky top-0 z-40 w-full backdrop-blur-md border-b px-4 py-3 transition-colors duration-300 ${
        isLight
          ? 'bg-white/95 border-[#C4D2E1] text-[#0A1B2E] shadow-xs shadow-[#0A1B2E]/5'
          : 'bg-[#0A1B2E]/95 border-[#34506D]/50 text-[#F2F6FB]'
      }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/Dashboard" className="flex items-center gap-2.5 shrink-0">
          <Image
            src="/quiz-rush-logo.svg"
            alt="QuizRush"
            width={36}
            height={36}
            className="w-9 h-9 object-contain"
          />
          <span
            className={`font-heading text-lg font-bold hidden xl:block ${
              isLight ? 'text-[#0F2E5C]' : 'text-[#F2F6FB]'
            }`}
          >
            Quiz<span className={isLight ? 'text-[#1D4ED8]' : 'text-[#A1B2C4]'}>Rush</span>
          </span>
        </Link>

        {/* Search Bar Desktop */}
        <div
          ref={searchContainerRef}
          className="flex-1 max-w-xs hidden lg:flex items-center relative"
        >
          <AppIcon
            name="solar:magnifer-bold-duotone"
            className={`absolute left-3.5 w-4 h-4 pointer-events-none ${
              isLight ? 'text-[#557392]' : 'text-[#A1B2C4]'
            }`}
          />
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
            className={`w-full pl-10 pr-8 py-2 border rounded-xl text-sm focus:outline-none transition-colors ${
              isLight
                ? 'bg-[#F2F6FB] border-[#C4D2E1] text-[#0A1B2E] placeholder-[#557392] focus:border-[#557392]'
                : 'bg-[#112A46] border-[#34506D] text-[#F2F6FB] placeholder-[#A1B2C4] focus:border-[#C4D2E1]'
            }`}
          />
          {searchValue && (
            <button
              type="button"
              onClick={() => updateSearch('')}
              aria-label="Hapus pencarian"
              className={`absolute right-2.5 p-1 rounded-full cursor-pointer ${
                isLight
                  ? 'text-[#557392] hover:text-[#0A1B2E]'
                  : 'text-[#A1B2C4] hover:text-[#F2F6FB]'
              }`}
            >
              <AppIcon name="solar:close-circle-bold-duotone" className="w-4 h-4" />
            </button>
          )}
          {dropdownOpen && renderSearchDropdown()}
        </div>

        {/* Nav Links */}
        <div className="hidden md:flex items-center gap-5 xl:gap-7">
          <Link href="/Dashboard" className={getNavLinkClass(isBeranda)}>
            <AppIcon name="solar:home-2-bold-duotone" className="w-4 h-4" /> Beranda
          </Link>

          <Link href="/Achievement" className={getNavLinkClass(isAchievement)}>
            <AppIcon name="fluent-color:trophy-24" className="w-4 h-4" /> Achievement
          </Link>

          <Link href="/Progress" className={getNavLinkClass(isProgress)}>
            <AppIcon name="solar:graph-new-up-bold-duotone" className="w-4 h-4" /> My Progress
          </Link>

          <Link href="/Class" className={getNavLinkClass(isKelas)}>
            <AppIcon name="solar:users-group-rounded-bold-duotone" className="w-4 h-4" /> Kelas
          </Link>

          {isAdminRole ? (
            <Link
              href="/Admin"
              className={`flex items-center gap-1.5 pb-1 text-sm whitespace-nowrap transition-colors ${
                isAdminPage
                  ? isLight
                    ? 'text-amber-700 font-bold border-b-2 border-amber-600'
                    : 'text-amber-300 font-semibold border-b-2 border-amber-300'
                  : isLight
                    ? 'text-amber-700/85 hover:text-amber-800 font-medium border-b-2 border-transparent'
                    : 'text-amber-200/90 hover:text-amber-300 font-medium border-b-2 border-transparent'
              }`}
            >
              <AppIcon
                name="solar:shield-warning-bold-duotone"
                className={`w-4 h-4 ${isLight ? 'text-amber-600' : 'text-amber-300'}`}
              />{' '}
              Admin Panel
            </Link>
          ) : (
            <Link href="/Credit" className={getNavLinkClass(isCreditPage)}>
              <AppIcon name="solar:stars-minimalistic-bold-duotone" className="w-4 h-4" /> Kredit
            </Link>
          )}
        </div>

        {/* Actions: Toggle Light/Dark di Tengah antara Kredit/Admin dan + Buat Quiz */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {isAdminRole ? (
            <Link
              href="/Admin"
              title="Buka Admin Developer Panel"
              className={`md:hidden inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border text-xs font-semibold ${
                isLight
                  ? 'bg-amber-50 border-amber-300 text-amber-800'
                  : 'bg-amber-500/15 border-amber-400/40 text-amber-200'
              }`}
            >
              <AppIcon name="solar:shield-warning-bold-duotone" className="w-4 h-4" />
              <span>Admin</span>
            </Link>
          ) : (
            <Link
              href="/Credit"
              title="Halaman Kredit & Tim Pengembang"
              className={`md:hidden inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border text-xs font-semibold ${
                isLight
                  ? 'bg-[#E1E8F0] border-[#C4D2E1] text-[#0A1B2E]'
                  : 'bg-[#1B3B5A] border-[#557392] text-[#F2F6FB]'
              }`}
            >
              <AppIcon name="solar:stars-minimalistic-bold-duotone" className="w-4 h-4" />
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
            className={`lg:hidden p-2 rounded-xl border cursor-pointer transition-colors ${
              isLight
                ? 'bg-[#E1E8F0] border-[#C4D2E1] text-[#0A1B2E] hover:bg-[#C4D2E1]/60'
                : 'bg-[#1B3B5A] border-[#557392] text-[#F2F6FB] hover:bg-[#34506D]'
            }`}
          >
            <AppIcon name="solar:magnifer-bold-duotone" className="w-4 h-4" />
          </button>

          <ThemeToggleSwitch />

          <button
            type="button"
            onClick={onOpenCreateQuiz}
            className={`flex items-center gap-2 px-4 py-2 text-xs md:text-sm font-bold rounded-xl whitespace-nowrap transition-colors cursor-pointer ${
              isLight
                ? 'bg-[#1D4ED8] hover:bg-[#1E40AF] text-white'
                : 'bg-[#F2F6FB] hover:bg-[#E1E8F0] text-[#0A1B2E]'
            }`}
          >
            <AppIcon name="solar:add-circle-bold-duotone" className="w-4 h-4" />
            <span>{role === 'Student' ? 'Buat Quiz Latihan' : 'Buat Quiz'}</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            title="Keluar Akun"
            className={`flex items-center gap-1.5 px-3 py-2 border text-xs font-semibold rounded-xl transition-colors whitespace-nowrap cursor-pointer ${
              isLight
                ? 'bg-[#E1E8F0] hover:bg-rose-600 border-[#C4D2E1] hover:border-rose-600 text-[#0A1B2E] hover:text-white'
                : 'bg-[#1B3B5A] hover:bg-rose-600/80 border-[#34506D] hover:border-rose-400 text-[#E1E8F0] hover:text-white'
            }`}
          >
            <AppIcon name="solar:logout-2-bold-duotone" className="w-4 h-4" />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Search Drawer */}
      {mobileSearchOpen && (
        <div className="lg:hidden max-w-7xl mx-auto pt-3 relative">
          <div className="relative flex items-center">
            <AppIcon
              name="solar:magnifer-bold-duotone"
              className={`absolute left-3.5 w-4 h-4 pointer-events-none ${
                isLight ? 'text-[#557392]' : 'text-[#A1B2C4]'
              }`}
            />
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
              className={`w-full pl-10 pr-8 py-2 border rounded-xl text-sm focus:outline-none ${
                isLight
                  ? 'bg-[#F2F6FB] border-[#C4D2E1] text-[#0A1B2E] placeholder-[#557392] focus:border-[#557392]'
                  : 'bg-[#112A46] border-[#34506D] text-[#F2F6FB] placeholder-[#A1B2C4] focus:border-[#C4D2E1]'
              }`}
            />
            {searchValue && (
              <button
                type="button"
                onClick={() => updateSearch('')}
                aria-label="Hapus pencarian"
                className={`absolute right-2.5 p-1 rounded-full cursor-pointer ${
                  isLight
                    ? 'text-[#557392] hover:text-[#0A1B2E]'
                    : 'text-[#A1B2C4] hover:text-[#F2F6FB]'
                }`}
              >
                <AppIcon name="solar:close-circle-bold-duotone" className="w-4 h-4" />
              </button>
            )}
          </div>
          {dropdownOpen && renderSearchDropdown()}
        </div>
      )}
    </nav>
  );
}
