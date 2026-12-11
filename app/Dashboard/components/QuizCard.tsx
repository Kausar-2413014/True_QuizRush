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
      className="group w-full text-left cursor-pointer bg-[#151c36]/95 border border-cyan-500/25 rounded-3xl overflow-hidden hover:border-cyan-400/70 hover:shadow-[0_0_24px_rgba(0,195,255,0.22)] hover:-translate-y-0.5 transition-all duration-300 flex flex-col p-2.5 gap-2.5"
    >
      {/* Top Thumbnail Card (Gaya Nested Card Template) */}
      <div
        className={`h-28 w-full relative flex items-center justify-center rounded-2xl overflow-hidden p-3 ${imageColor}`}
      >
        <div className="absolute inset-0 bg-black/25 group-hover:bg-black/10 transition-all" />

        {/* Badge Kiri & Kanan Atas */}
        <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1.5 z-10">
          {schoolLevel && (
            <span
              className={`px-2.5 py-0.5 rounded-full bg-[#0b1026]/80 backdrop-blur-sm border text-[10px] font-extrabold ${
                isUlangan
                  ? 'border-amber-400/50 text-amber-200'
                  : 'border-cyan-400/35 text-cyan-200'
              }`}
            >
              {mode} • {formatSchoolLevel(schoolLevel)}
            </span>
          )}
          {gameCode && (
            <span className="px-2 py-0.5 rounded-full bg-[#0b1026]/80 backdrop-blur-sm border border-purple-400/40 text-[10px] font-mono font-bold text-purple-200 ml-auto">
              #{gameCode}
            </span>
          )}
        </div>

        {/* Play Button */}
        <div className="relative z-10 opacity-90 group-hover:opacity-100 transform scale-95 group-hover:scale-110 transition-all duration-300 bg-cyan-500 text-[#071324] rounded-full p-3 shadow-[0_0_18px_rgba(34,211,238,0.8)]">
          <Play className="w-5 h-5 ml-0.5 fill-current" />
        </div>

        {/* Strip Bawah Thumbnail seperti Timer/Info Strip pada Template */}
        <div className="absolute bottom-2 left-2 right-2 z-10 flex items-center justify-between gap-1.5 px-2.5 py-1 rounded-xl bg-[#0b1026]/80 backdrop-blur-md border border-white/10 text-[10px]">
          <span className="font-bold text-cyan-300 truncate">
            {subject || 'Umum'}
          </span>
          <span className="font-extrabold text-amber-300 shrink-0 tabular-nums">
            {questionCount} Soal
          </span>
        </div>
      </div>

      {/* Bottom Cosmic Info Area */}
      <div className="px-1.5 pb-1 flex-1 flex flex-col justify-between gap-2 w-full">
        <h3 className="text-white font-extrabold text-sm line-clamp-2 leading-snug group-hover:text-cyan-300 transition-colors">
          {title}
        </h3>

        {authorName && (
          <div className="flex items-center justify-between gap-1.5 text-[11px] text-gray-400 pt-2 border-t border-white/10">
            <span className="inline-flex items-center gap-1.5 truncate">
              <UserIcon className="w-3 h-3 text-cyan-400 shrink-0" />
              <span className="truncate">Oleh {authorName}</span>
            </span>
            {isTeacher ? (
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-[9px] font-extrabold shrink-0">
                <GraduationCap className="w-2.5 h-2.5" />
                Guru
              </span>
            ) : (
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-purple-500/15 border border-purple-400/30 text-purple-200 text-[9px] font-bold shrink-0">
                <BookOpen className="w-2.5 h-2.5" />
                Latihan
              </span>
            )}
          </div>
        )}
      </div>
    </button>
  );
}
