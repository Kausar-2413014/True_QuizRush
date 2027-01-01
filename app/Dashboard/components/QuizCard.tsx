'use client';

import React from 'react';
import AppIcon from '@/app/components/AppIcon';
import { formatSchoolLevel } from '@/app/lib/school-level';

interface QuizCardProps {
  title: string;
  subject?: string;
  questionCount: number;
  schoolLevel?: string;
  mode?: string;
  authorName?: string;
  authorRole?: string;
  gameCode?: string;
  imageColor?: string;
  onClick?: () => void;
}

type SubjectThemeKey =
  | 'math'
  | 'biology'
  | 'physics'
  | 'chemistry'
  | 'indonesian'
  | 'english'
  | 'history'
  | 'geography'
  | 'economics'
  | 'informatics'
  | 'art'
  | 'religion'
  | 'generalA'
  | 'generalB'
  | 'generalC'
  | 'generalD';

interface SubjectThemeMeta {
  key: SubjectThemeKey;
  gradient: string;
}

const GENERAL_THEMES: SubjectThemeMeta[] = [
  {
    key: 'generalA',
    gradient: 'bg-linear-to-br from-sky-500 via-blue-600 to-indigo-800',
  },
  {
    key: 'generalB',
    gradient: 'bg-linear-to-br from-emerald-500 via-teal-600 to-cyan-800',
  },
  {
    key: 'generalC',
    gradient: 'bg-linear-to-br from-violet-500 via-purple-600 to-indigo-900',
  },
  {
    key: 'generalD',
    gradient: 'bg-linear-to-br from-amber-500 via-orange-600 to-rose-700',
  },
];

function resolveSubjectTheme(subject?: string, title?: string): SubjectThemeMeta {
  const normalized = `${subject || ''} ${title || ''}`.toLowerCase();

  if (
    /matematika|math|aljabar|geometri|kalkulus|statistika|trigonometri|aritmatika|persamaan|peluang|bilangan/.test(
      normalized
    )
  ) {
    return {
      key: 'math',
      gradient: 'bg-linear-to-br from-blue-600 via-indigo-700 to-slate-900',
    };
  }
  if (/fisika|physics|mekanika|listrik|optik|gelombang|termodinamika|kalor/.test(normalized)) {
    return {
      key: 'physics',
      gradient: 'bg-linear-to-br from-cyan-600 via-sky-700 to-blue-950',
    };
  }
  if (/kimia|chemistry|reaksi|molekul|unsur|stoikiometri|larutan/.test(normalized)) {
    return {
      key: 'chemistry',
      gradient: 'bg-linear-to-br from-violet-600 via-purple-700 to-indigo-950',
    };
  }
  if (/biologi|ipa|sains|ekosistem|sel|anatomi|tumbuhan|hewan|genetika|fotosintesis/.test(normalized)) {
    return {
      key: 'biology',
      gradient: 'bg-linear-to-br from-emerald-600 via-teal-700 to-emerald-950',
    };
  }
  if (/inggris|english|grammar|tenses|vocabulary|toefl|ielts/.test(normalized)) {
    return {
      key: 'english',
      gradient: 'bg-linear-to-br from-sky-500 via-blue-600 to-indigo-900',
    };
  }
  if (/bahasa indonesia|b\. indonesia|sastra|puisi|paragraf|kalimat|cerpen|ejaan/.test(normalized)) {
    return {
      key: 'indonesian',
      gradient: 'bg-linear-to-br from-rose-600 via-red-700 to-rose-950',
    };
  }
  if (/sejarah|ips|pkn|ppkn|pancasila|kewarganegaraan|kerajaan|kemerdekaan|sosiologi/.test(normalized)) {
    return {
      key: 'history',
      gradient: 'bg-linear-to-br from-amber-600 via-orange-700 to-amber-950',
    };
  }
  if (/geografi|bumi|iklim|benua|planet|antariksa|batuan|peta/.test(normalized)) {
    return {
      key: 'geography',
      gradient: 'bg-linear-to-br from-teal-600 via-emerald-700 to-slate-900',
    };
  }
  if (/ekonomi|akuntansi|bisnis|keuangan|pasar|manajemen|koperasi/.test(normalized)) {
    return {
      key: 'economics',
      gradient: 'bg-linear-to-br from-emerald-600 via-green-700 to-teal-950',
    };
  }
  if (/informatika|tik|komputer|coding|pemrograman|teknologi|html|python|algoritma|jaringan|web/.test(normalized)) {
    return {
      key: 'informatics',
      gradient: 'bg-linear-to-br from-indigo-600 via-blue-800 to-slate-950',
    };
  }
  if (/seni|budaya|musik|lukis|tari|rupa|desain/.test(normalized)) {
    return {
      key: 'art',
      gradient: 'bg-linear-to-br from-fuchsia-600 via-pink-700 to-purple-950',
    };
  }
  if (/agama|pai|islam|kristen|katolik|hindu|buddha|etika|akhlak/.test(normalized)) {
    return {
      key: 'religion',
      gradient: 'bg-linear-to-br from-teal-600 via-cyan-700 to-sky-950',
    };
  }

  const seedStr = `${subject || ''}|${title || ''}`;
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  return GENERAL_THEMES[hash % GENERAL_THEMES.length];
}

function SubjectPatternOverlay({ themeKey }: { themeKey: SubjectThemeKey }) {
  switch (themeKey) {
    case 'math':
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden select-none text-white/30">
          <AppIcon name="solar:calculator-bold-duotone" className="w-11 h-11 absolute top-2 left-4 -rotate-12" />
          <AppIcon name="solar:chart-2-bold-duotone" className="w-11 h-11 absolute top-1 right-6 rotate-12" />
          <AppIcon name="solar:ruler-angular-bold-duotone" className="w-10 h-10 absolute bottom-6 left-10 rotate-45" />
          <span className="font-mono font-black text-lg absolute top-8 left-1/3 opacity-70">+ − × ÷</span>
          <span className="font-mono font-black text-base absolute bottom-8 right-1/4 opacity-70">π ≈ √x²</span>
        </div>
      );
    case 'physics':
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden text-white/30">
          <AppIcon name="solar:atom-bold-duotone" className="w-13 h-13 absolute -top-1 right-4 rotate-12" />
          <AppIcon name="solar:bolt-bold-duotone" className="w-10 h-10 absolute top-5 left-5 -rotate-12" />
          <span className="font-mono font-black text-sm absolute bottom-8 right-6 opacity-75">E = mc²</span>
        </div>
      );
    case 'chemistry':
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden text-white/30">
          <AppIcon name="solar:flask-bold-duotone" className="w-12 h-12 absolute top-2 right-5 rotate-12" />
          <AppIcon name="solar:atom-bold-duotone" className="w-10 h-10 absolute bottom-6 left-6" />
          <span className="font-mono font-black text-sm absolute bottom-8 right-7 opacity-75">H₂O • NaCl</span>
        </div>
      );
    case 'biology':
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden text-white/30">
          <AppIcon name="solar:microscope-bold-duotone" className="w-12 h-12 absolute top-2 right-5 -rotate-6" />
          <AppIcon name="solar:dna-bold-duotone" className="w-11 h-11 absolute top-4 left-6 rotate-12" />
        </div>
      );
    case 'english':
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden text-white/30">
          <AppIcon name="solar:global-bold-duotone" className="w-12 h-12 absolute top-2 left-5 -rotate-12" />
          <AppIcon name="solar:book-2-bold-duotone" className="w-11 h-11 absolute bottom-6 right-6 rotate-6" />
          <span className="font-heading font-black text-2xl absolute top-4 right-8 opacity-65">Aa</span>
          <span className="font-mono font-bold text-xs absolute bottom-8 left-8 opacity-70">Hello!</span>
        </div>
      );
    case 'indonesian':
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden text-white/30">
          <AppIcon name="solar:book-2-bold-duotone" className="w-12 h-12 absolute top-3 left-5 -rotate-12" />
          <AppIcon name="solar:pen-bold-duotone" className="w-10 h-10 absolute bottom-6 right-6 rotate-12" />
          <span className="font-serif font-black text-4xl absolute top-2 right-8 opacity-60">&ldquo;&rdquo;</span>
        </div>
      );
    case 'history':
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden text-white/30">
          <AppIcon name="solar:buildings-3-bold-duotone" className="w-12 h-12 absolute top-2 right-5" />
          <AppIcon name="solar:justice-scale-bold-duotone" className="w-10 h-10 absolute bottom-7 left-6 -rotate-6" />
          <AppIcon name="solar:compass-bold-duotone" className="w-10 h-10 absolute top-5 left-10 rotate-12" />
        </div>
      );
    case 'geography':
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden text-white/30">
          <AppIcon name="solar:earth-bold-duotone" className="w-12 h-12 absolute top-2 left-5" />
          <AppIcon name="solar:compass-bold-duotone" className="w-12 h-12 absolute bottom-6 right-6 rotate-12" />
        </div>
      );
    case 'economics':
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden text-white/30">
          <AppIcon name="solar:chart-2-bold-duotone" className="w-12 h-12 absolute top-2 right-5" />
          <AppIcon name="solar:justice-scale-bold-duotone" className="w-10 h-10 absolute bottom-7 left-6" />
          <span className="font-mono font-black text-xl absolute top-6 left-10 opacity-65">% $</span>
        </div>
      );
    case 'informatics':
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden text-white/30">
          <AppIcon name="solar:code-square-bold-duotone" className="w-12 h-12 absolute top-2 left-5 -rotate-6" />
          <AppIcon name="solar:programming-bold-duotone" className="w-11 h-11 absolute bottom-6 right-6" />
          <span className="font-mono font-black text-sm absolute top-5 right-8 opacity-75">0101 • &lt;/&gt;</span>
        </div>
      );
    case 'art':
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden text-white/30">
          <AppIcon name="solar:palette-bold-duotone" className="w-12 h-12 absolute top-2 left-5 -rotate-12" />
          <AppIcon name="solar:music-notes-bold-duotone" className="w-11 h-11 absolute bottom-6 right-6 rotate-12" />
          <AppIcon name="solar:stars-minimalistic-bold-duotone" className="w-8 h-8 absolute top-5 right-9" />
        </div>
      );
    case 'religion':
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden text-white/30">
          <AppIcon name="solar:book-2-bold-duotone" className="w-12 h-12 absolute top-2 left-5 -rotate-6" />
          <AppIcon name="solar:stars-minimalistic-bold-duotone" className="w-10 h-10 absolute bottom-6 right-6" />
          <AppIcon name="solar:lightbulb-bold-duotone" className="w-9 h-9 absolute top-4 right-9 rotate-12" />
        </div>
      );
    case 'generalA':
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden text-white/30">
          <AppIcon name="solar:brain-bold-duotone" className="w-12 h-12 absolute top-2 left-5 -rotate-12" />
          <AppIcon name="solar:lightbulb-bold-duotone" className="w-11 h-11 absolute bottom-6 right-6 rotate-12" />
        </div>
      );
    case 'generalB':
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden text-white/30">
          <AppIcon name="solar:puzzle-bold-duotone" className="w-12 h-12 absolute top-2 right-5 rotate-12" />
          <AppIcon name="solar:compass-bold-duotone" className="w-11 h-11 absolute bottom-6 left-6 -rotate-12" />
        </div>
      );
    case 'generalC':
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden text-white/30">
          <AppIcon name="solar:square-academic-cap-bold-duotone" className="w-12 h-12 absolute top-2 left-5 -rotate-12" />
          <AppIcon name="solar:stars-minimalistic-bold-duotone" className="w-10 h-10 absolute bottom-6 right-7" />
        </div>
      );
    default:
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden text-white/30">
          <AppIcon name="solar:cup-star-bold-duotone" className="w-12 h-12 absolute top-2 right-5 rotate-12" />
          <AppIcon name="solar:book-2-bold-duotone" className="w-11 h-11 absolute bottom-6 left-6 -rotate-12" />
        </div>
      );
  }
}

export default function QuizCard({
  title,
  subject,
  questionCount,
  schoolLevel,
  mode = 'Latihan',
  authorName,
  authorRole,
  onClick,
}: QuizCardProps) {
  const isUlangan = mode?.toLowerCase() === 'ulangan';
  const isTeacher = authorRole === 'Teacher';
  const subjectTheme = !isUlangan ? resolveSubjectTheme(subject, title) : null;

  return (
    <button
      type="button"
      onClick={onClick}
      className="group w-full text-left cursor-pointer qr-card rounded-2xl overflow-hidden hover:border-[#557392] hover:-translate-y-0.5 transition-all duration-200 flex flex-col p-2.5 gap-2.5"
    >
      {/* Top Thumbnail Card (Tema mapel hanya untuk mode Latihan, mode Ulangan tetap formal biru QuizRush) */}
      <div
        className={`h-28 w-full relative flex items-center justify-center rounded-xl overflow-hidden p-3 ${
          subjectTheme
            ? subjectTheme.gradient
            : 'bg-linear-to-br from-[#0F243D] via-[#1B3B5A] to-[#2B4B6F]'
        }`}
      >
        <div className="absolute inset-0 bg-black/15 group-hover:bg-black/5 transition-colors" />
        {subjectTheme && <SubjectPatternOverlay themeKey={subjectTheme.key} />}

        {/* Badge Kiri Atas */}
        <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1.5 z-10">
          {schoolLevel && (
            <span
              className={`px-2 py-0.5 rounded-md bg-black/35 backdrop-blur-sm border text-[10px] font-semibold ${
                isUlangan
                  ? 'border-amber-300/70 text-amber-200'
                  : 'border-white/25 text-white'
              }`}
            >
              {mode} • {formatSchoolLevel(schoolLevel)}
            </span>
          )}
        </div>

        {/* Play Button */}
        <div className="relative z-10 opacity-95 group-hover:opacity-100 transform scale-95 group-hover:scale-105 transition-transform duration-200 bg-[#F2F6FB] text-[#112A46] rounded-full p-2.5 shadow-md shadow-black/35">
          <AppIcon name="solar:play-bold-duotone" className="w-4 h-4 ml-0.5" />
        </div>

        {/* Strip Bawah Thumbnail */}
        <div className="absolute bottom-2 left-2 right-2 z-10 flex items-center justify-between gap-1.5 px-2.5 py-1 rounded-lg bg-black/35 backdrop-blur-md border border-white/20 text-[10px]">
          <span className="font-semibold text-white truncate">
            {subject || 'Umum'}
          </span>
          <span className="font-bold text-white/90 shrink-0 font-mono-num">
            {questionCount} Soal
          </span>
        </div>
      </div>

      {/* Bottom Info Area */}
      <div className="px-1.5 pb-1 flex-1 flex flex-col justify-between gap-2 w-full">
        <h3 className="font-heading text-[#0A1B2E] font-bold text-sm line-clamp-2 leading-snug group-hover:text-[#34506D] transition-colors">
          {title}
        </h3>

        {authorName && (
          <div className="flex items-center justify-between gap-1.5 text-[11px] text-[#557392] pt-2 border-t border-[#E1E8F0]">
            <span className="inline-flex items-center gap-1.5 truncate">
              <AppIcon name="solar:user-rounded-bold-duotone" className="w-3.5 h-3.5 text-[#557392]" />
              <span className="truncate">Oleh {authorName}</span>
            </span>
            {isTeacher ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#112A46] text-[#F2F6FB] text-[9px] font-semibold shrink-0">
                <AppIcon name="solar:square-academic-cap-bold-duotone" className="w-3 h-3" />
                Guru
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E1E8F0] border border-[#C4D2E1] text-[#34506D] text-[9px] font-semibold shrink-0">
                <AppIcon name="solar:book-2-bold-duotone" className="w-3 h-3 text-[#557392]" />
                Latihan
              </span>
            )}
          </div>
        )}
      </div>
    </button>
  );
}
