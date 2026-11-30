'use client';

import React, { useState, useEffect, ChangeEvent } from 'react';
import {
  BookOpen,
  ClipboardList,
  FileCheck2,
  Megaphone,
  Calendar,
  ChevronDown,
  ChevronUp,
  Link2,
  ExternalLink,
  FileText,
  ZoomIn,
  UploadCloud,
  CheckCircle2,
  Clock,
  Trash2,
  Loader2,
  Award,
  Users,
  Send,
  RotateCcw,
  Lock,
} from 'lucide-react';
import {
  ClassContentItem,
  ContentType,
  AttachmentFile,
  StudentSubmission,
} from '@/app/api/classes/[id]/route';
import { trackAchievement } from '@/app/utils/trackAchievement';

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

function isImageAttachment(file: AttachmentFile): boolean {
  return (
    file.type?.startsWith('image/') ||
    /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(file.url || '')
  );
}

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
  onUpdated,
}: ClassContentCardProps) {
  const [expanded, setExpanded] = useState<boolean>(
    defaultExpanded || item.type === 'Pengumuman'
  );

  const mySubmission: StudentSubmission | undefined =
    !isTeacher && currentUser
      ? item.submissions?.find(
          (s: StudentSubmission) => s.studentUsername === currentUser.username
        )
      : undefined;

  const [keptFiles, setKeptFiles] = useState<AttachmentFile[]>(
    mySubmission?.files || []
  );
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [studentNote, setStudentNote] = useState<string>(
    mySubmission?.note || ''
  );
  const [submittingWork, setSubmittingWork] = useState<boolean>(false);

  const [gradeInputs, setGradeInputs] = useState<Record<string, string>>({});
  const [feedbackInputs, setFeedbackInputs] = useState<Record<string, string>>(
    {}
  );
  const [processingStudent, setProcessingStudent] = useState<string | null>(
    null
  );

  useEffect(() => {
    if (mySubmission) {
      setKeptFiles(mySubmission.files || []);
      setStudentNote(mySubmission.note || '');
    }
  }, [mySubmission?.submittedAt, mySubmission?.status]);

  useEffect(() => {
    if (expanded && item.type === 'Materi') {
      trackAchievement('material_read', item.id);
    }
  }, [expanded, item.id, item.type]);

  const style = TYPE_STYLES[item.type] || TYPE_STYLES.Materi;
  const isGradableTask = item.type === 'Tugas' || item.type === 'Ulangan';
  const effectiveClassId = classId || item.classId;
  const isPastDeadline = checkDeadlinePassed(item.dueDate, item.dueTime);

  // Aturan hak akses unggah/ubah siswa:
  // - Sudah Accepted -> tidak bisa diubah
  // - Berstatus Returned -> boleh revisi & kirim ulang
  // - Sebelum deadline -> boleh kumpul & bebas ubah berulang kali
  // - Setelah deadline -> jika sudah kumpul tidak bisa diubah; jika belum kumpul hanya bisa jika allowLateSubmission = true
  const canStudentEditOrSubmit = (() => {
    if (!isGradableTask || isTeacher || !currentUser) return false;
    if (mySubmission?.status === 'accepted') return false;
    if (mySubmission?.status === 'returned') return true;
    if (!isPastDeadline) return true;
    if (!mySubmission && item.allowLateSubmission) return true;
    return false;
  })();

  const formattedDate = new Date(item.createdAt).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const teacherAttachments: AttachmentFile[] =
    item.attachments && item.attachments.length > 0
      ? item.attachments
      : item.fileUrl
      ? [
          {
            url: item.fileUrl,
            name: item.fileName || 'Lampiran File',
            type: item.fileType || 'application/octet-stream',
          },
        ]
      : [];

  const clickableLink =
    item.linkUrl ||
    (item.attachmentNote && /^https?:\/\//i.test(item.attachmentNote)
      ? item.attachmentNote
      : undefined);

  const dueDisplay = formatDueDisplay(item.dueDate, item.dueTime);

  const handleStudentSelectFiles = (e: ChangeEvent<HTMLInputElement>) => {
    const newFiles = Array.from(e.target.files || []);
    if (newFiles.length > 0) {
      setPendingFiles((prev) => [...prev, ...newFiles]);
    }
    e.target.value = '';
  };

  const handleStudentSubmit = async () => {
    if (!currentUser || !effectiveClassId) return;
    if (pendingFiles.length === 0 && keptFiles.length === 0) {
      alert('Pilih minimal 1 file untuk dikumpulkan.');
      return;
    }

    setSubmittingWork(true);
    try {
      const formData = new FormData();
      formData.append('action', 'submit_assignment');
      formData.append('contentId', item.id);
      formData.append('studentUsername', currentUser.username);
      formData.append('studentName', currentUser.name);
      formData.append('note', studentNote);
      formData.append('keepFiles', JSON.stringify(keptFiles));

      pendingFiles.forEach((file) => {
        formData.append('files', file);
      });

      const res = await fetch(`/api/classes/${effectiveClassId}`, {
        method: 'PATCH',
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        setPendingFiles([]);
        if (onUpdated && data.item) {
          onUpdated(data.item);
        }
        alert(data.message || 'Tugas berhasil dikumpulkan!');
      } else {
        alert(data.error || 'Gagal mengumpulkan tugas');
      }
    } catch (error) {
      console.error('Error submitting assignment:', error);
      alert('Terjadi kesalahan saat mengirim tugas.');
    } finally {
      setSubmittingWork(false);
    }
  };

  // Guru Menerima & Memberi Nilai
  const handleGradeStudent = async (sub: StudentSubmission) => {
    if (!effectiveClassId) return;
    const rawGrade =
      gradeInputs[sub.studentUsername] ??
      (sub.grade !== undefined ? String(sub.grade) : '');
    const rawFeedback =
      feedbackInputs[sub.studentUsername] ?? (sub.feedback || '');

    if (rawGrade.trim() === '') {
      alert('Masukkan nilai (0 - 100) terlebih dahulu.');
      return;
    }

    setProcessingStudent(sub.studentUsername);
    try {
      const res = await fetch(`/api/classes/${effectiveClassId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'grade_submission',
          contentId: item.id,
          studentUsername: sub.studentUsername,
          grade: Number(rawGrade),
          feedback: rawFeedback,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        if (onUpdated && data.item) {
          onUpdated(data.item);
        }
        alert(data.message || 'Nilai berhasil disimpan!');
      } else {
        alert(data.error || 'Gagal menyimpan nilai');
      }
    } catch (error) {
      console.error('Error grading submission:', error);
      alert('Terjadi kesalahan saat menyimpan nilai.');
    } finally {
      setProcessingStudent(null);
    }
  };

  // Guru Mengembalikan Tugas (Returned)
  const handleReturnStudent = async (sub: StudentSubmission) => {
    if (!effectiveClassId) return;
    const rawFeedback = (
      feedbackInputs[sub.studentUsername] ??
      sub.feedback ??
      ''
    ).trim();

    if (!rawFeedback) {
      alert(
        'Isi kolom catatan / feedback terlebih dahulu sebagai alasan pengembalian tugas.'
      );
      return;
    }

    setProcessingStudent(sub.studentUsername);
    try {
      const res = await fetch(`/api/classes/${effectiveClassId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'return_submission',
          contentId: item.id,
          studentUsername: sub.studentUsername,
          feedback: rawFeedback,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        if (onUpdated && data.item) {
          onUpdated(data.item);
        }
        alert(data.message || 'Tugas dikembalikan ke siswa.');
      } else {
        alert(data.error || 'Gagal mengembalikan tugas');
      }
    } catch (error) {
      console.error('Error returning submission:', error);
      alert('Terjadi kesalahan saat mengembalikan tugas.');
    } finally {
      setProcessingStudent(null);
    }
  };

  return (
    <div className="bg-[#151c36]/90 backdrop-blur-sm border border-cyan-500/25 rounded-2xl overflow-hidden hover:border-cyan-400/50 transition-all shadow-[0_4px_20px_rgba(0,0,0,0.2)]">
      {/* Baris Utama Kartu */}
      <div
        onClick={() => setExpanded((prev) => !prev)}
        className="p-4 md:p-5 flex items-center justify-between gap-4 cursor-pointer"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div
            className={`w-11 h-11 shrink-0 rounded-full flex items-center justify-center ${style.circleBg}`}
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
              <span className="text-[11px] text-gray-400">{formattedDate}</span>

              {/* Badge Ringkas Siswa */}
              {!isTeacher && isGradableTask && mySubmission && (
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

              {/* Badge Ringkas Guru */}
              {isTeacher && isGradableTask && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/15 text-purple-300 border border-purple-400/30">
                  {item.submissions?.length || 0} Dikumpulkan
                </span>
              )}
            </div>

            <h3 className="text-sm md:text-base font-bold text-white truncate">
              {item.type === 'Pengumuman'
                ? item.authorName
                : `${item.authorName} memposting ${item.type.toLowerCase()} baru: ${item.title}`}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {dueDisplay && (
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0b1026] border text-[11px] font-semibold ${
                isPastDeadline
                  ? 'border-red-500/40 text-red-300'
                  : 'border-amber-500/30 text-amber-300'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              Tenggat: {dueDisplay}
            </span>
          )}

          <button
            type="button"
            className="p-1.5 rounded-full text-gray-400 hover:text-white hover:bg-white/5"
          >
            {expanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Isi Detail Postingan */}
      {expanded && (
        <div className="px-5 pb-5 pt-3 border-t border-white/10 text-sm text-gray-300 space-y-4">
          {item.type !== 'Pengumuman' && (
            <p className="font-bold text-cyan-300 text-base">{item.title}</p>
          )}

          {dueDisplay && (
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`sm:hidden inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0b1026] border text-xs font-semibold ${
                  isPastDeadline
                    ? 'border-red-500/40 text-red-300'
                    : 'border-amber-500/30 text-amber-300'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                Tenggat: {dueDisplay}
              </span>

              {isGradableTask && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[11px] text-gray-300">
                  {item.allowLateSubmission
                    ? 'Izin terlambat: Diizinkan'
                    : 'Izin terlambat: Ditutup saat tenggat'}
                </span>
              )}
            </div>
          )}

          {item.description && (
            <p className="whitespace-pre-line leading-relaxed text-gray-200">
              {item.description}
            </p>
          )}

          {/* Lampiran Multi-File Guru */}
          {teacherAttachments.length > 0 && (
            <div className="space-y-2.5 pt-1">
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                Lampiran ({teacherAttachments.length} File)
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {teacherAttachments.map((file, idx) =>
                  isImageAttachment(file) ? (
                    <a
                      key={`${file.url}-${idx}`}
                      href={file.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group relative block overflow-hidden rounded-xl border border-cyan-500/30 bg-[#0b1026]"
                    >
                      <img
                        src={file.url}
                        alt={file.name}
                        className="max-h-56 w-full object-contain transition duration-200 group-hover:opacity-90"
                      />
                      <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-lg bg-black/75 px-2.5 py-1 text-[11px] text-cyan-300">
                        <ZoomIn className="w-3.5 h-3.5" />
                        {file.name}
                      </span>
                    </a>
                  ) : (
                    <a
                      key={`${file.url}-${idx}`}
                      href={file.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#0b1026] border border-cyan-500/30 hover:border-cyan-400 text-xs text-cyan-300 font-medium transition-colors"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-4 h-4 shrink-0 text-cyan-400" />
                        <span className="truncate">{file.name}</span>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-75" />
                    </a>
                  )
                )}
              </div>
            </div>
          )}

          {/* Lampiran Link */}
          {clickableLink && (
            <div>
              <a
                href={clickableLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0b1026] border border-cyan-500/30 hover:border-cyan-400 hover:bg-cyan-500/10 text-xs text-cyan-300 font-medium transition-colors break-all"
              >
                <Link2 className="w-4 h-4 shrink-0 text-cyan-400" />
                <span>{clickableLink}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-75" />
              </a>
            </div>
          )}

          {/* PANEL PENGUMPULAN TUGAS SISWA */}
          {!isTeacher && isGradableTask && currentUser && (
            <div className="mt-4 pt-4 border-t border-cyan-500/20">
              <div className="rounded-2xl bg-[#0b1026]/90 border border-cyan-500/30 p-4 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-extrabold text-white flex items-center gap-2">
                    <UploadCloud className="w-4 h-4 text-cyan-400" />
                    Pengumpulan {item.type} Anda
                  </h4>

                  {mySubmission?.status === 'accepted' ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-xs font-extrabold shadow-[0_0_12px_rgba(52,211,153,0.2)]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Accepted (Diterima)
                      </span>
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 text-xs font-extrabold">
                        <Award className="w-3.5 h-3.5" />
                        Nilai: {mySubmission.grade} / 100
                      </span>
                    </div>
                  ) : mySubmission?.status === 'returned' ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/50 text-rose-300 text-xs font-extrabold">
                      <RotateCcw className="w-3.5 h-3.5" />
                      Returned (Dikembalikan)
                    </span>
                  ) : mySubmission ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 text-xs font-bold">
                      <Clock className="w-3.5 h-3.5" />
                      {isPastDeadline
                        ? 'Terkumpul (Terkunci)'
                        : 'Terkumpul (Bisa diubah sebelum tenggat)'}
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] text-gray-400 font-semibold">
                      Belum Dikumpulkan
                    </span>
                  )}
                </div>

                {/* Catatan Feedback Guru jika Accepted atau Returned */}
                {mySubmission?.feedback && (
                  <div
                    className={`p-3 rounded-xl border text-xs ${
                      mySubmission.status === 'returned'
                        ? 'bg-rose-500/10 border-rose-500/35 text-rose-200'
                        : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                    }`}
                  >
                    <span className="font-bold block mb-0.5">
                      {mySubmission.status === 'returned'
                        ? 'Alasan Pengembalian dari Guru (Harap Perbaiki):'
                        : 'Catatan Penilaian Guru:'}
                    </span>
                    {mySubmission.feedback}
                  </div>
                )}

                {/* Daftar File yang Sudah Terkumpul */}
                {keptFiles.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-bold text-gray-400">
                      File Terkumpul ({keptFiles.length} file):
                    </p>
                    <div className="space-y-1.5">
                      {keptFiles.map((file, idx) => (
                        <div
                          key={`${file.url}-${idx}`}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#151c36] border border-cyan-500/25 text-xs"
                        >
                          <a
                            href={file.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-cyan-300 hover:underline truncate"
                          >
                            <FileText className="w-4 h-4 shrink-0" />
                            <span className="truncate">{file.name}</span>
                            <ExternalLink className="w-3 h-3 shrink-0 opacity-70" />
                          </a>

                          {canStudentEditOrSubmit && (
                            <button
                              type="button"
                              onClick={() =>
                                setKeptFiles((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                )
                              }
                              title="Hapus file ini"
                              className="p-1 text-red-400 hover:text-red-300 shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Form Upload / Edit Siswa jika Masih Diizinkan */}
                {canStudentEditOrSubmit ? (
                  <div className="space-y-2.5">
                    {isPastDeadline && !mySubmission && (
                      <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-[11px] text-amber-200">
                        Tenggat waktu sudah lewat, namun pengajar mengizinkan
                        pengumpulan terlambat. Setelah dikirim, pengumpulan
                        tidak dapat diubah kembali.
                      </div>
                    )}

                    <label className="flex flex-col items-center justify-center w-full py-3.5 px-3 rounded-xl border-2 border-dashed border-purple-500/35 bg-[#151c36]/60 cursor-pointer hover:border-purple-400 transition-colors">
                      <UploadCloud className="w-5 h-5 text-purple-400 mb-1" />
                      <span className="text-xs font-semibold text-gray-200 text-center">
                        {mySubmission?.status === 'returned'
                          ? 'Unggah File Revisi (Tanpa Batasan Jumlah File)'
                          : 'Tambah File Tugas (Tanpa Batasan Jumlah File)'}
                      </span>
                      <span className="text-[10px] text-gray-500">
                        Bisa pilih banyak file sekaligus (PDF, Foto, Word, ZIP,
                        dll.)
                      </span>
                      <input
                        type="file"
                        multiple
                        onChange={handleStudentSelectFiles}
                        className="hidden"
                      />
                    </label>

                    {pendingFiles.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-[11px] font-bold text-purple-300">
                          Siap Diunggah ({pendingFiles.length} file baru):
                        </p>
                        {pendingFiles.map((file, idx) => (
                          <div
                            key={`${file.name}-${idx}`}
                            className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-purple-500/10 border border-purple-400/30 text-xs"
                          >
                            <span className="truncate text-white">
                              {file.name} ({(file.size / 1024).toFixed(1)} KB)
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setPendingFiles((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                )
                              }
                              className="p-1 text-red-400 hover:text-red-300 shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <input
                      type="text"
                      value={studentNote}
                      onChange={(e) => setStudentNote(e.target.value)}
                      placeholder="Catatan tambahan untuk guru (opsional)..."
                      className="w-full px-3.5 py-2 bg-[#151c36] border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
                    />

                    <div className="flex items-center justify-between gap-2 pt-1">
                      {mySubmission ? (
                        <span className="text-[11px] text-gray-400">
                          Terakhir dikirim:{' '}
                          {new Date(mySubmission.submittedAt).toLocaleString(
                            'id-ID'
                          )}
                        </span>
                      ) : (
                        <span />
                      )}

                      <button
                        type="button"
                        disabled={submittingWork}
                        onClick={handleStudentSubmit}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-linear-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white text-xs font-bold shadow-[0_0_15px_rgba(168,85,247,0.35)] transition-all active:scale-95 disabled:opacity-50"
                      >
                        {submittingWork ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Send className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {mySubmission?.status === 'returned'
                            ? 'Kirim Ulang Revisi'
                            : mySubmission
                            ? 'Perbarui Pengumpulan'
                            : 'Kumpulkan Tugas'}
                        </span>
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Pesan Terkunci jika Melewati Deadline atau Sudah Accepted */
                  mySubmission?.status !== 'accepted' && (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-200">
                      <Lock className="w-4 h-4 text-red-400 shrink-0" />
                      <span>
                        {mySubmission
                          ? 'Tenggat waktu telah berakhir. Tugas yang sudah dikumpulkan tidak dapat diubah lagi.'
                          : 'Tenggat waktu telah berakhir. Pengajar tidak mengizinkan pengumpulan setelah deadline.'}
                      </span>
                    </div>
                  )
                )}
              </div>
            </div>
          )}

          {/* PANEL PENILAIAN GURU (TERIMA & NILAI / KEMBALIKAN RETURNED) */}
          {isTeacher && isGradableTask && (
            <div className="mt-4 pt-4 border-t border-cyan-500/20">
              <div className="rounded-2xl bg-[#0b1026]/90 border border-purple-500/30 p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-extrabold text-white flex items-center gap-2">
                    <Users className="w-4 h-4 text-purple-400" />
                    Pengumpulan Siswa ({item.submissions?.length || 0})
                  </h4>
                </div>

                {item.submissions && item.submissions.length > 0 ? (
                  <div className="space-y-3.5">
                    {item.submissions.map((sub: StudentSubmission) => {
                      const gradeVal =
                        gradeInputs[sub.studentUsername] ??
                        (sub.grade !== undefined ? String(sub.grade) : '');
                      const feedbackVal =
                        feedbackInputs[sub.studentUsername] ??
                        (sub.feedback || '');
                      const isBusy = processingStudent === sub.studentUsername;

                      return (
                        <div
                          key={sub.studentUsername}
                          className="rounded-xl bg-[#151c36] border border-white/10 p-3.5 space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-xs font-extrabold text-cyan-300">
                                {sub.studentName.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="text-xs font-bold text-white">
                                  {sub.studentName}{' '}
                                  <span className="text-gray-400 font-mono font-normal">
                                    (@{sub.studentUsername})
                                  </span>
                                </p>
                                <p className="text-[10px] text-gray-400">
                                  Dikumpulkan:{' '}
                                  {new Date(sub.submittedAt).toLocaleString(
                                    'id-ID'
                                  )}{' '}
                                  {sub.isLate ? (
                                    <span className="text-red-400 font-bold">
                                      • Terlambat
                                    </span>
                                  ) : (
                                    <span className="text-emerald-400 font-bold">
                                      • Tepat Waktu
                                    </span>
                                  )}
                                </p>
                              </div>
                            </div>

                            {sub.status === 'accepted' ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[11px] font-extrabold">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Accepted • Nilai: {sub.grade}/100
                              </span>
                            ) : sub.status === 'returned' ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-300 text-[11px] font-extrabold">
                                <RotateCcw className="w-3.5 h-3.5" />
                                Returned (Menunggu Revisi)
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-[11px] font-bold">
                                Perlu Dinilai
                              </span>
                            )}
                          </div>

                          {sub.note && (
                            <p className="text-xs text-gray-300 bg-[#0b1026]/80 px-3 py-2 rounded-lg border border-white/5">
                              <span className="text-gray-400 font-semibold">
                                Catatan siswa:
                              </span>{' '}
                              {sub.note}
                            </p>
                          )}

                          <div className="space-y-1.5">
                            <p className="text-[11px] font-bold text-gray-400">
                              File Jawaban ({sub.files.length} file):
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {sub.files.map(
                                (file: AttachmentFile, idx: number) => (
                                  <a
                                    key={`${file.url}-${idx}`}
                                    href={file.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#0b1026] border border-cyan-500/25 hover:border-cyan-400 text-xs text-cyan-300 transition-colors"
                                  >
                                    <div className="flex items-center gap-2 min-w-0">
                                      <FileText className="w-3.5 h-3.5 shrink-0" />
                                      <span className="truncate">
                                        {file.name}
                                      </span>
                                    </div>
                                    <ExternalLink className="w-3 h-3 shrink-0 opacity-75" />
                                  </a>
                                )
                              )}
                            </div>
                          </div>

                          {/* Form Penilaian & Pengembalian Tugas */}
                          <div className="pt-2 border-t border-white/10 space-y-2">
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                              <input
                                type="number"
                                min={0}
                                max={100}
                                placeholder="Nilai (0-100)"
                                value={gradeVal}
                                onChange={(e) =>
                                  setGradeInputs((prev) => ({
                                    ...prev,
                                    [sub.studentUsername]: e.target.value,
                                  }))
                                }
                                className="sm:w-32 px-3 py-2 bg-[#0b1026] border border-cyan-500/30 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
                              />

                              <input
                                type="text"
                                placeholder="Catatan nilai / alasan pengembalian jika tidak sesuai..."
                                value={feedbackVal}
                                onChange={(e) =>
                                  setFeedbackInputs((prev) => ({
                                    ...prev,
                                    [sub.studentUsername]: e.target.value,
                                  }))
                                }
                                className="flex-1 px-3 py-2 bg-[#0b1026] border border-cyan-500/30 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
                              />
                            </div>

                            <div className="flex flex-wrap items-center justify-end gap-2">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleReturnStudent(sub)}
                                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/50 text-rose-200 text-xs font-bold transition-all active:scale-95 disabled:opacity-50"
                              >
                                {isBusy ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <RotateCcw className="w-3.5 h-3.5" />
                                )}
                                <span>Kembalikan (Returned)</span>
                              </button>

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleGradeStudent(sub)}
                                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-linear-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white text-xs font-extrabold shadow transition-all active:scale-95 disabled:opacity-50"
                              >
                                {isBusy ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                )}
                                <span>
                                  {sub.status === 'accepted'
                                    ? 'Perbarui Nilai'
                                    : 'Terima & Nilai'}
                                </span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-gray-400">
                    Belum ada siswa yang mengumpulkan {item.type.toLowerCase()}{' '}
                    ini.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}