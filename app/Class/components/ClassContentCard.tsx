'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  ClipboardList,
  FileCheck2,
  Megaphone,
  Calendar,
  ChevronDown,
  ChevronUp,
  Link2,
} from 'lucide-react';
import { ClassContentItem, ContentType } from '@/app/api/classes/[id]/route';

interface ClassContentCardProps {
  item: ClassContentItem;
  defaultExpanded?: boolean;
}

const TYPE_STYLES: Record<
  ContentType,
  {
    icon: React.ReactNode;
    circleBg: string;
    badgeBg: string;
    label: string;
  }
> = {
  Materi: {
    icon: <BookOpen className="w-5 h-5 text-cyan-300" />,
    circleBg: 'bg-cyan-500/20 border border-cyan-400/40',
    badgeBg: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    label: 'Materi Baru',
  },
  Tugas: {
    icon: <ClipboardList className="w-5 h-5 text-purple-300" />,
    circleBg: 'bg-purple-500/20 border border-purple-400/40',
    badgeBg: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
    label: 'Tugas Baru',
  },
  Ulangan: {
    icon: <FileCheck2 className="w-5 h-5 text-amber-300" />,
    circleBg: 'bg-amber-500/20 border border-amber-400/40',
    badgeBg: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    label: 'Ulangan / Evaluasi',
  },
  Pengumuman: {
    icon: <Megaphone className="w-5 h-5 text-blue-300" />,
    circleBg: 'bg-blue-500/20 border border-blue-400/40',
    badgeBg: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
    label: 'Pengumuman',
  },
};

export default function ClassContentCard({ item, defaultExpanded = false }: ClassContentCardProps) {
  const [expanded, setExpanded] = useState<boolean>(
    defaultExpanded || item.type === 'Pengumuman'
  );

  const style = TYPE_STYLES[item.type];

  const formattedDate = new Date(item.createdAt).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="bg-[#151c36]/90 backdrop-blur-sm border border-cyan-500/25 rounded-2xl overflow-hidden hover:border-cyan-400/50 transition-all shadow-[0_4px_20px_rgba(0,0,0,0.2)]">
      {/* Baris Utama Kartu */}
      <div
        onClick={() => setExpanded((prev) => !prev)}
        className="p-4 md:p-5 flex items-center justify-between gap-4 cursor-pointer"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className={`w-11 h-11 shrink-0 rounded-full flex items-center justify-center ${style.circleBg}`}>
            {style.icon}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-0.5">
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${style.badgeBg}`}>
                {style.label}
              </span>
              <span className="text-[11px] text-gray-400">{formattedDate}</span>
            </div>

            <h3 className="text-sm md:text-base font-bold text-white truncate">
              {item.type === 'Pengumuman'
                ? item.authorName
                : `${item.authorName} memposting ${item.type.toLowerCase()} baru: ${item.title}`}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {item.dueDate && (
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0b1026] border border-amber-500/30 text-[11px] font-semibold text-amber-300">
              <Calendar className="w-3.5 h-3.5" />
              Tenggat: {item.dueDate}
            </span>
          )}

          <button
            type="button"
            className="p-1.5 rounded-full text-gray-400 hover:text-white hover:bg-white/5"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Isi Detail Postingan */}
      {expanded && (
        <div className="px-5 pb-5 pt-2 border-t border-white/10 text-sm text-gray-300 space-y-3">
          {item.type !== 'Pengumuman' && (
            <p className="font-bold text-cyan-300 text-base">{item.title}</p>
          )}

          {item.dueDate && (
            <div className="sm:hidden inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0b1026] border border-amber-500/30 text-xs font-semibold text-amber-300">
              <Calendar className="w-3.5 h-3.5" />
              Tenggat: {item.dueDate}
            </div>
          )}

          {item.description && (
            <p className="whitespace-pre-line leading-relaxed text-gray-200">
              {item.description}
            </p>
          )}

          {item.attachmentNote && (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0b1026] border border-cyan-500/30 text-xs text-cyan-300 font-medium">
              <Link2 className="w-4 h-4 shrink-0" />
              <span className="break-all">{item.attachmentNote}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}