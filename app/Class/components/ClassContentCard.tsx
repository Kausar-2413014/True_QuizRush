'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  ClipboardList,
  FileCheck2,
  Megaphone,
  Calendar,
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
  MessageSquare,
  Play,
  Lock,
  Eye,
  EyeOff,
  Pencil,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import {
  ClassContentItem,
  ContentType,
  StudentSubmission,
} from '@/app/types/api';
import { inspectAttachmentSafety } from '@/app/lib/file-safety';

interface CurrentUserInfo {
  username: string;
  name: string;
  role: string;
}

interface ClassContentCardProps {
  item: ClassContentItem;
  classId?: string;
  currentUser?: CurrentUserInfo;
  isTeacher?: boolean;
  defaultExpanded?: boolean;
  onUpdated?: (updatedItem: ClassContentItem) => void;
  onEdit?: (item: ClassContentItem) => void;
  onDelete?: (item: ClassContentItem) => void;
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

function formatDueDisplay(dueDate?: string, dueTime?: string): string {
  if (!dueDate) return '';
  return dueTime ? `${dueDate} • ${dueTime}` : dueDate;
}

function checkDeadlinePassed(dueDate?: string, dueTime?: string): boolean {
  if (!dueDate) return false;
  const timePart = dueTime && dueTime.trim() !== '' ? dueTime.trim() : '23:59';
  const deadline = new Date(`${dueDate}T${timePart}:00`);
  if (Number.isNaN(deadline.getTime())) return false;
  return new Date() > deadline;
}

export default function ClassContentCard({
  item,
  classId,
  currentUser,
  isTeacher = false,
  defaultExpanded = false,
  onEdit,
  onDelete,
}: ClassContentCardProps) {
  const router = useRouter();
  const [expanded, setExpanded] = useState<boolean>(
    defaultExpanded || item.type === 'Pengumuman'
  );

  const style = TYPE_STYLES[item.type] || TYPE_STYLES.Materi;
  const isGradableTask = item.type === 'Tugas' || item.type === 'Ulangan';
  const isQuizUlangan =
    item.type === 'Ulangan' && Boolean(item.linkedQuizCode);
  const effectiveClassId = classId || item.classId;
  const isPastDeadline = checkDeadlinePassed(item.dueDate, item.dueTime);

  const mySubmission: StudentSubmission | undefined =
    !isTeacher && currentUser
      ? item.submissions?.find(
          (s: StudentSubmission) =>
            s.studentUsername === currentUser.username &&
            s.status !== 'unsubmitted'
        )
      : undefined;

  const activeSubmissionsCount = (item.submissions || []).filter(
    (s: StudentSubmission) => s.status !== 'unsubmitted'
  ).length;

  const formattedDate = new Date(item.createdAt).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const dueDisplay = formatDueDisplay(item.dueDate, item.dueTime);
  const commentCount = item.classComments?.length || 0;
  const hasRiskyAttachments = (item.attachments || []).some(
    (att) => inspectAttachmentSafety(att).isRisky
  );

  const openDetailPage = () => {
    router.push(`/Class/${effectiveClassId}/item/${item.id}`);
  };

  const openQuizArena = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!item.linkedQuizCode) return;
    router.push(
      `/Play/${item.linkedQuizCode}?classId=${effectiveClassId}&contentId=${item.id}`
    );
  };

  const handleCardHeaderClick = () => {
    if (item.type !== 'Pengumuman') {
      openDetailPage();
    } else {
      setExpanded((prev) => !prev);
    }
  };

  return (
    <div className="group bg-[#151c36]/90 backdrop-blur-sm border border-cyan-500/25 rounded-2xl overflow-hidden hover:border-cyan-400/60 hover:shadow-[0_0_25px_rgba(0,195,255,0.16)] transition-all">
      <div
        onClick={handleCardHeaderClick}
        className="p-4 md:p-5 flex items-center justify-between gap-4 cursor-pointer"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div
            className={`w-11 h-11 shrink-0 rounded-full flex items-center justify-center transition-transform group-hover:scale-105 ${style.circleBg}`}
          >
            {style.icon}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-0.5">
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${style.badgeBg}`}
              >
                {style.label}
              </span>

              {isQuizUlangan && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-500/20 text-purple-200 border border-purple-400/40">
                  Quiz Ulangan • #{item.linkedQuizCode}
                </span>
              )}

              <span className="text-[11px] text-gray-400">{formattedDate}</span>
              {item.type !== 'Pengumuman' && (
                <span className="text-[11px] text-gray-400">
                  • {item.authorName}
                </span>
              )}

              {/* STATUS UNTUK SISWA */}
              {!isTeacher && isGradableTask && mySubmission && (
                <>
                  {isQuizUlangan ? (
                    item.isGradePublished ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                        Selesai • Nilai: {mySubmission.grade}/100
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-200 border border-amber-400/40">
                        Sudah Dikerjakan (Menunggu Publikasi Nilai)
                      </span>
                    )
                  ) : (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        mySubmission.status === 'accepted'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                          : mySubmission.status === 'returned'
                          ? 'bg-rose-500/20 text-rose-300 border-rose-400/40'
                          : 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30'
                      }`}
                    >
                      {mySubmission.status === 'accepted'
                        ? `Accepted • Nilai: ${mySubmission.grade}/100`
                        : mySubmission.status === 'returned'
                        ? 'Returned (Dikembalikan)'
                        : 'Sudah Dikumpulkan'}
                    </span>
                  )}
                </>
              )}

              {/* STATUS UNTUK PENGAJAR */}
              {isTeacher && isGradableTask && (
                <>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/15 text-purple-300 border border-purple-400/30">
                    {activeSubmissionsCount} Dikumpulkan
                  </span>

                  {isQuizUlangan && (
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        item.isGradePublished
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/40'
                          : 'bg-amber-500/15 text-amber-300 border-amber-400/40'
                      }`}
                    >
                      {item.isGradePublished ? (
                        <>
                          <Eye className="w-3 h-3" /> Nilai Dipublikasikan
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3 h-3" /> Nilai Tersembunyi
                        </>
                      )}
                    </span>
                  )}
                </>
              )}

              {hasRiskyAttachments && (
                <span
                  title="Lampiran mengandung file berpotensi berbahaya"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/20 text-amber-200 border border-amber-400/50"
                >
                  <AlertTriangle className="w-3 h-3 text-amber-300" />
                  Peringatan Lampiran
                </span>
              )}

              {commentCount > 0 && (
                <span className="inline-flex items-center gap-1 text-[10px] text-gray-400">
                  <MessageSquare className="w-3 h-3 text-cyan-400" />
                  {commentCount}
                </span>
              )}
            </div>

            <h3 className="text-sm md:text-base font-bold text-white group-hover:text-cyan-200 transition-colors truncate">
              {item.type === 'Pengumuman' ? item.authorName : item.title}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {dueDisplay && (
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0b1026] border text-[11px] font-semibold ${
                isPastDeadline
                  ? 'border-red-500/45 text-red-300'
                  : 'border-emerald-500/45 text-emerald-300'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              Tenggat: {dueDisplay}
            </span>
          )}

          {/* Tombol Aksi Cepat Quiz Ulangan untuk Siswa */}
          {!isTeacher && isQuizUlangan && (
            <>
              {mySubmission ? (
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/5 border border-white/15 text-[11px] font-bold text-gray-300">
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Sudah Dikerjakan</span>
                </span>
              ) : isPastDeadline && !item.allowLateSubmission ? (
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-red-500/15 border border-red-400/40 text-[11px] font-bold text-red-300">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Ditutup</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={openQuizArena}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-linear-to-r from-purple-500 to-cyan-500 hover:from-purple-400 hover:to-cyan-400 text-white text-xs font-extrabold shadow-md cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Kerjakan (1x)</span>
                </button>
              )}
            </>
          )}

          {/* Tombol Edit & Hapus Khusus Pengajar pada Materi, Tugas, dan Ulangan */}
          {isTeacher && item.type !== 'Pengumuman' && (
            <>
              {onEdit && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(item);
                  }}
                  title={`Edit ${item.type}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-[11px] font-bold text-amber-300 transition-colors cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Edit</span>
                </button>
              )}

              {onDelete && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(item);
                  }}
                  title={`Hapus ${item.type}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/40 text-[11px] font-bold text-rose-300 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Hapus</span>
                </button>
              )}
            </>
          )}

          {item.type !== 'Pengumuman' ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-cyan-500/10 group-hover:bg-cyan-500/25 border border-cyan-400/30 text-[11px] font-bold text-cyan-300 transition-colors">
              <span className="hidden md:inline">
                {isTeacher ? 'Penilaian' : 'Detail'}
              </span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          ) : (
            <button
              type="button"
              className="p-1.5 rounded-full text-gray-400 hover:text-white hover:bg-white/5 cursor-pointer"
            >
              {expanded ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          )}
        </div>
      </div>

      {item.type === 'Pengumuman' && expanded && (
        <div className="px-5 pb-5 pt-3 border-t border-white/10 text-sm text-gray-300 space-y-3">
          <p className="whitespace-pre-line leading-relaxed text-gray-200">
            {item.description}
          </p>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={openDetailPage}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-xs font-bold text-cyan-300 transition-all cursor-pointer"
            >
              <span>Komentar Kelas ({commentCount})</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}