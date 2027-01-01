'use client';

import React, { FormEvent, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Gamepad2,
  Home,
  PlusCircle,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Trophy,
  UserCog,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { useOwlBot, OwlMood } from './OwlBotContext';
<<<<<<< HEAD
import QuizRushOwlMascot from './QuizRushOwlMascot';
=======
import QuizRushOwlMascot, { OwlIdleAction } from './QuizRushOwlMascot';

const IDLE_ACTION_SEQUENCE: OwlIdleAction[] = [
  'read',
  'capDrop',
  'think',
  'dance',
];
>>>>>>> b21b9b5 (KACAU)

interface NavShortcutItem {
  href: string;
  label: string;
  desc: string;
  icon: React.ReactNode;
  accentClass: string;
  matchPrefix: string;
}

function getMoodStyle(mood: OwlMood): {
  owlGlow: string;
  bubbleBorder: string;
  bubbleHeaderColor: string;
  badgeStyle: string;
  motionClass: string;
} {
  switch (mood) {
    case 'correct':
    case 'celebrate':
      return {
<<<<<<< HEAD
        owlGlow:
          'drop-shadow-[0_10px_18px_rgba(0,0,0,0.65)] drop-shadow-[0_0_18px_rgba(16,185,129,0.65)]',
        bubbleBorder:
          'border-emerald-400/75 bg-linear-to-br from-[#0e2d2b]/96 via-[#111c3a]/96 to-[#0b1026]/96 shadow-[0_14px_38px_rgba(0,0,0,0.65),0_0_24px_rgba(16,185,129,0.3)]',
        bubbleHeaderColor: 'text-emerald-300',
        badgeStyle:
          'bg-emerald-400/20 border-emerald-300/60 text-emerald-200',
        motionClass: 'animate-owl-happy-hop',
      };
    case 'wrong':
      return {
        owlGlow:
          'drop-shadow-[0_10px_18px_rgba(0,0,0,0.65)] drop-shadow-[0_0_18px_rgba(244,63,94,0.6)]',
        bubbleBorder:
          'border-rose-400/75 bg-linear-to-br from-[#2d1326]/96 via-[#161736]/96 to-[#0b1026]/96 shadow-[0_14px_38px_rgba(0,0,0,0.65),0_0_24px_rgba(244,63,94,0.28)]',
        bubbleHeaderColor: 'text-rose-300',
        badgeStyle: 'bg-rose-500/20 border-rose-400/55 text-rose-200',
        motionClass: 'animate-owl-sad-wobble',
=======
        owlGlow: 'drop-shadow-[0_0_18px_rgba(16,185,129,0.65)]',
        bubbleBorder:
          'border-emerald-400 bg-[#F2F6FB] text-[#0A1B2E] shadow-xl shadow-[#0A1B2E]/35',
        bubbleHeaderColor: 'text-emerald-700',
        badgeStyle:
          'bg-emerald-50 border-emerald-300 text-emerald-800',
        motionClass: '',
      };
    case 'wrong':
      return {
        owlGlow: 'drop-shadow-[0_0_16px_rgba(244,63,94,0.65)]',
        bubbleBorder:
          'border-rose-400 bg-[#F2F6FB] text-[#0A1B2E] shadow-xl shadow-[#0A1B2E]/35',
        bubbleHeaderColor: 'text-rose-700',
        badgeStyle: 'bg-rose-50 border-rose-300 text-rose-800',
        motionClass: '',
>>>>>>> b21b9b5 (KACAU)
      };
    case 'partial':
    case 'alert':
    case 'encourage':
      return {
<<<<<<< HEAD
        owlGlow:
          'drop-shadow-[0_10px_18px_rgba(0,0,0,0.65)] drop-shadow-[0_0_18px_rgba(251,191,36,0.55)]',
        bubbleBorder:
          'border-amber-400/75 bg-linear-to-br from-[#2b2114]/96 via-[#141a38]/96 to-[#0b1026]/96 shadow-[0_14px_38px_rgba(0,0,0,0.65),0_0_24px_rgba(251,191,36,0.25)]',
        bubbleHeaderColor: 'text-amber-300',
        badgeStyle: 'bg-amber-400/20 border-amber-300/60 text-amber-200',
        motionClass: 'animate-owl-float',
      };
    default:
      return {
        owlGlow:
          'drop-shadow-[0_10px_18px_rgba(0,0,0,0.65)] drop-shadow-[0_0_16px_rgba(34,211,238,0.48)]',
        bubbleBorder:
          'border-cyan-400/65 bg-linear-to-br from-[#132246]/96 via-[#101836]/96 to-[#0b1026]/96 shadow-[0_14px_38px_rgba(0,0,0,0.65),0_0_24px_rgba(34,211,238,0.25)]',
        bubbleHeaderColor: 'text-cyan-300',
        badgeStyle: 'bg-cyan-500/20 border-cyan-400/55 text-cyan-200',
        motionClass: 'animate-owl-float',
=======
        owlGlow: 'drop-shadow-[0_10px_18px_rgba(10,27,46,0.45)]',
        bubbleBorder:
          'border-amber-400 bg-[#F2F6FB] text-[#0A1B2E] shadow-xl shadow-[#0A1B2E]/35',
        bubbleHeaderColor: 'text-amber-700',
        badgeStyle: 'bg-amber-50 border-amber-300 text-amber-800',
        motionClass: '',
      };
    default:
      return {
        owlGlow: 'drop-shadow-[0_10px_18px_rgba(10,27,46,0.45)]',
        bubbleBorder:
          'border-[#C4D2E1] bg-[#F2F6FB] text-[#0A1B2E] shadow-xl shadow-[#0A1B2E]/35',
        bubbleHeaderColor: 'text-[#112A46]',
        badgeStyle: 'bg-[#E1E8F0] border-[#C4D2E1] text-[#34506D]',
        motionClass: '',
>>>>>>> b21b9b5 (KACAU)
      };
  }
}

export default function QuizRushOwlBot() {
  const router = useRouter();
  const pathname = usePathname();
  const {
    user,
    isAuthenticated,
    isUlanganPlaying,
    isLatihanPlaying,
    mood,
    bubble,
    reportPathname,
    dismissBubble,
  } = useOwlBot();

  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [dockMinimized, setDockMinimized] = useState<boolean>(false);
<<<<<<< HEAD
  const [quickCode, setQuickCode] = useState<string>('');
  const containerRef = useRef<HTMLDivElement>(null);
=======
  const [isOwlHovered, setIsOwlHovered] = useState<boolean>(false);
  const [idleAction, setIdleAction] = useState<OwlIdleAction>('none');
  const [hoverReactionIdx, setHoverReactionIdx] = useState<number>(0);
  const [quickCode, setQuickCode] = useState<string>('');
  const containerRef = useRef<HTMLDivElement>(null);
  const idleSequenceIdxRef = useRef<number>(0);

  // Siklus aksi otomatis berkala tiap beberapa detik: baca buku, topi jatuh, berpikir, & joget
  useEffect(() => {
    if (
      !isAuthenticated ||
      !user ||
      isUlanganPlaying ||
      dockMinimized ||
      menuOpen ||
      mood !== 'idle'
    ) {
      const stopTimer = setTimeout(() => setIdleAction('none'), 0);
      return () => clearTimeout(stopTimer);
    }

    let actionEndTimer: ReturnType<typeof setTimeout> | null = null;
    const triggerNextIdleAction = () => {
      const nextAction =
        IDLE_ACTION_SEQUENCE[
          idleSequenceIdxRef.current % IDLE_ACTION_SEQUENCE.length
        ];
      idleSequenceIdxRef.current += 1;
      setIdleAction(nextAction);
      if (actionEndTimer) clearTimeout(actionEndTimer);
      actionEndTimer = setTimeout(() => {
        setIdleAction('none');
      }, 4600);
    };

    const initialTimer = setTimeout(triggerNextIdleAction, 2600);
    const interval = setInterval(triggerNextIdleAction, 9000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
      if (actionEndTimer) clearTimeout(actionEndTimer);
    };
  }, [isAuthenticated, user, isUlanganPlaying, dockMinimized, menuOpen, mood]);
>>>>>>> b21b9b5 (KACAU)

  // Sinkronkan perubahan URL ke OwlBotContext dari dalam Suspense boundary
  useEffect(() => {
    reportPathname(pathname);
  }, [pathname, reportPathname]);

  // Tutup menu otomatis saat pindah halaman atau masuk mode Ulangan
  useEffect(() => {
    const timer = setTimeout(() => {
      setMenuOpen(false);
    }, 0);
    return () => clearTimeout(timer);
  }, [pathname, isUlanganPlaying]);

  // Munculkan kembali dari mode minimize apabila ada reaksi baru saat Quiz Latihan
  useEffect(() => {
    if (bubble && isLatihanPlaying && dockMinimized) {
      const timer = setTimeout(() => {
        setDockMinimized(false);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [bubble, isLatihanPlaying, dockMinimized]);

  // Klik di luar panel atau tombol ESC akan menutup panel shortcut
  useEffect(() => {
    if (!menuOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  // Wajib sembunyi jika belum login ATAU sedang mengerjakan Quiz Ulangan
  if (!isAuthenticated || !user || isUlanganPlaying) {
    return null;
  }

  const isStudent = user.role === 'Student';
  const isAdmin = user.role === 'Admin';

  const shortcuts: NavShortcutItem[] = [
    {
      href: '/Dashboard',
      label: 'Beranda',
      desc: 'Kuis & Tantangan',
      icon: <Home className="w-4 h-4" />,
      accentClass: 'text-cyan-300 bg-cyan-500/15 border-cyan-400/35',
      matchPrefix: '/Dashboard',
    },
    {
      href: '/Achievement',
      label: 'Achievement',
      desc: 'Misi & 16 Badge',
      icon: <Trophy className="w-4 h-4" />,
      accentClass: 'text-amber-300 bg-amber-500/15 border-amber-400/35',
      matchPrefix: '/Achievement',
    },
    {
      href: '/Progress',
      label: 'My Progress',
      desc: 'Grafik & Riwayat',
      icon: <TrendingUp className="w-4 h-4" />,
      accentClass: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/35',
      matchPrefix: '/Progress',
    },
    {
      href: '/Class',
      label: 'Ruang Kelas',
      desc: 'Materi & Tugas',
      icon: <Users className="w-4 h-4" />,
      accentClass: 'text-sky-300 bg-sky-500/15 border-sky-400/35',
      matchPrefix: '/Class',
    },
    {
      href: '/Shop',
      label: 'Power-Up Shop',
      desc: '24 Item & Koin',
      icon: <ShoppingBag className="w-4 h-4" />,
      accentClass: 'text-purple-300 bg-purple-500/15 border-purple-400/35',
      matchPrefix: '/Shop',
    },
    {
      href: '/Createquiz',
      label: isStudent ? 'Buat Latihan' : 'Buat Quiz',
      desc: 'Studio Soal',
      icon: <PlusCircle className="w-4 h-4" />,
      accentClass: 'text-indigo-300 bg-indigo-500/15 border-indigo-400/35',
      matchPrefix: '/Createquiz',
    },
    {
      href: '/Account',
      label: 'Akun & Quizku',
      desc: 'Profil & Kode',
      icon: <UserCog className="w-4 h-4" />,
      accentClass: 'text-pink-300 bg-pink-500/15 border-pink-400/35',
      matchPrefix: '/Account',
    },
    isAdmin
      ? {
          href: '/Admin',
          label: 'Admin Panel',
          desc: 'Moderasi Sistem',
          icon: <ShieldAlert className="w-4 h-4" />,
          accentClass: 'text-amber-200 bg-amber-500/20 border-amber-400/50',
          matchPrefix: '/Admin',
        }
      : {
          href: '/Credit',
          label: 'Kredit & Info',
          desc: 'Tentang QuizRush',
          icon: <Sparkles className="w-4 h-4" />,
          accentClass: 'text-teal-300 bg-teal-500/15 border-teal-400/35',
          matchPrefix: '/Credit',
        },
  ];

  if (isAdmin) {
    shortcuts.push({
      href: '/Credit',
      label: 'Kredit & Info',
      desc: 'Tentang QuizRush',
      icon: <Sparkles className="w-4 h-4" />,
      accentClass: 'text-teal-300 bg-teal-500/15 border-teal-400/35',
      matchPrefix: '/Credit',
    });
  }

  const moodStyle = getMoodStyle(mood);

  const handleQuickCodeSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleaned = quickCode.trim();
    if (!cleaned) return;
    setQuickCode('');
    setMenuOpen(false);
    router.push(`/Play/${encodeURIComponent(cleaned)}`);
  };

  const handleNavigate = (href: string) => {
    setMenuOpen(false);
    router.push(href);
  };

  // Mode terlipat tipis di tepi kiri layar jika user ingin ruang ekstra
  if (dockMinimized) {
    return (
      <div className="fixed bottom-4 left-0 z-45 select-none">
        <button
          type="button"
          onClick={() => setDockMinimized(false)}
<<<<<<< HEAD
          title="Tampilkan Bot Burung Hantu Rushi"
          className="group flex items-center gap-1.5 pl-2 pr-3 py-2 rounded-r-2xl bg-[#101838]/95 hover:bg-[#17234f] border border-l-0 border-cyan-400/60 shadow-[0_0_20px_rgba(34,211,238,0.3)] text-cyan-200 transition-all cursor-pointer"
        >
          <QuizRushOwlMascot mood={mood} className="w-8 h-8" />
          <ChevronRight className="w-4 h-4 text-cyan-300 group-hover:translate-x-0.5 transition-transform" />
=======
          title="Tampilkan Bot Burung Hantu Wowo"
          className="group flex items-center gap-1.5 pl-2 pr-3 py-2 rounded-r-xl bg-[#F2F6FB] hover:bg-[#E1E8F0] border border-l-0 border-[#C4D2E1] shadow-lg text-[#112A46] transition-colors cursor-pointer"
        >
          <QuizRushOwlMascot mood={mood} className="w-8 h-8" />
          <ChevronRight className="w-4 h-4 text-[#557392] group-hover:translate-x-0.5 transition-transform" />
>>>>>>> b21b9b5 (KACAU)
        </button>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
<<<<<<< HEAD
      className="fixed bottom-3.5 left-3.5 sm:bottom-5 sm:left-5 z-45 flex flex-col items-start select-none"
    >
      {/* PANEL SHORTCUT NAVIGASI (TERBUKA SAAT MASKOT DIKLIK) */}
      {menuOpen && (
        <div className="mb-3 w-[306px] sm:w-[348px] max-w-[calc(100vw-1.75rem)] rounded-3xl bg-[#0e1430]/96 backdrop-blur-xl border-2 border-cyan-400/50 shadow-[0_20px_55px_rgba(0,0,0,0.78),0_0_30px_rgba(34,211,238,0.22)] overflow-hidden animate-owl-bubble-in">
          {/* Header Panel */}
          <div className="px-4 py-3.5 bg-linear-to-r from-[#162352] via-[#121a3d] to-[#1c1646] border-b border-white/10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <QuizRushOwlMascot
                mood={mood}
                className="w-11 h-11 shrink-0 drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)]"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-xs sm:text-sm font-black text-white truncate">
                    Rushi • Bot Navigasi
                  </h3>
                  <span className="px-1.5 py-0.5 rounded-full bg-cyan-400/20 border border-cyan-300/45 text-[9px] font-extrabold text-cyan-200">
                    ONLINE
                  </span>
                </div>
                <p className="text-[11px] text-cyan-200/80 truncate">
                  Hai, <strong className="text-white">{user.name}</strong>! Mau ke mana?
=======
      className="fixed bottom-4 left-0 sm:bottom-5 sm:left-0 z-45 flex flex-col items-start select-none"
    >
      {/* PANEL SHORTCUT NAVIGASI (TERBUKA SAAT MASKOT DIKLIK) */}
      {menuOpen && (
        <div className="mb-3 ml-3.5 sm:ml-5 w-[306px] sm:w-[348px] max-w-[calc(100vw-1.75rem)] rounded-2xl bg-[#F2F6FB] border border-[#C4D2E1] shadow-2xl shadow-[#0A1B2E]/45 overflow-hidden animate-owl-bubble-in text-[#0A1B2E]">
          {/* Header Panel */}
          <div className="px-4 py-3 bg-[#112A46] border-b border-[#34506D] flex items-center justify-between gap-2 text-[#F2F6FB]">
            <div className="flex items-center gap-2.5 min-w-0">
              <QuizRushOwlMascot
                mood={mood}
                className="w-10 h-10 shrink-0 drop-shadow-[0_4px_8px_rgba(0,0,0,0.4)]"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="font-heading text-xs sm:text-sm font-bold text-[#F2F6FB] truncate">
                    Wowo • Navigasi
                  </h3>
                  <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/40 text-[9px] font-bold text-emerald-200">
                    ONLINE
                  </span>
                </div>
                <p className="text-[11px] text-[#C4D2E1] truncate">
                  Hai, <strong className="text-[#F2F6FB]">{user.name}</strong>! Mau ke mana?
>>>>>>> b21b9b5 (KACAU)
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Tutup menu navigasi"
<<<<<<< HEAD
              className="p-1.5 rounded-full bg-white/5 hover:bg-white/15 text-gray-300 hover:text-white transition-colors cursor-pointer shrink-0"
=======
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[#C4D2E1] hover:text-white transition-colors cursor-pointer shrink-0"
>>>>>>> b21b9b5 (KACAU)
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Info Arena Latihan Aktif */}
          {isLatihanPlaying && (
<<<<<<< HEAD
            <div className="px-4 py-2 bg-amber-500/15 border-b border-amber-400/30 flex items-center gap-2 text-[11px] text-amber-200 font-semibold">
              <Gamepad2 className="w-3.5 h-3.5 text-amber-300 shrink-0" />
=======
            <div className="px-4 py-2 bg-amber-50 border-b border-amber-200 flex items-center gap-2 text-[11px] text-amber-800 font-semibold">
              <Gamepad2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
>>>>>>> b21b9b5 (KACAU)
              <span>Sedang di Arena Latihan • Pilih menu untuk berpindah</span>
            </div>
          )}

          {/* Input Cepat Kode Game */}
          <form
            onSubmit={handleQuickCodeSubmit}
<<<<<<< HEAD
            className="px-3.5 pt-3 pb-2 border-b border-white/10 bg-[#0a0f26]/65"
          >
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Gamepad2 className="w-3.5 h-3.5 text-cyan-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
=======
            className="px-3.5 pt-3 pb-2.5 border-b border-[#C4D2E1] bg-[#E1E8F0]"
          >
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Gamepad2 className="w-3.5 h-3.5 text-[#557392] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
>>>>>>> b21b9b5 (KACAU)
                <input
                  type="text"
                  value={quickCode}
                  onChange={(e) => setQuickCode(e.target.value)}
                  maxLength={10}
                  placeholder="Pintasan kode kuis (6 digit)..."
<<<<<<< HEAD
                  className="w-full pl-8 pr-2.5 py-2 rounded-xl bg-[#141c3d] border border-cyan-500/35 focus:border-cyan-300 text-xs text-white placeholder-gray-400 focus:outline-none"
=======
                  className="w-full pl-8 pr-2.5 py-2 rounded-xl bg-[#F2F6FB] border border-[#C4D2E1] focus:border-[#557392] text-xs text-[#0A1B2E] placeholder-[#7A8CA6] focus:outline-none"
>>>>>>> b21b9b5 (KACAU)
                />
              </div>
              <button
                type="submit"
                disabled={!quickCode.trim()}
<<<<<<< HEAD
                className="px-3 py-2 rounded-xl bg-linear-to-r from-cyan-400 to-blue-500 hover:brightness-110 text-[#071324] text-xs font-black disabled:opacity-40 cursor-pointer transition-all shrink-0"
=======
                className="qr-btn-cyan px-3.5 py-2 rounded-xl text-xs font-bold disabled:opacity-40 cursor-pointer shrink-0"
>>>>>>> b21b9b5 (KACAU)
              >
                Main
              </button>
            </div>
          </form>

          {/* Grid Pintasan Halaman */}
          <div className="p-3 grid grid-cols-2 gap-2 max-h-[52vh] overflow-y-auto">
            {shortcuts.map((item) => {
              const isActive =
                item.href === '/Dashboard'
                  ? pathname === '/Dashboard'
                  : Boolean(pathname?.startsWith(item.matchPrefix));

              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => handleNavigate(item.href)}
<<<<<<< HEAD
                  className={`group p-2.5 rounded-2xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-cyan-500/20 border-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.22)]'
                      : 'bg-[#151d3f]/80 hover:bg-[#1b2550] border-white/10 hover:border-cyan-400/45'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${item.accentClass}`}
=======
                  className={`group p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#557392] border-[#34506D] text-[#F2F6FB]'
                      : 'bg-[#FFFFFF] hover:bg-[#E1E8F0] border-[#C4D2E1] hover:border-[#7A8CA6]'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
                      isActive
                        ? 'bg-[#112A46] border-[#34506D] text-[#F2F6FB]'
                        : 'bg-[#E1E8F0] border-[#C4D2E1] text-[#34506D]'
                    }`}
>>>>>>> b21b9b5 (KACAU)
                  >
                    {item.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p
<<<<<<< HEAD
                      className={`text-xs font-extrabold truncate ${
                        isActive ? 'text-cyan-200' : 'text-white'
=======
                      className={`text-xs font-bold truncate ${
                        isActive ? 'text-[#F2F6FB]' : 'text-[#0A1B2E]'
>>>>>>> b21b9b5 (KACAU)
                      }`}
                    >
                      {item.label}
                    </p>
<<<<<<< HEAD
                    <p className="text-[10px] text-gray-400 truncate">
=======
                    <p
                      className={`text-[10px] truncate ${
                        isActive ? 'text-[#E1E8F0]' : 'text-[#557392]'
                      }`}
                    >
>>>>>>> b21b9b5 (KACAU)
                      {isActive ? '• Halaman Aktif' : item.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Footer Kecil untuk Sembunyikan ke Tepi */}
<<<<<<< HEAD
          <div className="px-3.5 py-2 bg-[#090d20] border-t border-white/10 flex items-center justify-between text-[10px] text-gray-400">
            <span className="inline-flex items-center gap-1 text-cyan-300/90 font-semibold">
              <Compass className="w-3 h-3" />
=======
          <div className="px-3.5 py-2 bg-[#E1E8F0] border-t border-[#C4D2E1] flex items-center justify-between text-[10px] text-[#34506D]">
            <span className="inline-flex items-center gap-1 text-[#112A46] font-semibold">
              <Compass className="w-3 h-3 text-[#557392]" />
>>>>>>> b21b9b5 (KACAU)
              Pintasan Cepat QuizRush
            </span>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setDockMinimized(true);
              }}
<<<<<<< HEAD
              className="inline-flex items-center gap-0.5 text-gray-400 hover:text-cyan-300 font-bold cursor-pointer transition-colors"
=======
              className="inline-flex items-center gap-0.5 text-[#34506D] hover:text-[#0A1B2E] font-semibold cursor-pointer transition-colors"
>>>>>>> b21b9b5 (KACAU)
            >
              <ChevronLeft className="w-3 h-3" />
              <span>Lipat ke Tepi</span>
            </button>
          </div>
        </div>
      )}

      {/* BALON REAKSI & KOMENTAR BURUNG HANTU (MUNCUL SAAT JAWAB BENAR/SALAH, NILAI AKHIR, SAPAAN) */}
      {!menuOpen && bubble && (
        <div
          key={bubble.seq}
<<<<<<< HEAD
          className={`relative mb-2.5 w-[270px] sm:w-[315px] max-w-[calc(100vw-2rem)] rounded-2xl border-2 p-3.5 backdrop-blur-xl text-white animate-owl-bubble-in ${moodStyle.bubbleBorder}`}
=======
          className={`relative ml-3.5 sm:ml-5 mb-2.5 w-[270px] sm:w-[315px] max-w-[calc(100vw-2rem)] rounded-2xl border p-3.5 animate-owl-bubble-in ${moodStyle.bubbleBorder}`}
>>>>>>> b21b9b5 (KACAU)
        >
          <button
            type="button"
            onClick={dismissBubble}
<<<<<<< HEAD
            aria-label="Tutup komentar Rushi"
            className="absolute top-2.5 right-2.5 p-1 rounded-full bg-white/5 hover:bg-white/15 text-gray-300 hover:text-white transition-colors cursor-pointer"
=======
            aria-label="Tutup komentar Wowo"
            className="absolute top-2.5 right-2.5 p-1 rounded-md bg-[#E1E8F0] hover:bg-[#C4D2E1] text-[#34506D] hover:text-[#0A1B2E] transition-colors cursor-pointer"
>>>>>>> b21b9b5 (KACAU)
          >
            <X className="w-3.5 h-3.5" />
          </button>

          <div className="pr-5 space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {mood === 'correct' || mood === 'celebrate' ? (
<<<<<<< HEAD
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : mood === 'wrong' ? (
                <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
              ) : (
                <Award className="w-4 h-4 text-cyan-300 shrink-0" />
              )}

              <span
                className={`text-xs sm:text-[13px] font-black tracking-wide ${moodStyle.bubbleHeaderColor}`}
=======
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : mood === 'wrong' ? (
                <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
              ) : (
                <Award className="w-4 h-4 text-[#557392] shrink-0" />
              )}

              <span
                className={`text-xs sm:text-[13px] font-bold tracking-tight ${moodStyle.bubbleHeaderColor}`}
>>>>>>> b21b9b5 (KACAU)
              >
                {bubble.title}
              </span>

              {bubble.badge && (
                <span
<<<<<<< HEAD
                  className={`px-2 py-0.5 rounded-full border text-[10px] font-black ${moodStyle.badgeStyle}`}
=======
                  className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${moodStyle.badgeStyle}`}
>>>>>>> b21b9b5 (KACAU)
                >
                  {bubble.badge}
                </span>
              )}
            </div>

<<<<<<< HEAD
            <p className="text-[11.5px] sm:text-xs text-slate-200 leading-relaxed font-medium">
=======
            <p className="text-[11.5px] sm:text-xs text-[#1B3B5A] leading-relaxed font-medium">
>>>>>>> b21b9b5 (KACAU)
              {bubble.text}
            </p>

            {bubble.subBadge && (
              <div className="pt-0.5 flex items-center justify-between gap-2">
<<<<<<< HEAD
                <span className="inline-block px-2 py-0.5 rounded-lg bg-white/8 border border-white/10 text-[10px] font-bold text-cyan-200">
=======
                <span className="inline-block px-2 py-0.5 rounded-md bg-[#E1E8F0] border border-[#C4D2E1] text-[10px] font-semibold text-[#112A46]">
>>>>>>> b21b9b5 (KACAU)
                  {bubble.subBadge}
                </span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(true)}
<<<<<<< HEAD
                  className="text-[10px] font-extrabold text-cyan-300 hover:text-cyan-200 underline cursor-pointer"
=======
                  className="text-[10px] font-semibold text-[#34506D] hover:text-[#0A1B2E] underline cursor-pointer"
>>>>>>> b21b9b5 (KACAU)
                >
                  Navigasi
                </button>
              </div>
            )}
          </div>

          {/* Segitiga Ekor Balon Bicara mengarah ke Burung Hantu di Kiri Bawah */}
<<<<<<< HEAD
          <div className="absolute -bottom-2 left-9 sm:left-11 w-3.5 h-3.5 rotate-45 bg-[#0c1229] border-r-2 border-b-2 border-inherit" />
        </div>
      )}

      {/* MASKOT BURUNG HANTU QUIZRUSH (UKURAN LEBIH BESAR & TANPA KOTAK) */}
      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-expanded={menuOpen}
        aria-label="Buka Bot Navigasi Burung Hantu QuizRush"
        title="Rushi — Klik untuk Shortcut Navigasi"
        className="group relative bg-transparent border-0 p-0 flex items-center justify-center focus:outline-none active:scale-95 cursor-pointer"
      >
        <div className={moodStyle.motionClass}>
          <QuizRushOwlMascot
            mood={mood}
            className={`w-20 h-20 sm:w-24 sm:h-24 transition-transform duration-200 group-hover:scale-108 ${moodStyle.owlGlow}`}
          />
        </div>
=======
          <div className="absolute -bottom-2 left-9 sm:left-11 w-3.5 h-3.5 rotate-45 bg-[#F2F6FB] border-r border-b border-inherit" />
        </div>
      )}

      {/* BALON REAKSI KURSOR HOVER SAAT TIDAK ADA BUBBLE AKTIF */}
      {!menuOpen && !bubble && isOwlHovered && (
        <div className="pointer-events-none relative ml-4 sm:ml-6 mb-2 max-w-[235px] rounded-2xl bg-[#F2F6FB] border border-[#C4D2E1] px-3.5 py-2.5 shadow-xl shadow-[#0A1B2E]/35 animate-owl-bubble-in">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-[#112A46]">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span>Wowo Menyapa!</span>
          </div>
          <p className="text-[11px] text-[#34506D] font-medium mt-0.5 leading-snug">
            {[
              `Hoo! Hai ${user.name.split(' ')[0]}, klik aku untuk pintasan cepat!`,
              'Hoo~ Siap belajar atau main kuis hari ini?',
              'Klik aku untuk langsung ke Shop, Kelas, atau Progress!',
              'Semangat terus ya! Wowo menunggumu di dahan ini.',
            ][hoverReactionIdx % 4]}
          </p>
          <div className="absolute -bottom-1.5 left-8 w-3 h-3 rotate-45 bg-[#F2F6FB] border-r border-b border-[#C4D2E1]" />
        </div>
      )}

      {/* MASKOT BURUNG HANTU QUIZRUSH BERTENGGER DI ATAS BATANG POHON */}
      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        onMouseEnter={() => {
          setIsOwlHovered(true);
          setHoverReactionIdx((prev) => prev + 1);
        }}
        onMouseLeave={() => setIsOwlHovered(false)}
        aria-expanded={menuOpen}
        aria-label="Buka Bot Navigasi Burung Hantu QuizRush"
        title="Wowo — Klik untuk Shortcut Navigasi"
        className="group relative bg-transparent border-0 pl-5 sm:pl-7 pr-3 pt-1 pb-2 flex items-center justify-center focus:outline-none active:scale-95 cursor-pointer"
      >
      <div
        className={moodStyle.motionClass}
        style={{ transformOrigin: '60px 106px' }}
      >
        <QuizRushOwlMascot
          mood={mood}
          withBranch
          isHovered={isOwlHovered}
          isDancing={idleAction === 'dance'}
          idleAction={idleAction}
          className={`w-20 h-20 sm:w-24 sm:h-24 transition-transform duration-200 ${
            idleAction !== 'none' && !isOwlHovered
              ? 'drop-shadow-[0_0_16px_rgba(56,189,248,0.65)]'
              : moodStyle.owlGlow
          }`}
        />
      </div>
>>>>>>> b21b9b5 (KACAU)
      </button>
    </div>
  );
}
