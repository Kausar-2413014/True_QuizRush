'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileText,
  Loader2,
  MessageSquare,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
  ZoomIn,
  Clock,
  Award,
  Eye,
  EyeOff,
  FileCheck2,
  AlertTriangle,
  Download,
} from 'lucide-react';
import Background from '@/app/Login/components/Background';
import DashboardNavbar from '@/app/Dashboard/components/DashboardNavbar';
import { UserData } from '@/app/Dashboard/components/UserProfileCard';
import CreateQuizModal from '@/app/Dashboard/components/CreateQuizModal';
import { ClassItem } from '@/app/types/api';
import { apiClient } from '@/app/lib/api-client';
import {
  inspectAttachmentSafety,
  isSafePreviewImage,
} from '@/app/lib/file-safety';
import { formatSchoolLevel } from '@/app/lib/school-level';
import {
  AttachmentFile,
  ClassContentItem,
  StudentSubmission,
} from '@/app/types/api';
import { usePopup } from '@/app/components/PopupProvider';

interface EnrolledStudent {
  username: string;
  name: string;
  schoolLevel: string;
}

interface StudentRowItem {
  username: string;
  name: string;
  schoolLevel: string;
  submission?: StudentSubmission;
}

type FilterStatus =
  | 'all'
  | 'submitted_any'
  | 'pending'
  | 'accepted'
  | 'returned'
  | 'missing';

function isImageAttachment(file: AttachmentFile): boolean {
  return isSafePreviewImage(file);
}

function formatDueDisplay(dueDate?: string, dueTime?: string): string {
  if (!dueDate) return 'Tidak ada batas waktu';
  return dueTime ? `${dueDate}, ${dueTime}` : dueDate;
}

function checkDeadlinePassed(dueDate?: string, dueTime?: string): boolean {
  if (!dueDate) return false;
  const timePart = dueTime && dueTime.trim() !== '' ? dueTime.trim() : '23:59';
  const deadline = new Date(`${dueDate}T${timePart}:00`);
  if (Number.isNaN(deadline.getTime())) return false;
  return new Date() > deadline;
}

function SubmissionsLoadingFallback() {
  return (
    <div className="relative min-h-screen w-full bg-[#112A46] text-[#F2F6FB] flex flex-col items-center justify-center">
      <Background />
      <div className="relative z-10 flex flex-col items-center gap-3">
        <Loader2 className="w-10 h-10 text-[#C4D2E1] animate-spin" />
        <p className="text-sm text-[#E1E8F0] font-medium tracking-wide">
          Memuat daftar pengumpulan siswa...
        </p>
      </div>
    </div>
  );
}

function TaskSubmissionsContent() {
  const params = useParams();
  const router = useRouter();
  const { showSuccess, showError, showWarning, showConfirm } = usePopup();
  const classId = String(params?.id || '');
  const contentId = String(params?.contentId || '');

  const [user, setUser] = useState<UserData | null>(null);
  const [classItem, setClassItem] = useState<ClassItem | null>(null);
  const [students, setStudents] = useState<EnrolledStudent[]>([]);
  const [item, setItem] = useState<ClassContentItem | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isQuizModalOpen, setIsQuizModalOpen] = useState<boolean>(false);

  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedUsername, setSelectedUsername] = useState<string>('');

  const [gradeInputs, setGradeInputs] = useState<Record<string, string>>({});
  const [feedbackInputs, setFeedbackInputs] = useState<Record<string, string>>(
    {}
  );
  const [replyInputs, setReplyInputs] = useState<Record<string, string>>({});
  const [processingStudent, setProcessingStudent] = useState<string | null>(
    null
  );
  const [togglingPublish, setTogglingPublish] = useState<boolean>(false);
  const [sendingPrivateComment, setSendingPrivateComment] =
    useState<boolean>(false);

  useEffect(() => {
    if (!classId || !contentId) return;
    let active = true;

    const init = async () => {
      try {
        const [userData, classData] = await Promise.all([
          apiClient.getCurrentUser(),
          apiClient.getClassById(classId),
        ]);

        if (!userData) {
          router.push('/Login');
          return;
        }
        if (!active) return;
        setUser(userData);

        if (!classData?.classItem) {
          router.push('/Class');
          return;
        }
        const loadedClass: ClassItem = classData.classItem;
        const loadedStudents: EnrolledStudent[] =
          classData.enrolledStudents || [];
        const foundItem: ClassContentItem | undefined = (
          classData.contents || []
        ).find((c: ClassContentItem) => c.id === contentId);

        if (!foundItem) {
          router.push(`/Class/${classId}`);
          return;
        }

        if (
          userData.role !== 'Teacher' ||
          loadedClass.teacherUsername !== userData.username
        ) {
          router.push(`/Class/${classId}/item/${contentId}`);
          return;
        }

        setClassItem(loadedClass);
        setStudents(loadedStudents);
        setItem(foundItem);

        const activeSubs = (foundItem.submissions || []).filter(
          (s: StudentSubmission) => s.status !== 'unsubmitted'
        );
        setSelectedUsername((prev) => {
          if (prev) return prev;
          if (activeSubs.length > 0) return activeSubs[0].studentUsername;
          if (loadedStudents.length > 0) return loadedStudents[0].username;
          return '';
        });
      } catch (error) {
        console.error('Error loading submissions page:', error);
        router.push(`/Class/${classId}/item/${contentId}`);
      } finally {
        if (active) setLoading(false);
      }
    };

    void init();
    return () => {
      active = false;
    };
  }, [classId, contentId, router]);

  if (loading || !user || !classItem || !item) {
    return <SubmissionsLoadingFallback />;
  }

  const isPastDeadline = checkDeadlinePassed(item.dueDate, item.dueTime);
  const isQuizUlangan =
    item.type === 'Ulangan' && Boolean(item.linkedQuizCode);

  const activeSubmissions = (item.submissions || []).filter(
    (s) => s.status !== 'unsubmitted'
  );

  const studentRowsMap = new Map<string, StudentRowItem>();
  students.forEach((st) => {
    const sub = activeSubmissions.find(
      (s) => s.studentUsername === st.username
    );
    studentRowsMap.set(st.username, {
      username: st.username,
      name: st.name,
      schoolLevel: st.schoolLevel,
      submission: sub,
    });
  });

  activeSubmissions.forEach((sub) => {
    if (!studentRowsMap.has(sub.studentUsername)) {
      studentRowsMap.set(sub.studentUsername, {
        username: sub.studentUsername,
        name: sub.studentName,
        schoolLevel: '-',
        submission: sub,
      });
    }
  });

  const allStudentRows = Array.from(studentRowsMap.values());

  const submittedCount = allStudentRows.filter((r) => !!r.submission).length;
  const pendingCount = allStudentRows.filter(
    (r) => r.submission?.status === 'submitted'
  ).length;
  const acceptedCount = allStudentRows.filter(
    (r) => r.submission?.status === 'accepted'
  ).length;
  const returnedCount = allStudentRows.filter(
    (r) => r.submission?.status === 'returned'
  ).length;
  const missingCount = allStudentRows.filter((r) => !r.submission).length;

  const filteredRows = allStudentRows.filter((row) => {
    const matchesSearch =
      row.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      row.username.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;

    if (filterStatus === 'submitted_any') return !!row.submission;
    if (filterStatus === 'pending')
      return row.submission?.status === 'submitted';
    if (filterStatus === 'accepted')
      return row.submission?.status === 'accepted';
    if (filterStatus === 'returned')
      return row.submission?.status === 'returned';
    if (filterStatus === 'missing') return !row.submission;
    return true;
  });

  const activeStudentRow =
    allStudentRows.find((r) => r.username === selectedUsername) ||
    filteredRows[0] ||
    allStudentRows[0];

  const handleTogglePublishGrades = async () => {
    setTogglingPublish(true);
    try {
      const data = await apiClient.updateClassContent(classId, item.id, {
        isGradePublished: !Boolean(item.isGradePublished),
      });
      if (data?.item) {
        setItem(data.item);
        await showSuccess(
          data.item.isGradePublished
            ? 'Nilai ulangan berhasil dipublikasikan ke seluruh siswa!'
            : 'Nilai ulangan disembunyikan dari siswa.',
          'Status Nilai Diperbarui!'
        );
      } else {
        await showError('Gagal mengubah status publikasi nilai.', 'Gagal Memperbarui');
      }
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Gagal menghubungi server.';
      await showError(message, 'Gagal Memperbarui');
    } finally {
      setTogglingPublish(false);
    }
  };

  const handleOpenSubmissionFile = async (
    e: React.MouseEvent<HTMLAnchorElement>,
    file: AttachmentFile
  ) => {
    const safety = inspectAttachmentSafety(file);
    if (!safety.isRisky) return;

    e.preventDefault();
    const confirmed = await showConfirm({
      variant: 'warning',
      title: 'Peringatan Keamanan File Siswa',
      message: `File "${file.name}" (${safety.extension || 'berisiko'}) termasuk file yang berpotensi berbahaya. ${safety.warningMessage} Pastikan keamanan file sebelum membukanya. Tetap unduh file ini?`,
      confirmText: 'Tetap Unduh',
      cancelText: 'Batal',
    });
    if (!confirmed) return;

    const link = document.createElement('a');
    link.href = file.url;
    link.download = file.name;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleGradeStudent = async (sub: StudentSubmission) => {
    const rawGrade = gradeInputs[sub.studentUsername] ?? '';
    const rawFeedback = feedbackInputs[sub.studentUsername] ?? '';

    if (rawGrade.trim() === '') {
      await showWarning(
        'Masukkan nilai (0 - 100) terlebih dahulu.',
        'Nilai Belum Diisi'
      );
      return;
    }

    setProcessingStudent(sub.studentUsername);
    try {
      const data = await apiClient.gradeSubmission(classId, item.id, {
        studentUsername: sub.studentUsername,
        status: 'accepted',
        grade: Number(rawGrade),
        feedback: rawFeedback,
      });

      if (data?.item) {
        setItem(data.item);
        setGradeInputs((prev) => ({ ...prev, [sub.studentUsername]: '' }));
        setFeedbackInputs((prev) => ({ ...prev, [sub.studentUsername]: '' }));
        await showSuccess(
          data.message || 'Nilai berhasil disimpan!',
          'Nilai Tersimpan!'
        );
      } else {
        await showError('Gagal menyimpan nilai', 'Gagal Menyimpan');
      }
    } catch (error: unknown) {
      console.error('Error grading:', error);
      const message =
        error instanceof Error ? error.message : 'Gagal menyimpan nilai';
      await showError(message, 'Gagal Menyimpan');
    } finally {
      setProcessingStudent(null);
    }
  };

  const handleReturnStudent = async (sub: StudentSubmission) => {
    if (sub.status !== 'submitted') return;

    const rawFeedback = (feedbackInputs[sub.studentUsername] ?? '').trim();

    if (!rawFeedback) {
      await showWarning(
        'Tuliskan alasan pengembalian di kolom catatan sebelum mengembalikan tugas siswa.',
        'Catatan Wajib Diisi'
      );
      return;
    }

    setProcessingStudent(sub.studentUsername);
    try {
      const data = await apiClient.gradeSubmission(classId, item.id, {
        studentUsername: sub.studentUsername,
        status: 'returned',
        feedback: rawFeedback,
      });

      if (data?.item) {
        setItem(data.item);
        setGradeInputs((prev) => ({ ...prev, [sub.studentUsername]: '' }));
        setFeedbackInputs((prev) => ({ ...prev, [sub.studentUsername]: '' }));
        await showSuccess(
          data.message || 'Tugas dikembalikan ke siswa.',
          'Tugas Dikembalikan!'
        );
      } else {
        await showError('Gagal mengembalikan tugas', 'Gagal Mengembalikan');
      }
    } catch (error: unknown) {
      console.error('Error returning:', error);
      const message =
        error instanceof Error ? error.message : 'Gagal mengembalikan tugas';
      await showError(message, 'Gagal Mengembalikan');
    } finally {
      setProcessingStudent(null);
    }
  };

  const handleSendPrivateComment = async (
    targetStudentUsername: string,
    messageText: string
  ) => {
    const text = messageText.trim();
    if (!text) return;

    setSendingPrivateComment(true);
    try {
      const data = await apiClient.addPrivateComment(
        classId,
        item.id,
        targetStudentUsername,
        text
      );
      if (data?.item) {
        setItem(data.item);
        setReplyInputs((prev) => ({ ...prev, [targetStudentUsername]: '' }));
      } else {
        await showError('Gagal mengirim komentar pribadi', 'Gagal Mengirim');
      }
    } catch (error: unknown) {
      console.error('Error sending private comment:', error);
      const message =
        error instanceof Error ? error.message : 'Gagal mengirim komentar pribadi';
      await showError(message, 'Gagal Mengirim');
    } finally {
      setSendingPrivateComment(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#112A46] text-[#F2F6FB] overflow-x-hidden">
      <Background />

      <div className="relative z-10 flex flex-col min-h-screen">
        <DashboardNavbar
          role={user.role}
          onOpenCreateQuiz={() => setIsQuizModalOpen(true)}
        />

        {/* Sub-Header Navigasi */}
        <div className="bg-[#0A1B2E]/95 backdrop-blur-md border-b border-[#34506D] px-4 py-3">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() =>
                  router.push(`/Class/${classId}/item/${contentId}`)
                }
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#1B3B5A] hover:bg-[#34506D] border border-[#557392] text-[#F2F6FB] text-xs font-bold transition-all cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali ke Detail {item.type}</span>
              </button>

              <div className="hidden md:flex items-center gap-2 text-xs text-[#C4D2E1] truncate">
                <span className="text-[#E1E8F0] font-semibold truncate max-w-44">
                  {classItem.name}
                </span>
                <span className="text-[#7A8CA6]">/</span>
                <span className="text-[#F2F6FB] font-bold truncate max-w-60">
                  {item.title}
                </span>
                <span className="text-[#7A8CA6]">/</span>
                <span className="text-[#C4D2E1] font-bold">Penilaian</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {item.dueDate && (
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1B3B5A] border text-[11px] font-bold ${
                    isPastDeadline
                      ? 'border-rose-400 text-rose-200'
                      : 'border-emerald-400 text-emerald-200'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  Tenggat: {formatDueDisplay(item.dueDate, item.dueTime)}
                </span>
              )}

              {/* TOMBOL PUBLIKASI NILAI KE SISWA KHUSUS ULANGAN */}
              {item.type === 'Ulangan' && (
                <button
                  type="button"
                  disabled={togglingPublish}
                  onClick={handleTogglePublishGrades}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition-all cursor-pointer ${
                    item.isGradePublished
                      ? 'bg-emerald-500/20 hover:bg-emerald-500/30 border-emerald-400 text-emerald-200'
                      : 'bg-amber-500/20 hover:bg-amber-500/30 border-amber-400 text-amber-200'
                  }`}
                >
                  {item.isGradePublished ? (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Nilai Dipublikasikan (Klik Sembunyikan)</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Publikasikan Nilai ke Siswa</span>
                    </>
                  )}
                </button>
              )}

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border bg-[#1B3B5A] text-[#E1E8F0] border-[#557392]">
                <Sparkles className="w-3.5 h-3.5" />
                PENILAIAN SISWA
              </span>
            </div>
          </div>
        </div>

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 space-y-6">
          {/* Banner Info Publikasi Nilai Ulangan */}
          {item.type === 'Ulangan' && (
            <div
              className={`rounded-2xl px-5 py-3.5 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                item.isGradePublished
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-amber-50 border-amber-300 text-amber-900'
              }`}
            >
              <div className="flex items-center gap-2.5 text-xs">
                {item.isGradePublished ? (
                  <Eye className="w-4 h-4 text-emerald-700 shrink-0" />
                ) : (
                  <EyeOff className="w-4 h-4 text-amber-700 shrink-0" />
                )}
                <span>
                  {item.isGradePublished
                    ? 'Status Publikasi: Nilai ulangan SUDAH DIPUBLIKASIKAN dan dapat dilihat oleh masing-masing siswa.'
                    : 'Status Publikasi: Nilai ulangan MASIH DISEMBUNYIKAN dari siswa (hanya tampil di halaman Penilaian Pengajar ini).'}
                </span>
              </div>

              <button
                type="button"
                disabled={togglingPublish}
                onClick={handleTogglePublishGrades}
                className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 cursor-pointer ${
                  item.isGradePublished
                    ? 'bg-[#112A46] hover:bg-[#1B3B5A] text-[#F2F6FB]'
                    : 'bg-emerald-700 hover:bg-emerald-800 text-white'
                }`}
              >
                {item.isGradePublished
                  ? 'Tarik / Sembunyikan Nilai'
                  : 'Publikasikan Sekarang'}
              </button>
            </div>
          )}

          {/* Header & Ringkasan Statistik */}
          <div className="rounded-2xl qr-card p-5 md:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <p className="text-[11px] font-bold text-[#557392] uppercase tracking-wider">
                  Daftar Pengumpulan • {item.type}
                </p>
                {isQuizUlangan && (
                  <span className="px-2 py-0.5 rounded-full bg-[#E1E8F0] border border-[#C4D2E1] text-[#112A46] text-[10px] font-bold">
                    Quiz #{item.linkedQuizCode} (1x Percobaan)
                  </span>
                )}
              </div>
              <h1 className="font-heading text-xl md:text-2xl font-bold text-[#0A1B2E] mt-0.5">
                {item.title}
              </h1>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-center font-mono-num">
              <div className="px-3.5 py-2.5 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1]">
                <span className="block text-xl font-bold text-[#112A46]">
                  {submittedCount}
                </span>
                <span className="text-[10px] text-[#34506D] font-semibold">
                  Sudah Kumpul
                </span>
              </div>
              <div className="px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-300">
                <span className="block text-xl font-bold text-amber-800">
                  {pendingCount}
                </span>
                <span className="text-[10px] text-amber-800 font-semibold">
                  Perlu Dinilai
                </span>
              </div>
              <div className="px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300">
                <span className="block text-xl font-bold text-emerald-800">
                  {acceptedCount}
                </span>
                <span className="text-[10px] text-emerald-800 font-semibold">
                  Accepted
                </span>
              </div>
              <div className="px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-300">
                <span className="block text-xl font-bold text-rose-800">
                  {returnedCount}
                </span>
                <span className="text-[10px] text-rose-800 font-semibold">
                  Returned
                </span>
              </div>
              <div className="px-3.5 py-2.5 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] col-span-2 sm:col-span-1">
                <span className="block text-xl font-bold text-[#34506D]">
                  {missingCount}
                </span>
                <span className="text-[10px] text-[#34506D] font-semibold">
                  Belum Kumpul
                </span>
              </div>
            </div>
          </div>

          {/* Layout Master-Detail */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* PANEL KIRI: DERETAN SISWA & STATUS */}
            <div className="lg:col-span-5 rounded-2xl qr-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-[#0A1B2E] flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#557392]" />
                  <span>Daftar Siswa ({allStudentRows.length})</span>
                </h2>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-[#557392] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama atau username siswa..."
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white border border-[#C4D2E1] focus:border-[#557392] text-xs text-[#0A1B2E] placeholder-[#7A8CA6] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'all', label: `Semua (${allStudentRows.length})` },
                    {
                      id: 'submitted_any',
                      label: `Mengumpulkan (${submittedCount})`,
                    },
                    { id: 'pending', label: `Baru (${pendingCount})` },
                    { id: 'accepted', label: `Accepted (${acceptedCount})` },
                    { id: 'returned', label: `Returned (${returnedCount})` },
                    { id: 'missing', label: `Belum (${missingCount})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilterStatus(tab.id)}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                      filterStatus === tab.id
                        ? 'bg-[#112A46] border-[#112A46] text-[#F2F6FB]'
                        : 'bg-[#E1E8F0] border-[#C4D2E1] text-[#34506D] hover:text-[#0A1B2E]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="space-y-2 max-h-[62vh] overflow-y-auto pr-1">
                {filteredRows.length > 0 ? (
                  filteredRows.map((row) => {
                    const isSelected =
                      activeStudentRow?.username === row.username;
                    const sub = row.submission;

                    return (
                      <button
                        key={row.username}
                        type="button"
                        onClick={() => setSelectedUsername(row.username)}
                        className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                          isSelected
                            ? 'bg-white border-[#112A46] ring-2 ring-[#557392]/30 shadow-sm'
                            : 'bg-[#E1E8F0] border-[#C4D2E1] hover:border-[#557392]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 border ${
                              sub
                                ? 'bg-[#112A46] border-[#112A46] text-[#F2F6FB]'
                                : 'bg-white border-[#C4D2E1] text-[#557392]'
                            }`}
                          >
                            {row.name.charAt(0).toUpperCase()}
                          </div>

                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-[#0A1B2E] truncate">
                              {row.name}
                            </p>
                            <p className="text-[11px] text-[#34506D] truncate">
                              {sub
                                ? sub.quizResult
                                  ? `Benar ${sub.quizResult.correctCount}/${sub.quizResult.totalQuestions} soal`
                                  : `${sub.files.length} file • ${new Date(
                                      sub.submittedAt
                                    ).toLocaleDateString('id-ID', {
                                      day: 'numeric',
                                      month: 'short',
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    })}`
                                : `@${row.username}`}
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0">
                          {sub?.status === 'accepted' ? (
                            <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-[10px] font-extrabold">
                              {sub.grade}/100
                            </span>
                          ) : sub?.status === 'returned' ? (
                            <span className="px-2.5 py-1 rounded-full bg-rose-50 border border-rose-300 text-rose-800 text-[10px] font-extrabold">
                              Returned
                            </span>
                          ) : sub?.status === 'submitted' ? (
                            <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-300 text-amber-800 text-[10px] font-extrabold">
                              Baru
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full bg-white border border-[#C4D2E1] text-[#557392] text-[10px] font-bold">
                              Belum
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <div className="py-10 text-center text-xs text-[#34506D] border border-dashed border-[#C4D2E1] rounded-2xl">
                    Tidak ada siswa yang cocok dengan filter ini.
                  </div>
                )}
              </div>
            </div>

            {/* PANEL KANAN: DETAIL PENGUMPULAN & PENILAIAN SISWA TERPILIH */}
            <div className="lg:col-span-7">
              {activeStudentRow ? (
                (() => {
                  const sub = activeStudentRow.submission;
                  const studentPrivateThread = (
                    item.privateComments || []
                  ).filter(
                    (pc) => pc.studentUsername === activeStudentRow.username
                  );
                  const replyVal =
                    replyInputs[activeStudentRow.username] || '';

                  return (
                    <div className="rounded-3xl qr-card p-6 md:p-7 space-y-6">
                      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#C4D2E1]">
                        <div className="flex items-center gap-3.5">
                          <div className="w-12 h-12 rounded-2xl bg-[#112A46] text-[#F2F6FB] flex items-center justify-center text-base font-black">
                            {activeStudentRow.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h3 className="text-lg font-extrabold text-[#0A1B2E]">
                              {activeStudentRow.name}
                            </h3>
                            <p className="text-xs text-[#34506D]">
                              @{activeStudentRow.username} • Jenjang{' '}
                              {formatSchoolLevel(activeStudentRow.schoolLevel)}
                            </p>
                          </div>
                        </div>

                        {sub ? (
                          <div className="text-right">
                            {sub.status === 'accepted' ? (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-extrabold">
                                <Award className="w-3.5 h-3.5" />
                                Dinilai • {sub.grade}/100
                              </span>
                            ) : sub.status === 'returned' ? (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-300 text-rose-800 text-xs font-extrabold">
                                <RotateCcw className="w-3.5 h-3.5" />
                                Returned
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-300 text-amber-800 text-xs font-extrabold">
                                <ShieldCheck className="w-3.5 h-3.5" />
                                Menunggu Penilaian
                              </span>
                            )}
                            <p className="text-[11px] text-[#34506D] mt-1">
                              Dikirim:{' '}
                              {new Date(sub.submittedAt).toLocaleString(
                                'id-ID'
                              )}{' '}
                              {sub.isLate ? (
                                <span className="text-rose-700 font-bold">
                                  • Terlambat
                                </span>
                              ) : (
                                <span className="text-emerald-700 font-bold">
                                  • Tepat Waktu
                                </span>
                              )}
                            </p>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E1E8F0] border border-[#C4D2E1] text-[#34506D] text-xs font-bold">
                            <Clock className="w-3.5 h-3.5" />
                            Belum Mengerjakan
                          </span>
                        )}
                      </div>

                      {sub ? (
                        <>
                          {/* KARTU HASIL QUIZ ULANGAN OTOMATIS */}
                          {sub.quizResult && (
                            <div className="p-4 rounded-2xl bg-[#E1E8F0] border border-[#C4D2E1] space-y-3">
                              <div className="flex items-center justify-between">
                                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#112A46]">
                                  <FileCheck2 className="w-4 h-4 text-[#557392]" />
                                  Hasil Quiz Ulangan Otomatis (#
                                  {sub.quizResult.quizCode})
                                </span>
                                <span className="text-lg font-black text-[#0A1B2E]">
                                  {sub.grade} / 100
                                </span>
                              </div>

                              <div className="grid grid-cols-2 gap-2.5 text-xs">
                                <div className="p-3 rounded-xl bg-white border border-[#C4D2E1]">
                                  <span className="text-[#557392] block">
                                    Jawaban Benar
                                  </span>
                                  <span className="text-sm font-black text-emerald-700">
                                    {sub.quizResult.correctCount} dari{' '}
                                    {sub.quizResult.totalQuestions} Soal
                                  </span>
                                </div>
                                <div className="p-3 rounded-xl bg-white border border-[#C4D2E1]">
                                  <span className="text-[#557392] block">
                                    Status Percobaan
                                  </span>
                                  <span className="text-sm font-black text-[#112A46]">
                                    Selesai (1 / 1x)
                                  </span>
                                </div>
                              </div>
                            </div>
                          )}

                          {sub.note && !sub.quizResult && (
                            <div className="p-3.5 rounded-2xl bg-[#E1E8F0] border border-[#C4D2E1] text-xs text-[#0A1B2E]">
                              <span className="font-bold text-[#112A46] block mb-1">
                                Catatan Siswa:
                              </span>
                              {sub.note}
                            </div>
                          )}

                          {/* Lampiran File (Jika ada) */}
                          {sub.files.length > 0 && (() => {
                            const riskyCount = sub.files.filter(
                              (file) => inspectAttachmentSafety(file).isRisky
                            ).length;

                            return (
                              <div className="space-y-2.5">
                                <p className="text-xs font-extrabold text-[#112A46] uppercase tracking-wider">
                                  File Lampiran Siswa ({sub.files.length} File)
                                </p>

                                {riskyCount > 0 && (
                                  <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 px-3.5 py-3 text-xs text-amber-800 leading-relaxed">
                                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                                    <div>
                                      <p className="font-extrabold text-amber-900">
                                        Peringatan Keamanan: Siswa mengirimkan {riskyCount} file berpotensi berbahaya
                                      </p>
                                      <p className="text-[11px] text-amber-800 mt-0.5">
                                        File bertipe eksekusi/skrip/kode web (.exe, .bat, .sh, .sa, .php, .html, dll.) tetap bisa diunduh secara aman, tetapi periksa isinya sebelum dijalankan.
                                      </p>
                                    </div>
                                  </div>
                                )}

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  {sub.files.map((file, idx) => {
                                    const safety = inspectAttachmentSafety(file);
                                    if (isImageAttachment(file)) {
                                      return (
                                        <a
                                          key={`${file.url}-${idx}`}
                                          href={file.url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="group relative block overflow-hidden rounded-2xl border border-[#C4D2E1] bg-white hover:border-[#557392] transition-all"
                                        >
                                          {/* eslint-disable-next-line @next/next/no-img-element */}
                                          <img
                                            src={file.url}
                                            alt={file.name}
                                            className="max-h-52 w-full object-contain transition duration-200 group-hover:scale-[1.02]"
                                          />
                                          <span className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 rounded-xl bg-[#0A1B2E]/85 backdrop-blur-sm px-2.5 py-1 text-[11px] font-semibold text-[#F2F6FB] border border-[#557392]">
                                            <ZoomIn className="w-3.5 h-3.5" />
                                            {file.name}
                                          </span>
                                        </a>
                                      );
                                    }

                                    if (safety.isRisky) {
                                      return (
                                        <a
                                          key={`${file.url}-${idx}`}
                                          href={file.url}
                                          download={file.name}
                                          onClick={(e) =>
                                            void handleOpenSubmissionFile(e, file)
                                          }
                                          className="flex flex-col gap-2 px-4 py-3 rounded-2xl bg-amber-50 border border-amber-300 hover:border-amber-400 hover:bg-amber-100/70 text-xs text-amber-900 transition-all"
                                        >
                                          <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2 min-w-0">
                                              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700" />
                                              <span className="font-bold text-[#0A1B2E] truncate">
                                                {file.name}
                                              </span>
                                            </div>
                                            <Download className="w-3.5 h-3.5 shrink-0 text-amber-700" />
                                          </div>
                                          <div className="flex flex-wrap items-center gap-1.5">
                                            <span className="px-1.5 py-0.5 rounded bg-amber-100 border border-amber-300 text-[9px] font-extrabold text-amber-900 uppercase">
                                              Peringatan {safety.extension}
                                            </span>
                                            <span className="text-[10px] text-amber-800">
                                              {safety.categoryLabel}
                                            </span>
                                          </div>
                                        </a>
                                      );
                                    }

                                    return (
                                      <a
                                        key={`${file.url}-${idx}`}
                                        href={file.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center justify-between gap-2.5 px-4 py-3 rounded-2xl bg-[#E1E8F0] border border-[#C4D2E1] hover:border-[#557392] hover:bg-white text-xs text-[#0A1B2E] font-semibold transition-all"
                                      >
                                        <div className="flex items-center gap-2 min-w-0">
                                          <FileText className="w-4 h-4 shrink-0 text-[#557392]" />
                                          <span className="truncate">
                                            {file.name}
                                          </span>
                                        </div>
                                        <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[#557392]" />
                                      </a>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })()}

                          {/* Form Penilaian / Penyesuaian Nilai */}
                          {sub.status === 'accepted' ? (
                            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-800">
                                  <CheckCircle2 className="w-4 h-4" />
                                  Nilai Tercatat di Penilaian Pengajar
                                </span>
                                <span className="inline-flex items-center gap-1 text-sm font-black text-[#0A1B2E]">
                                  <Award className="w-4 h-4 text-amber-600" />
                                  {sub.grade} / 100
                                </span>
                              </div>
                              {sub.feedback && (
                                <p className="text-xs text-emerald-800 pt-2 border-t border-emerald-300">
                                  <strong className="text-emerald-900">
                                    Catatan Guru:
                                  </strong>{' '}
                                  {sub.feedback}
                                </p>
                              )}
                            </div>
                          ) : sub.status === 'returned' ? (
                            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-300 space-y-2">
                              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-rose-800">
                                <RotateCcw className="w-4 h-4" />
                                Tugas Dikembalikan (Menunggu Revisi Siswa)
                              </span>
                              {sub.feedback && (
                                <p className="text-xs text-rose-800 pt-2 border-t border-rose-300">
                                  <strong className="text-rose-900">
                                    Alasan Pengembalian:
                                  </strong>{' '}
                                  {sub.feedback}
                                </p>
                              )}
                            </div>
                          ) : (
                            (() => {
                              const gradeVal =
                                gradeInputs[sub.studentUsername] ?? '';
                              const feedbackVal =
                                feedbackInputs[sub.studentUsername] ?? '';
                              const isBusy =
                                processingStudent === sub.studentUsername;

                              return (
                                <div className="p-4 rounded-2xl bg-[#E1E8F0] border border-[#C4D2E1] space-y-3">
                                  <p className="text-xs font-extrabold text-[#0A1B2E]">
                                    Penilaian & Evaluasi Guru
                                  </p>

                                  <div className="flex flex-col sm:flex-row gap-2.5">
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
                                      className="sm:w-32 px-3.5 py-2.5 rounded-xl bg-white border border-[#C4D2E1] text-xs text-[#0A1B2E] focus:outline-none focus:border-[#557392]"
                                    />
                                    <input
                                      type="text"
                                      placeholder="Catatan penilaian atau alasan returned..."
                                      value={feedbackVal}
                                      onChange={(e) =>
                                        setFeedbackInputs((prev) => ({
                                          ...prev,
                                          [sub.studentUsername]: e.target.value,
                                        }))
                                      }
                                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-white border border-[#C4D2E1] text-xs text-[#0A1B2E] focus:outline-none focus:border-[#557392]"
                                    />
                                  </div>

                                  <div className="grid grid-cols-2 gap-3 pt-1">
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => handleReturnStudent(sub)}
                                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-800 text-xs font-bold disabled:opacity-50 cursor-pointer"
                                    >
                                      <RotateCcw className="w-3.5 h-3.5" />
                                      <span>Kembalikan (Returned)</span>
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => handleGradeStudent(sub)}
                                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] text-xs font-extrabold disabled:opacity-50 cursor-pointer"
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      <span>Terima & Nilai</span>
                                    </button>
                                  </div>
                                </div>
                              );
                            })()
                          )}
                        </>
                      ) : (
                        <div className="rounded-2xl bg-[#E1E8F0] border border-dashed border-[#C4D2E1] p-8 text-center space-y-1.5">
                          <p className="text-sm font-bold text-[#0A1B2E]">
                            {isQuizUlangan
                              ? 'Siswa ini belum mengerjakan ulangan'
                              : `Siswa ini belum mengumpulkan ${item.type.toLowerCase()}`}
                          </p>
                          <p className="text-xs text-[#34506D]">
                            {isQuizUlangan
                              ? 'Nilai akan masuk ke panel ini secara otomatis begitu siswa selesai mengerjakan.'
                              : 'Pengumpulan file siswa akan tampil di panel ini setelah siswa menyerahkan pekerjaannya.'}
                          </p>
                        </div>
                      )}

                      {/* Thread Komentar Pribadi */}
                      <div className="pt-4 border-t border-[#C4D2E1] space-y-3">
                        <span className="text-xs font-extrabold text-[#112A46] flex items-center gap-1.5">
                          <MessageSquare className="w-3.5 h-3.5 text-[#557392]" />
                          Komentar Pribadi dengan {activeStudentRow.name} (
                          {studentPrivateThread.length})
                        </span>

                        {studentPrivateThread.length > 0 && (
                          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                            {studentPrivateThread.map((pc) => (
                              <div
                                key={pc.id}
                                className={`px-3.5 py-2.5 rounded-xl text-xs border ${
                                  pc.senderRole === 'Teacher'
                                    ? 'bg-[#112A46] border-[#112A46] text-[#F2F6FB]'
                                    : 'bg-[#E1E8F0] border-[#C4D2E1] text-[#0A1B2E]'
                                }`}
                              >
                                <div className={`flex items-center justify-between text-[10px] mb-0.5 ${pc.senderRole === 'Teacher' ? 'text-[#C4D2E1]' : 'text-[#557392]'}`}>
                                  <span className={`font-bold ${pc.senderRole === 'Teacher' ? 'text-[#F2F6FB]' : 'text-[#0A1B2E]'}`}>
                                    {pc.senderName}
                                  </span>
                                  <span>
                                    {new Date(pc.createdAt).toLocaleString(
                                      'id-ID',
                                      {
                                        day: 'numeric',
                                        month: 'short',
                                        hour: '2-digit',
                                        minute: '2-digit',
                                      }
                                    )}
                                  </span>
                                </div>
                                <p className="whitespace-pre-line">
                                  {pc.message}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}

                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            handleSendPrivateComment(
                              activeStudentRow.username,
                              replyVal
                            );
                          }}
                          className="flex items-center gap-2"
                        >
                          <input
                            type="text"
                            value={replyVal}
                            onChange={(e) =>
                              setReplyInputs((prev) => ({
                                ...prev,
                                [activeStudentRow.username]: e.target.value,
                              }))
                            }
                            placeholder={`Kirim komentar pribadi ke ${activeStudentRow.name}...`}
                            className="flex-1 px-4 py-2.5 rounded-full bg-white border border-[#C4D2E1] focus:border-[#557392] text-xs text-[#0A1B2E] placeholder-[#7A8CA6] focus:outline-none"
                          />
                          <button
                            type="submit"
                            disabled={sendingPrivateComment || !replyVal.trim()}
                            className="p-2.5 rounded-full bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] disabled:opacity-40 cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" />
                          </button>
                        </form>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="rounded-3xl qr-card border-dashed p-12 text-center text-xs text-[#34506D]">
                  Belum ada siswa yang terdaftar di kelas ini.
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      <CreateQuizModal
        isOpen={isQuizModalOpen}
        onClose={() => setIsQuizModalOpen(false)}
        user={user}
      />
    </div>
  );
}

export default function TaskSubmissionsPage() {
  return (
    <Suspense fallback={<SubmissionsLoadingFallback />}>
      <TaskSubmissionsContent />
    </Suspense>
  );
}