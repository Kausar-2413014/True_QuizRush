'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Copy, Check, Users, FolderOpen, ClipboardList, BookOpen } from 'lucide-react';
import { ClassItem } from '@/app/types/api';
import { resolveAvatarUrl } from '@/app/lib/avatars';
import { formatSchoolLevel } from '@/app/lib/school-level';

interface ClassCardProps {
  classData: ClassItem;
  currentUsername: string;
}

const BANNER_STYLES: Record<ClassItem['bannerTheme'], string> = {
  cyan: 'from-cyan-600 via-blue-700 to-[#162447]',
  purple: 'from-purple-600 via-indigo-700 to-[#1f1647]',
  emerald: 'from-emerald-600 via-teal-700 to-[#113336]',
  amber: 'from-amber-500 via-orange-600 to-[#3b1c14]',
};

export default function ClassCard({ classData, currentUsername }: ClassCardProps) {
  const [copied, setCopied] = useState<boolean>(false);
  const [avatarFailed, setAvatarFailed] = useState<boolean>(false);
  const router = useRouter();

  const isOwner = classData.teacherUsername === currentUsername;
  const teacherInitial = classData.teacherName.charAt(0).toUpperCase();
  const teacherAvatarSrc = resolveAvatarUrl(classData.teacherAvatarUrl);

  const handleOpenClass = () => {
    router.push(`/Class/${classData.id}`);
  };

  const handleCopyCode = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(classData.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      onClick={handleOpenClass}
      className="group relative flex flex-col bg-[#151c36]/90 backdrop-blur-sm border border-cyan-500/30 rounded-2xl overflow-hidden hover:border-cyan-400 hover:shadow-[0_0_25px_rgba(0,195,255,0.25)] transition-all duration-300 cursor-pointer"
    >
      {/* Header Banner Ala Google Classroom */}
      <div className={`relative h-32 bg-linear-to-r ${BANNER_STYLES[classData.bannerTheme]} p-4 flex flex-col justify-between overflow-hidden`}>
        <BookOpen className="absolute -right-3 -bottom-3 w-24 h-24 text-white/10 rotate-12 pointer-events-none" />

        <div className="relative z-10 pr-14">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2 py-0.5 rounded bg-black/30 text-white text-[10px] font-bold tracking-wider uppercase">
              {formatSchoolLevel(classData.schoolLevel)}
            </span>
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                isOwner
                  ? 'bg-amber-400/25 text-amber-200 border border-amber-300/30'
                  : 'bg-cyan-400/25 text-cyan-100 border border-cyan-300/30'
              }`}
            >
              {isOwner ? 'Pengajar' : 'Siswa'}
            </span>
          </div>

          <h3 className="text-lg font-bold text-white truncate group-hover:underline" title={classData.name}>
            {classData.name}
          </h3>
          <p className="text-xs text-white/80 font-medium truncate">
            {classData.subject}
          </p>
        </div>

        <p className="relative z-10 text-xs text-white/95 font-semibold truncate pr-16">
          {classData.teacherName}
        </p>
      </div>

      {/* Avatar Bulat Menggantung di Sisi Kanan */}
      <div className="relative px-4">
        <div className="absolute -top-8 right-4 w-16 h-16 rounded-full bg-linear-to-tr from-cyan-400 to-blue-600 p-0.5 shadow-[0_4px_15px_rgba(0,0,0,0.5)]">
          <div className="w-full h-full rounded-full bg-[#0b1026] overflow-hidden flex items-center justify-center text-xl font-extrabold text-cyan-300">
            {teacherAvatarSrc && !avatarFailed ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={teacherAvatarSrc}
                alt={`Foto ${classData.teacherName}`}
                onError={() => setAvatarFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              teacherInitial
            )}
          </div>
        </div>
      </div>

      {/* Body Kartu: Kode Kelas & Info Anggota */}
      <div className="flex-1 px-4 pt-10 pb-4 flex flex-col justify-between">
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex items-center justify-between bg-[#0b1026]/80 border border-cyan-500/20 rounded-xl px-3 py-2 cursor-default"
        >
          <div>
            <span className="block text-[10px] text-gray-400 uppercase font-semibold">Kode Kelas</span>
            <span className="font-mono text-sm font-extrabold tracking-widest text-cyan-300">
              {classData.code}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCopyCode}
            title="Salin Kode Kelas"
            className="p-2 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/25 text-cyan-300 transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>

        <div className="mt-3 flex items-center gap-2 text-xs text-gray-400">
          <Users className="w-3.5 h-3.5 text-cyan-400" />
          <span>{classData.students.length} Siswa tergabung</span>
        </div>
      </div>

      {/* Footer Action Bar */}
      <div className="px-4 py-2.5 border-t border-cyan-500/20 bg-[#0b1026]/40 flex items-center justify-between">
        <span className="text-[11px] font-semibold text-cyan-400 group-hover:text-cyan-300">
          Masuk Kelas →
        </span>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/Class/${classData.id}?tab=tugas`);
            }}
            title="Tugas & Ulangan Kelas"
            className="p-2 rounded-full text-gray-400 hover:text-cyan-300 hover:bg-white/5 transition-colors"
          >
            <ClipboardList className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/Class/${classData.id}?tab=tugas`);
            }}
            title="Materi Kelas"
            className="p-2 rounded-full text-gray-400 hover:text-cyan-300 hover:bg-white/5 transition-colors"
          >
            <FolderOpen className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}