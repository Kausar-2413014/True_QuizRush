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
    icon: <BookOpen className="w-5 h-5 text-[#112A46]" />,
    circleBg: 'bg-[#E1E8F0] border border-[#C4D2E1]',
    badgeBg: 'bg-[#E1E8F0] text-[#112A46] border-[#C4D2E1]',
    label: 'Materi Baru',
  },
  Tugas: {
    icon: <ClipboardList className="w-5 h-5 text-[#F2F6FB]" />,
    circleBg: 'bg-[#557392] border border-[#34506D]',
    badgeBg: 'bg-[#557392] text-[#F2F6FB] border-[#557392]',
    label: 'Tugas Baru',
  },
  Ulangan: {
    icon: <FileCheck2 className="w-5 h-5 text-[#F2F6FB]" />,
    circleBg: 'bg-[#112A46] border border-[#112A46]',
    badgeBg: 'bg-[#112A46] text-[#F2F6FB] border-[#112A46]',
    label: 'Ulangan / Evaluasi',
  },
  Pengumuman: {
    icon: <Megaphone className="w-5 h-5 text-[#34506D]" />,
    circleBg: 'bg-[#E1E8F0] border border-[#C4D2E1]',
    badgeBg: 'bg-[#E1E8F0] text-[#34506D] border-[#C4D2E1]',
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
    <div className="group qr-card rounded-2xl overflow-hidden hover:border-[#557392] transition-colors">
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
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#E1E8F0] text-[#112A46] border border-[#C4D2E1]">
                  Quiz Ulangan • #{item.linkedQuizCode}
                </span>
              )}

              <span className="text-[11px] text-[#557392]">{formattedDate}</span>
              {item.type !== 'Pengumuman' && (
                <span className="text-[11px] text-[#557392]">
                  • {item.authorName}
                </span>
              )}

              {/* STATUS UNTUK SISWA */}
              {!isTeacher && isGradableTask && mySubmission && (
                <>
                  {isQuizUlangan ? (
                    item.isGradePublished ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-300">
                        Selesai • Nilai: {mySubmission.grade}/100
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-300">
                        Sudah Dikerjakan (Menunggu Publikasi Nilai)
                      </span>
                    )
                  ) : (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        mySubmission.status === 'accepted'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          : mySubmission.status === 'returned'
                          ? 'bg-rose-50 text-rose-800 border-rose-300'
                          : 'bg-[#E1E8F0] text-[#112A46] border-[#C4D2E1]'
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
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E1E8F0] text-[#112A46] border border-[#C4D2E1]">
                    {activeSubmissionsCount} Dikumpulkan
                  </span>

                  {isQuizUlangan && (
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        item.isGradePublished
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          : 'bg-amber-50 text-amber-800 border-amber-300'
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
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-800 border border-amber-300"
                >
                  <AlertTriangle className="w-3 h-3 text-amber-700" />
                  Peringatan Lampiran
                </span>
              )}

              {commentCount > 0 && (
                <span className="inline-flex items-center gap-1 text-[10px] text-[#557392]">
                  <MessageSquare className="w-3 h-3 text-[#34506D]" />
                  {commentCount}
                </span>
              )}
            </div>

            <h3 className="text-sm md:text-base font-bold text-[#0A1B2E] group-hover:text-[#557392] transition-colors truncate">
              {item.type === 'Pengumuman' ? item.authorName : item.title}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {dueDisplay && (
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#E1E8F0] border text-[11px] font-semibold ${
                isPastDeadline
                  ? 'border-rose-300 text-rose-800'
                  : 'border-emerald-300 text-emerald-800'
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
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] text-[11px] font-bold text-[#34506D]">
                  <Lock className="w-3.5 h-3.5 text-[#557392]" />
                  <span>Sudah Dikerjakan</span>
                </span>
              ) : isPastDeadline && !item.allowLateSubmission ? (
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-300 text-[11px] font-bold text-rose-800">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Ditutup</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={openQuizArena}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] text-xs font-bold transition-colors cursor-pointer"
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
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#E1E8F0] hover:bg-[#C4D2E1] border border-[#C4D2E1] text-[11px] font-bold text-[#112A46] transition-colors cursor-pointer"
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
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-300 text-[11px] font-bold text-rose-700 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Hapus</span>
                </button>
              )}
            </>
          )}

          {item.type !== 'Pengumuman' ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#E1E8F0] group-hover:bg-[#557392] group-hover:text-[#F2F6FB] border border-[#C4D2E1] text-[11px] font-bold text-[#112A46] transition-colors">
              <span className="hidden md:inline">
                {isTeacher ? 'Penilaian' : 'Detail'}
              </span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          ) : (
            <button
              type="button"
              className="p-1.5 rounded-full text-[#34506D] hover:text-[#0A1B2E] hover:bg-[#E1E8F0] cursor-pointer"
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
        <div className="px-5 pb-5 pt-3 border-t border-[#C4D2E1] text-sm text-[#34506D] space-y-3">
          <p className="whitespace-pre-line leading-relaxed text-[#0A1B2E]">
            {item.description}
          </p>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={openDetailPage}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E1E8F0] hover:bg-[#C4D2E1] border border-[#C4D2E1] text-xs font-bold text-[#112A46] transition-all cursor-pointer"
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