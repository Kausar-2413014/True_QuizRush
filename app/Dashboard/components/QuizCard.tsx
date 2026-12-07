'use client';

import React from 'react';
import { BookOpen, GraduationCap, Play, User as UserIcon } from 'lucide-react';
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
  imageColor: string;
  onClick?: () => void;
}

export default function QuizCard({
  title,
  subject,
  questionCount,
  schoolLevel,
  mode = 'Latihan',
  authorName,
  authorRole,
  gameCode,
  imageColor,
  onClick,
}: QuizCardProps) {
  const isUlangan = mode === 'Ulangan';
  const isTeacher = authorRole === 'Teacher';

  return (
    <button
      type="button"
      onClick={onClick}
      className="group w-full text-left cursor-pointer bg-[#151c36]/90 border border-cyan-900/50 rounded-2xl overflow-hidden hover:border-cyan-400/60 hover:shadow-[0_0_20px_rgba(0,195,255,0.25)] transition-all duration-300 flex flex-col"
    >
      {/* Thumbnail Area */}
      <div
        className={`h-28 w-full relative flex items-center justify-center p-3 ${imageColor}`}
      >
        <div className="absolute inset-0 bg-black/25 group-hover:bg-black/10 transition-all" />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1.5 z-10">
          {schoolLevel && (
            <span
              className={`px-2 py-0.5 rounded-full bg-black/55 backdrop-blur-sm border text-[10px] font-extrabold ${
                isUlangan
                  ? 'border-amber-400/50 text-amber-200'
                  : 'border-white/20 text-cyan-200'
              }`}
            >
              {mode} • {formatSchoolLevel(schoolLevel)}
            </span>
          )}
          {gameCode && (
            <span className="px-2 py-0.5 rounded-full bg-black/55 backdrop-blur-sm border border-purple-400/35 text-[10px] font-mono font-bold text-purple-200 ml-auto">
              #{gameCode}
            </span>
          )}
        </div>

        {/* Play Button */}
        <div className="relative z-10 opacity-85 group-hover:opacity-100 transform scale-95 group-hover:scale-110 transition-all duration-300 bg-cyan-500 text-white rounded-full p-3 shadow-[0_0_15px_rgba(0,195,255,0.75)]">
          <Play className="w-5 h-5 ml-0.5 fill-current" />
        </div>
      </div>

      {/* Card Info */}
      <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5 w-full">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-block px-2 py-0.5 bg-[#2a3766] text-cyan-300 text-[10px] font-bold rounded">
              {questionCount} Soal
            </span>
            {subject && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-purple-500/15 border border-purple-400/30 text-purple-200 text-[10px] font-semibold rounded truncate max-w-32">
                <BookOpen className="w-2.5 h-2.5 shrink-0" />
                <span className="truncate">{subject}</span>
              </span>
            )}
          </div>

          <h3 className="text-white font-bold text-sm line-clamp-2 leading-snug group-hover:text-cyan-300 transition-colors">
            {title}
          </h3>
        </div>

        {authorName && (
          <div className="flex items-center justify-between gap-1.5 text-[11px] text-gray-400 pt-2 border-t border-white/10">
            <span className="inline-flex items-center gap-1.5 truncate">
              <UserIcon className="w-3 h-3 text-cyan-400 shrink-0" />
              <span className="truncate">Oleh {authorName}</span>
            </span>
            {isTeacher && (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-400/35 text-amber-300 text-[9px] font-extrabold shrink-0">
                <GraduationCap className="w-2.5 h-2.5" />
                Guru
              </span>
            )}
          </div>
        )}
      </div>
    </button>
  );
}
