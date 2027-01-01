'use client';

import React, {
  Suspense,
  useEffect,
  useState,
  ChangeEvent,
  FormEvent,
} from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  BookOpen,
  ClipboardList,
  FileCheck2,
  Megaphone,
  Calendar,
  Clock,
  Link2,
  ExternalLink,
  FileText,
  ZoomIn,
  UploadCloud,
  CheckCircle2,
  Trash2,
  Loader2,
  Award,
  Users,
  Send,
  RotateCcw,
  Lock,
  Plus,
  Sparkles,
  ShieldCheck,
  User as UserIcon,
  XCircle,
  ArrowUpRight,
  FolderCheck,
  Play,
  EyeOff,
  Gamepad2,
  AlertTriangle,
  Download,
  Ban,
} from 'lucide-react';
import Background from '@/app/Login/components/Background';
import DashboardNavbar from '@/app/Dashboard/components/DashboardNavbar';
import { UserData } from '@/app/Dashboard/components/UserProfileCard';
import CreateQuizModal from '@/app/Dashboard/components/CreateQuizModal';
import { ClassItem } from '@/app/types/api';
import { apiClient, isModerationError } from '@/app/lib/api-client';
import {
  detectSuspiciousVulgarName,
  formatRiskyFilesList,
  inspectAttachmentSafety,
  inspectFileSafety,
  isSafePreviewImage,
} from '@/app/lib/file-safety';
import {
  ClassContentItem,
  ContentType,
  AttachmentFile,
  StudentSubmission,
  ClassComment,
  PrivateComment,
} from '@/app/types/api';
import { trackAchievement } from '@/app/utils/trackAchievement';
import { usePopup } from '@/app/components/PopupProvider';

interface EnrolledStudent {
  username: string;
  name: string;
  schoolLevel: string;
}

const TYPE_META: Record<
  ContentType,
  {
    icon: React.ReactNode;
    orbStyle: string;
    badgeStyle: string;
    label: string;
  }
> = {
  Materi: {
    icon: <BookOpen className="w-6 h-6 text-[#112A46]" />,
    orbStyle: 'bg-[#E1E8F0] border-2 border-[#C4D2E1]',
    badgeStyle: 'bg-[#1B3B5A] text-[#F2F6FB] border-[#557392]',
    label: 'MATERI PEMBELAJARAN',
  },
  Tugas: {
    icon: <ClipboardList className="w-6 h-6 text-[#F2F6FB]" />,
    orbStyle: 'bg-[#557392] border-2 border-[#34506D]',
    badgeStyle: 'bg-[#557392] text-[#F2F6FB] border-[#557392]',
    label: 'TUGAS KELAS',
  },
  Ulangan: {
    icon: <FileCheck2 className="w-6 h-6 text-[#F2F6FB]" />,
    orbStyle: 'bg-[#112A46] border-2 border-[#112A46]',
    badgeStyle: 'bg-[#112A46] text-[#F2F6FB] border-[#34506D]',
    label: 'ULANGAN / EVALUASI',
  },
  Pengumuman: {
    icon: <Megaphone className="w-6 h-6 text-[#112A46]" />,
    orbStyle: 'bg-[#E1E8F0] border-2 border-[#C4D2E1]',
    badgeStyle: 'bg-[#1B3B5A] text-[#E1E8F0] border-[#557392]',
    label: 'PENGUMUMAN',
  },
};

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

interface LegacyClassContentItem extends ClassContentItem {
  fileUrl?: string;
  fileName?: string;
  fileType?: string;
  attachmentNote?: string;
}

function DetailLoadingFallback({ label = 'konten' }: { label?: string }) {
  return (
    <div className="relative min-h-screen w-full bg-[#112A46] text-[#F2F6FB] flex flex-col items-center justify-center">
      <Background />
      <div className="relative z-10 flex flex-col items-center gap-3">
        <Loader2 className="w-10 h-10 text-[#C4D2E1] animate-spin" />
        <p className="text-sm text-[#E1E8F0] font-medium tracking-wide">
          Memuat detail {label}...
        </p>
      </div>
    </div>
  );
}

function ClassContentDetailContent() {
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

  // State Pengumpulan Siswa
  const [keptFiles, setKeptFiles] = useState<AttachmentFile[]>([]);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [studentNote, setStudentNote] = useState<string>('');
  const [submittingWork, setSubmittingWork] = useState<boolean>(false);
  const [unsubmittingWork, setUnsubmittingWork] = useState<boolean>(false);

  // State Komentar Kelas & Komentar Pribadi
  const [classCommentInput, setClassCommentInput] = useState<string>('');
  const [sendingClassComment, setSendingClassComment] =
    useState<boolean>(false);

  const [privateCommentInput, setPrivateCommentInput] = useState<string>('');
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
        setClassItem(classData.classItem);
        setStudents(classData.enrolledStudents || []);

        const foundItem: ClassContentItem | undefined = (
          classData.contents || []
        ).find((c: ClassContentItem) => c.id === contentId);

        if (!foundItem) {
          router.push(`/Class/${classId}`);
          return;
        }

        setItem(foundItem);

        const existingSub = foundItem.submissions?.find(
          (s: StudentSubmission) => s.studentUsername === userData.username
        );
        if (existingSub) {
          setKeptFiles(existingSub.files || []);
          setStudentNote(existingSub.note || '');
        } else {
          setKeptFiles([]);
          setStudentNote('');
        }
        setPendingFiles([]);
      } catch (error) {
        console.error('Error loading content detail:', error);
        router.push(`/Class/${classId}`);
      } finally {
        if (active) setLoading(false);
      }
    };

    void init();
    return () => {
      active = false;
    };
  }, [classId, contentId, router]);

  const itemId = item?.id;
  const itemType = item?.type;

  useEffect(() => {
    if (itemId && itemType === 'Materi') {
      trackAchievement('material_read', itemId);
    }
  }, [itemId, itemType]);

  if (loading || !user || !classItem || !item) {
    return (
      <DetailLoadingFallback
        label={item?.type?.toLowerCase() || 'konten'}
      />
    );
  }

  const isTeacher =
    user.role === 'Teacher' && classItem.teacherUsername === user.username;
  const isGradableTask = item.type === 'Tugas' || item.type === 'Ulangan';
  const isQuizUlangan =
    item.type === 'Ulangan' && Boolean(item.linkedQuizCode);
  const isPastDeadline = checkDeadlinePassed(item.dueDate, item.dueTime);
  const meta = TYPE_META[item.type] || TYPE_META.Tugas;

  const mySubmission: StudentSubmission | undefined = !isTeacher
    ? item.submissions?.find(
        (s: StudentSubmission) => s.studentUsername === user.username
      )
    : undefined;

  const hasCompletedQuiz =
    isQuizUlangan &&
    Boolean(mySubmission && mySubmission.status !== 'unsubmitted');

  const isSubmittedStatus = mySubmission?.status === 'submitted';
  const isAcceptedStatus = mySubmission?.status === 'accepted';
  const isReturnedStatus = mySubmission?.status === 'returned';

  const canStudentEditOrSubmit = (() => {
    if (!isGradableTask || isTeacher) return false;
    if (isAcceptedStatus || isSubmittedStatus) return false;
    if (isReturnedStatus) return true;
    if (!isPastDeadline) return true;
    if (item.allowLateSubmission) return true;
    return false;
  })();

  const formattedDate = new Date(item.createdAt).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const legacyItem = item as LegacyClassContentItem;
  const teacherAttachments: AttachmentFile[] =
    item.attachments && item.attachments.length > 0
      ? item.attachments
      : legacyItem.fileUrl
      ? [
          {
            url: legacyItem.fileUrl,
            name: legacyItem.fileName || 'Lampiran File',
            type: legacyItem.fileType || 'application/octet-stream',
          },
        ]
      : [];

  const clickableLink =
    item.linkUrl ||
    (legacyItem.attachmentNote &&
    /^https?:\/\//i.test(legacyItem.attachmentNote)
      ? legacyItem.attachmentNote
      : undefined);

  const classComments: ClassComment[] = item.classComments || [];
  const myPrivateComments: PrivateComment[] = (
    item.privateComments || []
  ).filter((pc: PrivateComment) => pc.studentUsername === user.username);

  const totalStudentFiles = keptFiles.length + pendingFiles.length;

  const riskyTeacherAttachments = teacherAttachments.filter(
    (file) => inspectAttachmentSafety(file).isRisky
  );
  const vulgarPendingFiles = pendingFiles
    .filter((file) => Boolean(detectSuspiciousVulgarName(file.name)))
    .map((file) => file.name);
  const riskyStudentFiles = [
    ...keptFiles
      .filter((file) => inspectAttachmentSafety(file).isRisky)
      .map((file) => file.name),
    ...pendingFiles
      .filter(
        (file) =>
          inspectFileSafety(file.name).isRisky &&
          !detectSuspiciousVulgarName(file.name)
      )
      .map((file) => file.name),
  ];

  const handleModerationFailure = async (
    error: unknown,
    fallbackTitle: string,
    fallbackMessage: string
  ) => {
    if (isModerationError(error)) {
      const mod = error.moderation;
      if (mod.flaggedFiles && mod.flaggedFiles.length > 0) {
        const flaggedSet = new Set(mod.flaggedFiles);
        setPendingFiles((prev) => prev.filter((f) => !flaggedSet.has(f.name)));
      }
      if (mod.banned) {
        await showError(
          error.message,
          `Akun Diban Otomatis (${mod.banDurationLabel || 'Diblokir'})`,
          'Ke Halaman Login'
        );
        router.push('/Login');
        return;
      }
      await showWarning(
        error.message,
        `Peringatan Konten Vulgar (${mod.warningsInStage}/${mod.stageLimit})`
      );
      return;
    }

    const message = error instanceof Error ? error.message : fallbackMessage;
    await showError(message, fallbackTitle);
  };

  const handleOpenAttachment = async (
    e: React.MouseEvent<HTMLAnchorElement>,
    file: AttachmentFile
  ) => {
    const safety = inspectAttachmentSafety(file);
    if (!safety.isRisky) return;

    e.preventDefault();
    const confirmed = await showConfirm({
      variant: 'warning',
      title: 'Peringatan Keamanan File',
      message: `File "${file.name}" (${safety.extension || 'berisiko'}) terdeteksi berpotensi berbahaya. ${safety.warningMessage} Pastikan Anda memercayai pengirim sebelum membuka atau menjalankan file ini. Tetap unduh file?`,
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

  const handleSelectFiles = (e: ChangeEvent<HTMLInputElement>) => {
    if (!canStudentEditOrSubmit) return;
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const newlyVulgar = files.filter((f) =>
      Boolean(detectSuspiciousVulgarName(f.name))
    );
    const newlyRisky = files.filter(
      (f) => inspectFileSafety(f.name).isRisky && !detectSuspiciousVulgarName(f.name)
    );

    setPendingFiles((prev) => [...prev, ...files]);
    e.target.value = '';

    if (newlyVulgar.length > 0) {
      void showWarning(
        `Judul file mencurigakan/vulgar terdeteksi: ${formatRiskyFilesList(
          newlyVulgar.map((f) => f.name)
        )}. File vulgar tidak dapat dikirim — jika tetap mencoba mengirim, file akan diblokir dan memicu peringatan (lebih dari 3x = ban otomatis 1 bulan, 3x lagi = 1 tahun, berikutnya = permanen).`,
        'Konten Vulgar Dilarang'
      );
    } else if (newlyRisky.length > 0) {
      void showWarning(
        `File berikut terdeteksi berpotensi berbahaya: ${formatRiskyFilesList(
          newlyRisky.map((f) => f.name)
        )}. File tetap dapat dikirim sebagai tugas, namun akan diberi tanda peringatan keamanan untuk guru.`,
        'Peringatan File Berbahaya'
      );
    }
  };

  const handleSubmitWork = async () => {
    if (!canStudentEditOrSubmit) return;
    if (pendingFiles.length === 0 && keptFiles.length === 0) {
      await showWarning('Tambahkan minimal 1 file sebelum mengumpulkan.', 'Lampiran Kosong');
      return;
    }

    if (riskyStudentFiles.length > 0) {
      const confirmed = await showConfirm({
        variant: 'warning',
        title: 'Tetap Kirim File Berpotensi Berbahaya?',
        message: `Tugas Anda memuat ${riskyStudentFiles.length} file berisiko (${formatRiskyFilesList(
          riskyStudentFiles
        )}). File seperti .exe, .bat, .sh, .sa, .php, atau .html tetap bisa dikirim, tetapi akan ditandai peringatan keamanan. Tetap serahkan tugas?`,
        confirmText: 'Tetap Kirim',
        cancelText: 'Periksa Lagi',
      });
      if (!confirmed) return;
    }

    setSubmittingWork(true);
    try {
      const formData = new FormData();
      formData.append('note', studentNote);
      formData.append('keepFiles', JSON.stringify(keptFiles));

      pendingFiles.forEach((f) => formData.append('files', f));

      const data = await apiClient.submitAssignment(classId, item.id, formData);
      if (data?.item) {
        setItem(data.item);
        setPendingFiles([]);
        const updatedSub = data.item.submissions?.find(
          (s: StudentSubmission) => s.studentUsername === user.username
        );
        setKeptFiles(updatedSub?.files || []);
        if (data?.hasSecurityWarning) {
          await showWarning(
            data.message ||
              'Tugas berhasil diserahkan dengan peringatan keamanan pada file berisiko.',
            'Terkirim dengan Peringatan'
          );
        } else {
          await showSuccess(data.message || 'Tugas berhasil diserahkan!', 'Tugas Terkirim!');
        }
      } else {
        await showError('Gagal mengumpulkan tugas', 'Gagal Mengirim');
      }
    } catch (error: unknown) {
      if (!isModerationError(error)) {
        console.error('Error submitting work:', error);
      }
      await handleModerationFailure(
        error,
        'Gagal Mengirim',
        'Gagal mengumpulkan tugas'
      );
    } finally {
      setSubmittingWork(false);
    }
  };

  const handleUnsubmitWork = async () => {
    if (!isSubmittedStatus) return;

    if (isPastDeadline && !item.allowLateSubmission) {
      const confirmed = await showConfirm({
        variant: 'warning',
        destructive: true,
        title: 'Batalkan Pengiriman?',
        message:
          'Tenggat waktu sudah lewat dan pengumpulan terlambat ditutup oleh pengajar. Jika dibatalkan, Anda tidak dapat mengirim ulang. Tetap batalkan pengiriman?',
        confirmText: 'Ya, Batalkan',
        cancelText: 'Kembali',
      });
      if (!confirmed) return;
    }

    setUnsubmittingWork(true);
    try {
      const data = await apiClient.unsubmitAssignment(classId, item.id);
      if (data?.item) {
        setItem(data.item);
        const updatedSub = data.item.submissions?.find(
          (s: StudentSubmission) => s.studentUsername === user.username
        );
        setKeptFiles(updatedSub?.files || []);
        setStudentNote(updatedSub?.note || '');
      } else {
        await showError('Gagal membatalkan pengiriman', 'Gagal Membatalkan');
      }
    } catch (error: unknown) {
      console.error('Error unsubmitting work:', error);
      const message =
        error instanceof Error ? error.message : 'Gagal membatalkan pengiriman';
      await showError(message, 'Gagal Membatalkan');
    } finally {
      setUnsubmittingWork(false);
    }
  };

  const handleSendClassComment = async (e: FormEvent) => {
    e.preventDefault();
    const text = classCommentInput.trim();
    if (!text) return;

    setSendingClassComment(true);
    try {
      const data = await apiClient.addClassComment(classId, item.id, text);
      if (data?.item) {
        setItem(data.item);
        setClassCommentInput('');
      } else {
        await showError('Gagal mengirim komentar', 'Gagal Mengirim');
      }
    } catch (error: unknown) {
      if (!isModerationError(error)) {
        console.error('Error sending class comment:', error);
      }
      await handleModerationFailure(
        error,
        'Gagal Mengirim',
        'Gagal mengirim komentar'
      );
    } finally {
      setSendingClassComment(false);
    }
  };

  const handleSendPrivateComment = async (
    targetStudentUsername: string,
    messageText: string,
    clearFn: () => void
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
        clearFn();
      } else {
        await showError('Gagal mengirim komentar pribadi', 'Gagal Mengirim');
      }
    } catch (error: unknown) {
      if (!isModerationError(error)) {
        console.error('Error sending private comment:', error);
      }
      await handleModerationFailure(
        error,
        'Gagal Mengirim',
        'Gagal mengirim komentar pribadi'
      );
    } finally {
      setSendingPrivateComment(false);
    }
  };

  // Statistik ringkas untuk guru
  const activeSubmissions = (item.submissions || []).filter(
    (s) => s.status !== 'unsubmitted'
  );
  const pendingReviewCount = activeSubmissions.filter(
    (s) => s.status === 'submitted'
  ).length;
  const acceptedCount = activeSubmissions.filter(
    (s) => s.status === 'accepted'
  ).length;
  const returnedCount = activeSubmissions.filter(
    (s) => s.status === 'returned'
  ).length;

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
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() =>
                  router.push(
                    `/Class/${classId}?tab=${
                      item.type === 'Pengumuman' ? 'forum' : 'tugas'
                    }`
                  )
                }
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#1B3B5A] hover:bg-[#34506D] border border-[#557392] text-[#F2F6FB] text-xs font-bold transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali ke Kelas</span>
              </button>

              <div className="hidden sm:flex items-center gap-2 text-xs text-[#C4D2E1] truncate">
                <span className="text-[#F2F6FB] font-semibold truncate max-w-44">
                  {classItem.name}
                </span>
                <span className="text-[#7A8CA6]">/</span>
                <span className="text-[#E1E8F0] font-bold">{item.type}</span>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border tracking-wider ${meta.badgeStyle}`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              {meta.label}
            </span>
          </div>
        </div>

        {/* Konten Utama 2 Kolom */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-7">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            {/* KOLOM KIRI (8/12): DETAIL TUGAS + LAMPIRAN + KOMENTAR KELAS */}
            <div className="lg:col-span-8 space-y-6">
              <div className="relative rounded-2xl qr-card p-6 md:p-8 overflow-hidden">
                <div className="flex items-start gap-4">
                  <div
                    className={`w-13 h-13 shrink-0 rounded-xl flex items-center justify-center ${meta.orbStyle}`}
                  >
                    {meta.icon}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h1 className="font-heading text-2xl md:text-3xl font-bold tracking-tight text-[#0A1B2E]">
                      {item.type === 'Pengumuman'
                        ? `Pengumuman dari ${item.authorName}`
                        : `${item.type.toUpperCase()} - ${item.title}`}
                    </h1>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#557392] mt-1.5">
                      <span className="font-bold text-[#112A46] uppercase tracking-wide">
                        {item.authorName}
                      </span>
                      <span>•</span>
                      <span>{formattedDate}</span>
                    </div>

                    {isGradableTask && (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[#112A46] font-mono-num">100 poin</span>
                          {isQuizUlangan && (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E1E8F0] text-[#112A46] border border-[#C4D2E1]">
                              Quiz Ulangan • #{item.linkedQuizCode}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#E1E8F0] border ${
                              isPastDeadline
                                ? 'border-rose-300 text-rose-800'
                                : 'border-emerald-300 text-emerald-800'
                            }`}
                          >
                            <Calendar className="w-3.5 h-3.5" />
                            Tenggat: {formatDueDisplay(item.dueDate, item.dueTime)}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="my-5 h-px w-full bg-[#C4D2E1]" />

                <div className="text-sm md:text-[15px] text-[#0A1B2E] leading-relaxed whitespace-pre-line">
                  {item.description}
                </div>

                {teacherAttachments.length > 0 && (
                  <div className="mt-6 pt-5 border-t border-[#C4D2E1] space-y-3">
                    <p className="text-xs font-extrabold text-[#112A46] uppercase tracking-wider">
                      Lampiran Materi / Soal ({teacherAttachments.length} File)
                    </p>

                    {riskyTeacherAttachments.length > 0 && (
                      <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 px-3.5 py-3 text-xs text-amber-800 leading-relaxed">
                        <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-extrabold text-amber-900">
                            Peringatan Keamanan: {riskyTeacherAttachments.length} lampiran berpotensi berbahaya
                          </p>
                          <p className="text-[11px] text-amber-800 mt-0.5">
                            Lampiran bertanda peringatan (.exe, .bat, .sh, .sa, .php, .html, dll.) tetap dapat diunduh, tetapi periksa keamanan file terlebih dahulu sebelum menjalankannya.
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {teacherAttachments.map((file, idx) => {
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
                                className="max-h-60 w-full object-contain transition duration-200 group-hover:scale-[1.02]"
                              />
                              <span className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 rounded-xl bg-[#0A1B2E]/85 backdrop-blur-sm px-3 py-1 text-[11px] font-semibold text-[#F2F6FB] border border-[#557392]">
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
                              onClick={(e) => void handleOpenAttachment(e, file)}
                              className="flex flex-col gap-2 px-4 py-3 rounded-2xl bg-amber-50 border border-amber-300 hover:border-amber-400 hover:bg-amber-100/70 text-xs text-amber-900 transition-all"
                            >
                              <div className="flex items-center justify-between gap-2.5">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <div className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-center shrink-0">
                                    <AlertTriangle className="w-4 h-4 text-amber-700" />
                                  </div>
                                  <div className="min-w-0">
                                    <span className="block font-bold text-[#0A1B2E] truncate">
                                      {file.name}
                                    </span>
                                    <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-amber-100 border border-amber-300 text-[9px] font-extrabold text-amber-900 uppercase">
                                      Peringatan Keamanan {safety.extension}
                                    </span>
                                  </div>
                                </div>
                                <Download className="w-4 h-4 shrink-0 text-amber-700" />
                              </div>
                              <p className="text-[11px] text-amber-800 leading-snug">
                                {safety.warningMessage}
                              </p>
                            </a>
                          );
                        }

                        return (
                          <a
                            key={`${file.url}-${idx}`}
                            href={file.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#E1E8F0] border border-[#C4D2E1] hover:border-[#557392] hover:bg-white text-xs text-[#0A1B2E] font-semibold transition-all"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-9 h-9 rounded-xl bg-white border border-[#C4D2E1] flex items-center justify-center shrink-0">
                                <FileText className="w-4 h-4 text-[#112A46]" />
                              </div>
                              <span className="truncate">{file.name}</span>
                            </div>
                            <ExternalLink className="w-4 h-4 shrink-0 text-[#557392]" />
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}

                {clickableLink && (
                  <div className="mt-4">
                    <a
                      href={clickableLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-[#E1E8F0] border border-[#C4D2E1] hover:border-[#557392] hover:bg-white text-xs text-[#112A46] font-semibold transition-all break-all"
                    >
                      <Link2 className="w-4 h-4 shrink-0 text-[#557392]" />
                      <span>{clickableLink}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-80" />
                    </a>
                  </div>
                )}
              </div>

              {/* Bagian Komentar Kelas */}
              <div className="rounded-3xl qr-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold text-[#0A1B2E] flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#557392]" />
                    <span>Komentar kelas ({classComments.length})</span>
                  </h2>
                  <span className="text-[11px] text-[#557392]">
                    Terlihat oleh semua di kelas
                  </span>
                </div>

                {classComments.length > 0 && (
                  <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                    {classComments.map((comment) => (
                      <div
                        key={comment.id}
                        className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#E1E8F0] border border-[#C4D2E1]"
                      >
                        <div className="w-8 h-8 rounded-full bg-[#112A46] text-[#F2F6FB] flex items-center justify-center text-xs font-extrabold shrink-0">
                          {comment.authorName.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-[#0A1B2E]">
                              {comment.authorName}
                            </span>
                            {comment.authorRole === 'Teacher' && (
                              <span className="px-2 py-0.5 rounded-full bg-[#112A46] text-[10px] font-bold text-[#F2F6FB]">
                                Pengajar
                              </span>
                            )}
                            <span className="text-[10px] text-[#557392]">
                              {new Date(comment.createdAt).toLocaleString(
                                'id-ID'
                              )}
                            </span>
                          </div>
                          <p className="text-xs text-[#0A1B2E] mt-1 whitespace-pre-line leading-relaxed">
                            {comment.message}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={handleSendClassComment}
                  className="flex items-center gap-2.5 pt-1"
                >
                  <div className="w-9 h-9 rounded-full bg-[#112A46] text-[#F2F6FB] flex items-center justify-center text-xs font-extrabold shrink-0">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <input
                    type="text"
                    value={classCommentInput}
                    onChange={(e) => setClassCommentInput(e.target.value)}
                    placeholder="Tambahkan komentar kelas..."
                    className="flex-1 px-4 py-2.5 rounded-full bg-white border border-[#C4D2E1] focus:border-[#557392] text-xs text-[#0A1B2E] placeholder-[#7A8CA6] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={sendingClassComment || !classCommentInput.trim()}
                    className="p-2.5 rounded-full bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] transition-all disabled:opacity-40 cursor-pointer"
                    title="Kirim komentar kelas"
                  >
                    {sendingClassComment ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* KOLOM KANAN (4/12) */}
            <div className="lg:col-span-4 space-y-6">
              {/* 1. SIDEBAR UNTUK SISWA */}
              {!isTeacher && isGradableTask && (
                <>
                  {isQuizUlangan ? (
                    <div className="relative rounded-3xl qr-card p-6 space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="text-lg font-extrabold text-[#0A1B2E] tracking-tight flex items-center gap-2">
                          <Gamepad2 className="w-5 h-5 text-[#112A46]" />
                          <span>Quiz Ulangan</span>
                        </h2>

                        {hasCompletedQuiz ? (
                          <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-[11px] font-extrabold">
                            Selesai
                          </span>
                        ) : isPastDeadline && !item.allowLateSubmission ? (
                          <span className="px-2.5 py-1 rounded-full bg-rose-50 border border-rose-300 text-rose-800 text-[11px] font-extrabold">
                            Ditutup
                          </span>
                        ) : (
                          <span
                            className={`text-xs font-extrabold ${
                              isPastDeadline ? 'text-amber-700' : 'text-emerald-700'
                            }`}
                          >
                            {isPastDeadline ? 'Terlambat' : 'Siap Dikerjakan'}
                          </span>
                        )}
                      </div>

                      <div className="p-3.5 rounded-2xl bg-[#E1E8F0] border border-[#C4D2E1] space-y-1.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[#34506D]">Kode Quiz</span>
                          <span className="font-mono font-extrabold text-[#112A46]">
                            #{item.linkedQuizCode}
                          </span>
                        </div>
                        {item.linkedQuizTitle && (
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[#34506D]">Judul Quiz</span>
                            <span className="font-bold text-[#0A1B2E] truncate max-w-44">
                              {item.linkedQuizTitle}
                            </span>
                          </div>
                        )}
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[#34506D]">Kesempatan</span>
                          <span className="font-bold text-[#112A46]">
                            1x Pengerjaan
                          </span>
                        </div>
                      </div>

                      {hasCompletedQuiz && mySubmission ? (
                        <div className="space-y-3">
                          {item.isGradePublished ? (
                            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-800">
                                  <CheckCircle2 className="w-4 h-4" />
                                  Nilai Ulangan
                                </span>
                                <span className="inline-flex items-center gap-1 text-base font-black text-[#0A1B2E]">
                                  <Award className="w-4 h-4 text-amber-600" />
                                  {mySubmission.grade} / 100
                                </span>
                              </div>
                              {mySubmission.quizResult && (
                                <p className="text-[11px] text-emerald-800">
                                  Jawaban benar:{' '}
                                  {mySubmission.quizResult.correctCount} /{' '}
                                  {mySubmission.quizResult.totalQuestions} soal
                                </p>
                              )}
                              {mySubmission.feedback && (
                                <p className="text-xs text-emerald-800 pt-1 border-t border-emerald-300">
                                  {mySubmission.feedback}
                                </p>
                              )}
                            </div>
                          ) : (
                            <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-xs text-amber-800">
                              <EyeOff className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                              <span>
                                Quiz sudah dikerjakan. Menunggu pengajar
                                memublikasikan nilai.
                              </span>
                            </div>
                          )}

                          <button
                            type="button"
                            disabled
                            className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-full bg-[#E1E8F0] border border-[#C4D2E1] text-[#557392] text-xs font-extrabold cursor-not-allowed"
                          >
                            <Lock className="w-4 h-4 text-[#557392]" />
                            <span>Sudah Dikerjakan</span>
                          </button>
                        </div>
                      ) : isPastDeadline && !item.allowLateSubmission ? (
                        <div className="flex items-start gap-2 p-3.5 rounded-2xl bg-rose-50 border border-rose-300 text-xs text-rose-800">
                          <Lock className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                          <span>
                            Tenggat waktu sudah lewat dan pengumpulan terlambat
                            ditutup oleh pengajar.
                          </span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            router.push(
                              `/Play/${item.linkedQuizCode}?classId=${classId}&contentId=${item.id}`
                            )
                          }
                          className="flex items-center justify-center gap-2 w-full py-3.5 px-4 rounded-xl bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] text-xs font-bold transition-colors active:scale-95 cursor-pointer"
                        >
                          <Play className="w-4 h-4" />
                          <span>Masuk & Kerjakan Quiz</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="relative rounded-2xl qr-card p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-heading text-lg font-bold text-[#0A1B2E] tracking-tight">
                        Tugas Anda
                      </h2>

                      {isAcceptedStatus ? (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-[11px] font-extrabold">
                          Accepted
                        </span>
                      ) : isReturnedStatus ? (
                        <span className="px-2.5 py-1 rounded-full bg-rose-50 border border-rose-300 text-rose-800 text-[11px] font-extrabold">
                          Returned
                        </span>
                      ) : isSubmittedStatus ? (
                        <span className="px-2.5 py-1 rounded-full bg-[#112A46] border border-[#112A46] text-[#F2F6FB] text-[11px] font-extrabold">
                          Diserahkan
                        </span>
                      ) : (
                        <span
                          className={`text-xs font-extrabold ${
                            isPastDeadline ? 'text-rose-700' : 'text-emerald-700'
                          }`}
                        >
                          {isPastDeadline ? 'Terlambat' : 'Ditugaskan'}
                        </span>
                      )}
                    </div>

                    {isAcceptedStatus && mySubmission && (
                      <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-800">
                            <CheckCircle2 className="w-4 h-4" />
                            Accepted (Diterima)
                          </span>
                          <span className="inline-flex items-center gap-1 text-base font-black text-[#0A1B2E]">
                            <Award className="w-4 h-4 text-amber-600" />
                            {mySubmission.grade} / 100
                          </span>
                        </div>
                        {mySubmission.feedback && (
                          <p className="text-xs text-emerald-800 pt-1 border-t border-emerald-300">
                            {mySubmission.feedback}
                          </p>
                        )}
                      </div>
                    )}

                    {isReturnedStatus && mySubmission && (
                      <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-300 text-xs text-rose-800 space-y-1">
                        <span className="font-extrabold flex items-center gap-1.5 text-rose-900">
                          <RotateCcw className="w-3.5 h-3.5" />
                          Dikembalikan oleh Guru:
                        </span>
                        <p>{mySubmission.feedback}</p>
                      </div>
                    )}

                    {vulgarPendingFiles.length > 0 && (
                      <div className="flex items-start gap-2 rounded-2xl border border-rose-300 bg-rose-50 p-3 text-[11px] text-rose-800 leading-relaxed">
                        <Ban className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-extrabold text-rose-900">
                            Dilarang: {vulgarPendingFiles.length} file terindikasi judul vulgar/mencurigakan
                          </p>
                          <p className="text-rose-800 mt-0.5">
                            Foto vulgar, berbikini, minim pakaian, bertelanjang dada, maupun judul file mencurigakan tidak bisa dikirim dan memicu peringatan (&gt;3x = ban 1 bulan, 3x lagi = 1 tahun, berikutnya = ban permanen).
                          </p>
                        </div>
                      </div>
                    )}

                    {riskyStudentFiles.length > 0 && (
                      <div className="flex items-start gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-3 text-[11px] text-amber-800 leading-relaxed">
                        <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-extrabold text-amber-900">
                            Peringatan: {riskyStudentFiles.length} file berpotensi berbahaya
                          </p>
                          <p className="text-amber-800 mt-0.5">
                            File tetap dapat dikirim, tetapi akan ditandai dengan label peringatan keamanan saat diperiksa guru.
                          </p>
                        </div>
                      </div>
                    )}

                    {keptFiles.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-[11px] font-bold text-[#34506D] uppercase tracking-wider">
                          Lampiran Anda ({keptFiles.length} File)
                        </p>
                        {keptFiles.map((file, idx) => {
                          const safety = inspectAttachmentSafety(file);
                          return (
                            <div
                              key={`${file.url}-${idx}`}
                              className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-xs ${
                                safety.isRisky
                                  ? 'bg-amber-50 border-amber-300'
                                  : 'bg-[#E1E8F0] border-[#C4D2E1]'
                              }`}
                            >
                              <a
                                href={file.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => void handleOpenAttachment(e, file)}
                                className={`flex items-center gap-2 hover:underline truncate min-w-0 ${
                                  safety.isRisky ? 'text-amber-900' : 'text-[#112A46]'
                                }`}
                              >
                                {safety.isRisky ? (
                                  <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700" />
                                ) : (
                                  <FileText className="w-4 h-4 shrink-0 text-[#557392]" />
                                )}
                                <span className="truncate">{file.name}</span>
                                {safety.isRisky && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-100 border border-amber-300 text-[9px] font-extrabold text-amber-900 uppercase shrink-0">
                                    Peringatan {safety.extension}
                                  </span>
                                )}
                              </a>

                              {canStudentEditOrSubmit && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setKeptFiles((prev) =>
                                      prev.filter((_, i) => i !== idx)
                                    )
                                  }
                                  className="p-1 text-rose-700 hover:text-rose-900 shrink-0 cursor-pointer"
                                  title="Hapus file"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {canStudentEditOrSubmit && pendingFiles.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-[11px] font-bold text-[#112A46]">
                          File Baru Siap Kirim ({pendingFiles.length}):
                        </p>
                        {pendingFiles.map((file, idx) => {
                          const isVulgar = Boolean(detectSuspiciousVulgarName(file.name));
                          const safety = inspectFileSafety(file.name);
                          const isRisky = safety.isRisky && !isVulgar;
                          return (
                            <div
                              key={`${file.name}-${idx}`}
                              className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs ${
                                isVulgar
                                  ? 'bg-rose-50 border-rose-300'
                                  : isRisky
                                  ? 'bg-amber-50 border-amber-300'
                                  : 'bg-[#E1E8F0] border-[#C4D2E1]'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                {isVulgar ? (
                                  <Ban className="w-3.5 h-3.5 text-rose-700 shrink-0" />
                                ) : isRisky ? (
                                  <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                                ) : null}
                                <span className="truncate text-[#0A1B2E]">
                                  {file.name}
                                </span>
                                {isVulgar && (
                                  <span className="px-1.5 py-0.5 rounded bg-rose-100 border border-rose-300 text-[9px] font-extrabold text-rose-800 uppercase shrink-0">
                                    Dilarang (Vulgar)
                                  </span>
                                )}
                                {isRisky && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-100 border border-amber-300 text-[9px] font-extrabold text-amber-900 uppercase shrink-0">
                                    Peringatan {safety.extension}
                                  </span>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  setPendingFiles((prev) =>
                                    prev.filter((_, i) => i !== idx)
                                  )
                                }
                                className="p-1 text-rose-700 hover:text-rose-900 shrink-0 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {!isAcceptedStatus && (
                      <div className="space-y-3 pt-1">
                        <input
                          type="text"
                          value={studentNote}
                          disabled={!canStudentEditOrSubmit}
                          onChange={(e) => setStudentNote(e.target.value)}
                          placeholder="Catatan pengumpulan (opsional)..."
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#C4D2E1] focus:border-[#557392] text-xs text-[#0A1B2E] placeholder-[#7A8CA6] focus:outline-none disabled:opacity-45 disabled:cursor-not-allowed"
                        />

                        {canStudentEditOrSubmit ? (
                          <label className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-[#E1E8F0] hover:bg-[#C4D2E1] border border-[#C4D2E1] text-[#112A46] text-xs font-bold cursor-pointer transition-colors">
                            <Plus className="w-4 h-4" />
                            <span>
                              {totalStudentFiles > 0
                                ? `Tambah file (${totalStudentFiles} file)`
                                : 'Tambah file'}
                            </span>
                            <input
                              type="file"
                              multiple
                              onChange={handleSelectFiles}
                              className="hidden"
                            />
                          </label>
                        ) : (
                          <button
                            type="button"
                            disabled
                            title={
                              isSubmittedStatus
                                ? 'Tekan Batalkan pengiriman terlebih dahulu untuk mengubah file'
                                : 'Penambahan file tidak tersedia'
                            }
                            className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] text-[#7A8CA6] text-xs font-bold opacity-60 cursor-not-allowed select-none"
                          >
                            <Plus className="w-4 h-4" />
                            <span>
                              {totalStudentFiles > 0
                                ? `Tambah file (${totalStudentFiles} file)`
                                : 'Tambah file'}
                            </span>
                          </button>
                        )}

                        {isSubmittedStatus ? (
                          <button
                            type="button"
                            disabled={unsubmittingWork}
                            onClick={handleUnsubmitWork}
                            className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-800 text-xs font-bold transition-colors active:scale-95 disabled:opacity-50 cursor-pointer"
                          >
                            {unsubmittingWork ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <XCircle className="w-4 h-4" />
                            )}
                            <span>Batalkan pengiriman</span>
                          </button>
                        ) : canStudentEditOrSubmit ? (
                          <button
                            type="button"
                            disabled={submittingWork}
                            onClick={handleSubmitWork}
                            className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] text-xs font-bold transition-colors active:scale-95 disabled:opacity-50 cursor-pointer"
                          >
                            {submittingWork ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <UploadCloud className="w-4 h-4" />
                            )}
                            <span>
                              {isReturnedStatus
                                ? 'Kirim Ulang Revisi'
                                : 'Serahkan Tugas'}
                            </span>
                          </button>
                        ) : (
                          <div className="flex items-start gap-2 p-3 rounded-2xl bg-rose-50 border border-rose-300 text-xs text-rose-800">
                            <Lock className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                            <span>
                              Tenggat waktu sudah lewat dan pengumpulan terlambat
                              ditutup oleh pengajar.
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                    </div>
                  )}

                  {/* Kartu Komentar Pribadi */}
                  <div className="rounded-2xl qr-card p-5 space-y-3.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold text-[#0A1B2E] flex items-center gap-2">
                        <UserIcon className="w-4 h-4 text-[#557392]" />
                        <span>Komentar pribadi</span>
                      </h3>
                      <span className="text-[10px] text-[#557392]">
                        Privat dengan guru
                      </span>
                    </div>

                    {myPrivateComments.length > 0 && (
                      <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                        {myPrivateComments.map((pc) => (
                          <div
                            key={pc.id}
                            className={`p-2.5 rounded-xl text-xs border ${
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
                                {new Date(pc.createdAt).toLocaleTimeString(
                                  'id-ID',
                                  { hour: '2-digit', minute: '2-digit' }
                                )}
                              </span>
                            </div>
                            <p className="whitespace-pre-line">{pc.message}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleSendPrivateComment(
                          user.username,
                          privateCommentInput,
                          () => setPrivateCommentInput('')
                        );
                      }}
                      className="flex items-center gap-2"
                    >
                      <input
                        type="text"
                        value={privateCommentInput}
                        onChange={(e) => setPrivateCommentInput(e.target.value)}
                        placeholder={`Tambahkan komentar untuk ${item.authorName}...`}
                        className="flex-1 px-3.5 py-2 rounded-full bg-white border border-[#C4D2E1] focus:border-[#557392] text-xs text-[#0A1B2E] placeholder-[#7A8CA6] focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={
                          sendingPrivateComment || !privateCommentInput.trim()
                        }
                        className="p-2 rounded-full bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] disabled:opacity-40 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  </div>
                </>
              )}

              {/* 2. SIDEBAR RINGKAS UNTUK GURU + TOMBOL KE HALAMAN PENGUMPULAN */}
              {isTeacher && isGradableTask && (
                <div className="rounded-2xl qr-card p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-heading text-sm font-bold text-[#0A1B2E] flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#557392]" />
                      <span>Telemetry Pengumpulan</span>
                    </h2>
                  </div>

                  {/* 3 Angka Utama */}
                  <div className="grid grid-cols-3 gap-2 text-center font-mono-num">
                    <div className="p-3 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1]">
                      <span className="block text-2xl font-bold text-[#112A46]">
                        {activeSubmissions.length}
                      </span>
                      <span className="text-[10px] text-[#34506D] font-semibold">
                        Diserahkan
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1]">
                      <span className="block text-2xl font-bold text-emerald-700">
                        {acceptedCount}
                      </span>
                      <span className="text-[10px] text-[#34506D] font-semibold">
                        Dinilai
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1]">
                      <span className="block text-2xl font-bold text-[#0A1B2E]">
                        {students.length}
                      </span>
                      <span className="text-[10px] text-[#34506D] font-semibold">
                        Total Siswa
                      </span>
                    </div>
                  </div>

                  {/* Rincian Status */}
                  <div className="space-y-2 text-xs bg-[#E1E8F0] p-3.5 rounded-2xl border border-[#C4D2E1]">
                    <div className="flex items-center justify-between">
                      <span className="text-[#34506D]">Menunggu Penilaian</span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-300 text-amber-800 font-bold text-[11px]">
                        {pendingReviewCount} Siswa
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#34506D]">Dikembalikan (Returned)</span>
                      <span className="px-2 py-0.5 rounded-full bg-rose-50 border border-rose-300 text-rose-800 font-bold text-[11px]">
                        {returnedCount} Siswa
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#34506D]">Belum Mengumpulkan</span>
                      <span className="px-2 py-0.5 rounded-full bg-white border border-[#C4D2E1] text-[#0A1B2E] font-bold text-[11px]">
                        {Math.max(0, students.length - activeSubmissions.length)}{' '}
                        Siswa
                      </span>
                    </div>
                  </div>

                  {/* Tombol Navigasi ke Halaman Daftar Pengumpulan */}
                  <button
                    type="button"
                    onClick={() =>
                      router.push(`/Class/${classId}/item/${contentId}/submissions`)
                    }
                    className="flex items-center justify-center gap-2 w-full py-3.5 px-4 rounded-xl bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] text-xs font-bold transition-colors active:scale-95 cursor-pointer"
                  >
                    <FolderCheck className="w-4 h-4" />
                    <span>Lihat Daftar Pengumpulan</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* 3. SIDEBAR UNTUK MATERI / PENGUMUMAN */}
              {!isGradableTask && (
                <div className="rounded-2xl qr-card p-6 space-y-4">
                  <h2 className="text-sm font-extrabold text-[#0A1B2E] uppercase tracking-wider flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#557392]" />
                    Informasi Konten
                  </h2>
                  <div className="space-y-2.5 text-xs text-[#34506D]">
                    <div className="flex justify-between py-1.5 border-b border-[#C4D2E1]">
                      <span className="text-[#557392]">Kategori</span>
                      <span className="font-bold text-[#0A1B2E]">{item.type}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-[#C4D2E1]">
                      <span className="text-[#557392]">Pengajar</span>
                      <span className="font-bold text-[#0A1B2E]">
                        {item.authorName}
                      </span>
                    </div>
                    <div className="flex justify-between py-1.5">
                      <span className="text-[#557392]">Total Lampiran</span>
                      <span className="font-bold text-[#112A46]">
                        {teacherAttachments.length} File
                      </span>
                    </div>
                  </div>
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

export default function ClassContentDetailPage() {
  return (
    <Suspense fallback={<DetailLoadingFallback />}>
      <ClassContentDetailContent />
    </Suspense>
  );
}