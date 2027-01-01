'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  GraduationCap,
  Loader2,
  User as UserIcon,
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
import ThemeToggle from '@/app/components/ThemeToggle';
import AppIcon from '@/app/components/AppIcon';

type SearchTabFilter = 'all' | 'teacher' | 'recommended';
type NavAccent = 'blue' | 'amber' | 'emerald' | 'coral' | 'violet';

interface DashboardNavbarProps {
  role?: string;
  onOpenCreateQuiz: () => void;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  quizzes?: CreatedQuizRecord[];
}

const NAV_ACCENT_STYLES: Record<
  NavAccent,
  { active: string; idle: string }
> = {
  blue: {
    active:
      'bg-blue-500/12 text-blue-700 dark:text-blue-400 font-bold border-b-2 border-blue-500',
    idle: 'text-text-secondary hover:text-blue-700 dark:hover:text-blue-400 hover:bg-blue-500/10 font-semibold border-b-2 border-transparent',
  },
  amber: {
    active:
      'bg-amber-500/14 text-amber-700 dark:text-amber-400 font-bold border-b-2 border-amber-500',
    idle: 'text-text-secondary hover:text-amber-700 dark:hover:text-amber-400 hover:bg-amber-500/10 font-semibold border-b-2 border-transparent',
  },
  emerald: {
    active:
      'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 font-bold border-b-2 border-emerald-500',
    idle: 'text-text-secondary hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-emerald-500/10 font-semibold border-b-2 border-transparent',
  },
  coral: {
    active:
      'bg-orange-500/12 text-orange-700 dark:text-orange-400 font-bold border-b-2 border-orange-500',
    idle: 'text-text-secondary hover:text-orange-700 dark:hover:text-orange-400 hover:bg-orange-500/10 font-semibold border-b-2 border-transparent',
  },
  violet: {
    active:
      'bg-violet-500/12 text-violet-700 dark:text-violet-400 font-bold border-b-2 border-violet-500',
    idle: 'text-text-secondary hover:text-violet-700 dark:hover:text-violet-400 hover:bg-violet-500/10 font-semibold border-b-2 border-transparent',
  },
};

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
    return [...source]
      .filter((quiz) => {
        const record = quiz as CreatedQuizRecord & {
          type?: string;
          isExam?: boolean;
          isPrivate?: boolean;
        };
        if (record.isExam === true || record.isPrivate === true) return false;
        const mode = String(record.mode ?? '').trim().toLowerCase();
        const type = String(record.type ?? '').trim().toLowerCase();
        const visibility = String(record.visibility ?? 'PUBLIC')
          .trim()
          .toUpperCase();
        return (
          mode !== 'ulangan' && type !== 'ulangan' && visibility !== 'PRIVATE'
        );
      })
      .sort(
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

  const isBeranda = pathname === '/Dashboard';
  const isAchievement = pathname?.startsWith('/Achievement');
  const isProgress = pathname?.startsWith('/Progress');
  const isKelas = pathname?.startsWith('/Class');
  const isAdminPage = pathname?.startsWith('/Admin');
  const isCreditPage = pathname?.startsWith('/Credit');
  const isAdminRole = role === 'Admin';

  const getNavLinkClass = (accent: NavAccent, isActive?: boolean) =>
    `inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[13px] whitespace-nowrap transition-all duration-200 ease-out ${
      isActive ? NAV_ACCENT_STYLES[accent].active : NAV_ACCENT_STYLES[accent].idle
    }`;

  const teacherCount = allQuizzes.filter((q) => q.authorRole === 'Teacher').length;
  const recommendedCount = allQuizzes.filter((q) => q.mode === 'Latihan').length;

  const renderSearchDropdown = () => (
    <div className="absolute right-0 lg:left-0 top-full mt-2 w-full min-w-[320px] sm:w-[440px] max-w-[92vw] bg-surface border-[1.5px] border-slate-300 dark:border-indigo-500/30 border-b-4 border-b-slate-300/90 dark:border-b-border-tactile rounded-2xl shadow-xl dark:shadow-[0_18px_40px_rgba(0,0,0,0.6)] overflow-hidden z-50">
      {/* Header & Filter Tabs */}
      <div className="p-3.5 border-b border-border-subtle bg-inset space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-bold text-text-primary tabular-nums">
            {searchValue.trim()
              ? `Hasil Pencarian (${filteredQuizzes.length})`
              : `Semua Quiz Tercatat (${allQuizzes.length})`}
          </span>
          {pathname === '/Dashboard' && searchValue.trim() && (
            <button
              type="button"
              onClick={() => setDropdownOpen(false)}
              className="text-accent-text hover:underline font-semibold cursor-pointer"
            >
              Tampilkan di Beranda
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all duration-200 ease-out cursor-pointer tabular-nums ${
              activeTab === 'all'
                ? 'bg-accent text-white border-b-2 border-accent-lip'
                : 'bg-surface text-text-secondary hover:text-text-primary border border-border-subtle'
            }`}
          >
            Semua ({allQuizzes.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('teacher')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all duration-200 ease-out cursor-pointer tabular-nums ${
              activeTab === 'teacher'
                ? 'bg-violet text-white border-b-2 border-violet-lip'
                : 'bg-surface text-text-secondary hover:text-text-primary border border-border-subtle'
            }`}
          >
            Quiz Guru ({teacherCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('recommended')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all duration-200 ease-out cursor-pointer tabular-nums ${
              activeTab === 'recommended'
                ? 'bg-success text-[#0F131F] border-b-2 border-success-lip'
                : 'bg-surface text-text-secondary hover:text-text-primary border border-border-subtle'
            }`}
          >
            Rekomendasi ({recommendedCount})
          </button>
        </div>
      </div>

      {/* Results List */}
      <div className="max-h-80 overflow-y-auto divide-y divide-border-subtle">
        {loadingQuizzes && allQuizzes.length === 0 ? (
          <div className="py-8 flex flex-col items-center justify-center gap-2 text-xs text-text-secondary">
            <Loader2 className="w-5 h-5 animate-spin text-accent" />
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
                className="w-full text-left px-3.5 py-3 hover:bg-inset transition-colors duration-200 flex items-center justify-between gap-3 cursor-pointer group"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-text-secondary tabular-nums">
                    <span
                      className={`font-bold ${
                        isUlangan ? 'text-danger-text' : 'text-success-text'
                      }`}
                    >
                      {quiz.mode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatSchoolLevel(quiz.schoolLevel)}</span>
                    {isTeacherQuiz && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-violet-text font-semibold">
                          <GraduationCap className="w-3 h-3" />
                          Guru
                        </span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-text-muted">
                      #{quiz.gameCode}
                    </span>
                  </div>

                  <p className="text-sm font-bold text-text-primary group-hover:text-accent-text truncate transition-colors">
                    {quiz.title}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-text-secondary">
                    <span className="inline-flex items-center gap-1 truncate max-w-36">
                      <BookOpen className="w-3 h-3 text-text-muted shrink-0" />
                      <span className="truncate">{quiz.subject}</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {quiz.questions?.length || 0} Soal
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 truncate max-w-36">
                      <UserIcon className="w-3 h-3 text-text-muted shrink-0" />
                      <span className="truncate">{quiz.authorName}</span>
                    </span>
                  </div>
                </div>

                <div className="w-8 h-8 rounded-xl bg-accent-soft border border-accent/30 group-hover:bg-accent text-accent-text group-hover:text-white flex items-center justify-center shrink-0 transition-all duration-200">
                  <AppIcon name="solar:play-bold-duotone" size={15} />
                </div>
              </button>
            );
          })
        ) : (
          <div className="py-8 px-4 text-center text-xs text-text-secondary">
            Tidak ada quiz yang cocok dengan &ldquo;{searchValue.trim()}&rdquo;.
          </div>
        )}
      </div>
    </div>
  );

  return (
    <nav className="sticky top-0 z-40 w-full bg-white/95 dark:bg-[#121829]/95 backdrop-blur-md border-b border-slate-200/90 dark:border-indigo-500/20 shadow-sm dark:shadow-none transition-colors duration-200">
      {/* Top 3px Brand Spectrum Accent Strip */}
      <div
        aria-hidden="true"
        className="h-[3px] w-full bg-linear-to-r from-[#3B82F6] via-[#8B5CF6] to-[#F59E0B]"
      />

      <div className="max-w-[1380px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-3">
        {/* Left: Brand + Primary Navigation */}
        <div className="flex items-center gap-4 min-w-0">
          <Link href="/Dashboard" className="flex items-center gap-2.5 shrink-0">
            <Image
              src="/quiz-rush-logo.svg"
              alt="QuizRush"
              width={36}
              height={36}
              className="w-9 h-9 object-contain"
            />
            <span className="font-heading text-lg font-bold tracking-tight text-text-primary hidden sm:inline">
              Quiz<span className="text-accent">Rush</span>
            </span>
          </Link>

          <div
            aria-hidden="true"
            className="hidden md:block h-5 w-px bg-border-subtle"
          />

          <div className="hidden md:flex items-center gap-1">
            <Link href="/Dashboard" className={getNavLinkClass('blue', isBeranda)}>
              <AppIcon
                name="solar:home-2-bold-duotone"
                size={18}
                className="text-blue-500"
              />
              <span>Beranda</span>
            </Link>

            <Link
              href="/Achievement"
              className={getNavLinkClass('amber', isAchievement)}
            >
              <AppIcon name="fluent-color:trophy-24" size={18} />
              <span>Achievement</span>
            </Link>

            <Link
              href="/Progress"
              className={getNavLinkClass('emerald', isProgress)}
            >
              <AppIcon
                name="solar:graph-up-bold-duotone"
                size={18}
                className="text-emerald-500"
              />
              <span>Progress</span>
            </Link>

            <Link href="/Class" className={getNavLinkClass('coral', isKelas)}>
              <AppIcon
                name="solar:users-group-rounded-bold-duotone"
                size={18}
                className="text-orange-500"
              />
              <span>Kelas</span>
            </Link>

            {isAdminRole ? (
              <Link
                href="/Admin"
                className={getNavLinkClass('amber', isAdminPage)}
              >
                <AppIcon
                  name="solar:shield-star-bold-duotone"
                  size={18}
                  className="text-amber-500"
                />
                <span>Admin</span>
              </Link>
            ) : (
              <Link
                href="/Credit"
                className={getNavLinkClass('violet', isCreditPage)}
              >
                <AppIcon
                  name="solar:stars-bold-duotone"
                  size={18}
                  className="text-violet-500"
                />
                <span>Kredit</span>
              </Link>
            )}
          </div>
        </div>

        {/* Right: Search + ThemeToggle + Tactile Primary CTA + Logout */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Desktop Search */}
          <div
            ref={searchContainerRef}
            className="hidden xl:flex items-center relative w-56 2xl:w-64"
          >
            <AppIcon
              name="solar:magnifer-bold-duotone"
              size={17}
              className="absolute left-3 text-indigo-500 dark:text-indigo-400 pointer-events-none"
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
              placeholder="Cari quiz..."
              aria-label="Temukan quiz"
              className="w-full pl-9 pr-8 py-2 bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle rounded-xl text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all duration-200"
            />
            {searchValue && (
              <button
                type="button"
                onClick={() => updateSearch('')}
                aria-label="Hapus pencarian"
                className="absolute right-2 p-1 rounded-md text-text-muted hover:text-text-primary cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            {dropdownOpen && renderSearchDropdown()}
          </div>

          {/* Mobile/Tablet Search Trigger */}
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
            className="xl:hidden p-2 rounded-xl bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle text-text-secondary hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-400 transition-all duration-200 cursor-pointer"
          >
            <AppIcon name="solar:magnifer-bold-duotone" size={18} />
          </button>

          {/* Mobile shortcut Admin/Kredit */}
          {isAdminRole ? (
            <Link
              href="/Admin"
              title="Buka Admin Developer Panel"
              className="md:hidden inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-amber-500/15 border border-amber-500/35 text-reward-text text-xs font-bold"
            >
              <AppIcon name="solar:shield-star-bold-duotone" size={16} />
              <span>Admin</span>
            </Link>
          ) : (
            <Link
              href="/Credit"
              title="Halaman Kredit & Tim Pengembang"
              className="md:hidden inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-violet-500/10 border border-violet-500/30 text-violet-text text-xs font-semibold"
            >
              <AppIcon name="solar:stars-bold-duotone" size={16} />
              <span>Kredit</span>
            </Link>
          )}

          {/* Saklar Tema Dark / Light */}
          <ThemeToggle />

          {/* Tactile Primary CTA */}
          <button
            type="button"
            onClick={onOpenCreateQuiz}
            className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 bg-accent hover:bg-accent-hover text-white text-xs sm:text-[13px] font-bold rounded-xl border-b-4 border-accent-lip active:border-b-0 active:translate-y-[2px] transition-all duration-200 ease-out whitespace-nowrap cursor-pointer"
          >
            <AppIcon name="solar:add-circle-bold-duotone" size={18} />
            <span className="hidden xs:inline sm:inline">
              {role === 'Student' ? 'Buat Latihan' : 'Buat Quiz'}
            </span>
          </button>

          {/* Logout */}
          <button
            type="button"
            onClick={handleLogout}
            title="Keluar Akun"
            aria-label="Keluar Akun"
            className="inline-flex items-center gap-1.5 p-2 sm:px-3 sm:py-2 bg-inset hover:bg-danger-soft border-[1.5px] border-slate-300 dark:border-border-subtle hover:border-danger/45 text-text-secondary hover:text-danger-text text-xs font-semibold rounded-xl transition-all duration-200 whitespace-nowrap cursor-pointer"
          >
            <AppIcon name="solar:logout-2-bold-duotone" size={18} />
            <span className="hidden 2xl:inline">Keluar</span>
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Search Drawer */}
      {mobileSearchOpen && (
        <div className="xl:hidden max-w-[1380px] mx-auto px-4 md:px-6 pb-3 relative">
          <div className="relative flex items-center">
            <AppIcon
              name="solar:magnifer-bold-duotone"
              size={17}
              className="absolute left-3 text-indigo-500 dark:text-indigo-400 pointer-events-none"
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
              className="w-full pl-9 pr-8 py-2 bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle rounded-xl text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
            {searchValue && (
              <button
                type="button"
                onClick={() => updateSearch('')}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 p-1 rounded-md text-text-muted hover:text-text-primary cursor-pointer"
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
