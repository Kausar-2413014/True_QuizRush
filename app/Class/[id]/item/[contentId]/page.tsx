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
} from 'lucide-react';
import Background from '@/app/Login/components/Background';
import DashboardNavbar from '@/app/Dashboard/components/DashboardNavbar';
import { UserData } from '@/app/Dashboard/components/UserProfileCard';
import CreateQuizModal from '@/app/Dashboard/components/CreateQuizModal';
import { ClassItem } from '@/app/api/classes/route';
import {
  ClassContentItem,
  ContentType,
  AttachmentFile,
  StudentSubmission,
  ClassComment,
  PrivateComment,
} from '@/app/api/classes/[id]/route';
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
    icon: <BookOpen className="w-6 h-6 text-cyan-300" />,
    orbStyle:
      'bg-cyan-500/20 border-2 border-cyan-400/50 shadow-[0_0_20px_rgba(34,211,238,0.3)]',
    badgeStyle: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/40',
    label: 'MATERI PEMBELAJARAN',
  },
  Tugas: {
    icon: <ClipboardList className="w-6 h-6 text-purple-300" />,
    orbStyle:
      'bg-purple-500/20 border-2 border-purple-400/50 shadow-[0_0_20px_rgba(168,85,247,0.3)]',
    badgeStyle: 'bg-purple-500/15 text-purple-300 border-purple-400/40',
    label: 'TUGAS KELAS',
  },
  Ulangan: {
    icon: <FileCheck2 className="w-6 h-6 text-amber-300" />,
    orbStyle:
      'bg-amber-500/20 border-2 border-amber-400/50 shadow-[0_0_20px_rgba(251,191,36,0.3)]',
    badgeStyle: 'bg-amber-500/15 text-amber-300 border-amber-400/40',
    label: 'ULANGAN / EVALUASI',
  },
  Pengumuman: {
    icon: <Megaphone className="w-6 h-6 text-blue-300" />,
    orbStyle:
      'bg-blue-500/20 border-2 border-blue-400/50 shadow-[0_0_20px_rgba(59,130,246,0.3)]',
    badgeStyle: 'bg-blue-500/15 text-blue-300 border-blue-400/40',
    label: 'PENGUMUMAN',
  },
};

function isImageAttachment(file: AttachmentFile): boolean {
  return (
    file.type?.startsWith('image/') ||
    /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(file.url || '')
  );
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

interface SafeApiResponse {
  item?: ClassContentItem;
  error?: string;
  message?: string;
}

interface LegacyClassContentItem extends ClassContentItem {
  fileUrl?: string;
  fileName?: string;
  fileType?: string;
  attachmentNote?: string;
}

async function parseSafeJson(res: Response): Promise<SafeApiResponse> {
  const rawText = await res.text();
  if (!rawText) return {};
  try {
    return JSON.parse(rawText) as SafeApiResponse;
  } catch {
    return { error: 'Respons server tidak valid.' };
  }
}

function DetailLoadingFallback({ label = 'konten' }: { label?: string }) {
  return (
    <div className="relative min-h-screen w-full bg-[#0b1026] text-white flex flex-col items-center justify-center">
      <Background />
      <div className="relative z-10 flex flex-col items-center gap-3">
        <Loader2 className="w-10 h-10 text-cyan-400 animate-spin" />
        <p className="text-sm text-cyan-200 font-medium tracking-wide">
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
        const [userRes, classRes] = await Promise.all([
          fetch('/api/auth/me', { cache: 'no-store' }),
          fetch(`/api/classes/${classId}`, { cache: 'no-store' }),
        ]);

        if (!userRes.ok) {
          router.push('/Login');
          return;
        }

        const userData: UserData = await userRes.json();
        if (!active) return;
        setUser(userData);

        if (!classRes.ok) {
          router.push('/Class');
          return;
        }

        const classData = await classRes.json();
        if (!active) return;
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

  useEffect(() => {
    if (item && item.type === 'Materi') {
      trackAchievement('material_read', item.id);
    }
  }, [item]);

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

  const handleSelectFiles = (e: ChangeEvent<HTMLInputElement>) => {
    if (!canStudentEditOrSubmit) return;
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setPendingFiles((prev) => [...prev, ...files]);
    }
    e.target.value = '';
  };

  const handleSubmitWork = async () => {
    if (!canStudentEditOrSubmit) return;
    if (pendingFiles.length === 0 && keptFiles.length === 0) {
      await showWarning('Tambahkan minimal 1 file sebelum mengumpulkan.', 'Lampiran Kosong');
      return;
    }

    setSubmittingWork(true);
    try {
      const formData = new FormData();
      formData.append('action', 'submit_assignment');
      formData.append('contentId', item.id);
      formData.append('studentUsername', user.username);
      formData.append('studentName', user.name);
      formData.append('note', studentNote);
      formData.append('keepFiles', JSON.stringify(keptFiles));

      pendingFiles.forEach((f) => formData.append('files', f));

      const res = await fetch(`/api/classes/${classId}`, {
        method: 'PATCH',
        body: formData,
      });

      const data = await parseSafeJson(res);
      if (res.ok && data.item) {
        setItem(data.item);
        setPendingFiles([]);
        const updatedSub = data.item.submissions?.find(
          (s: StudentSubmission) => s.studentUsername === user.username
        );
        setKeptFiles(updatedSub?.files || []);
        await showSuccess(data.message || 'Tugas berhasil diserahkan!', 'Tugas Terkirim!');
      } else {
        await showError(data.error || 'Gagal mengumpulkan tugas', 'Gagal Mengirim');
      }
    } catch (error) {
      console.error('Error submitting work:', error);
      await showError('Terjadi kesalahan saat menghubungi server.', 'Koneksi Bermasalah');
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
      const res = await fetch(`/api/classes/${classId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'unsubmit_assignment',
          contentId: item.id,
          studentUsername: user.username,
        }),
      });

      const data = await parseSafeJson(res);
      if (res.ok && data.item) {
        setItem(data.item);
        const updatedSub = data.item.submissions?.find(
          (s: StudentSubmission) => s.studentUsername === user.username
        );
        setKeptFiles(updatedSub?.files || []);
        setStudentNote(updatedSub?.note || '');
      } else {
        await showError(data.error || 'Gagal membatalkan pengiriman', 'Gagal Membatalkan');
      }
    } catch (error) {
      console.error('Error unsubmitting work:', error);
      await showError('Terjadi kesalahan saat menghubungi server.', 'Koneksi Bermasalah');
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
      const res = await fetch(`/api/classes/${classId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add_class_comment',
          contentId: item.id,
          authorUsername: user.username,
          authorName: user.name,
          authorRole: user.role,
          message: text,
        }),
      });

      const data = await parseSafeJson(res);
      if (res.ok && data.item) {
        setItem(data.item);
        setClassCommentInput('');
      } else {
        await showError(data.error || 'Gagal mengirim komentar', 'Gagal Mengirim');
      }
    } catch (error) {
      console.error('Error sending class comment:', error);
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
      const res = await fetch(`/api/classes/${classId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add_private_comment',
          contentId: item.id,
          studentUsername: targetStudentUsername,
          senderUsername: user.username,
          senderName: user.name,
          senderRole: user.role,
          message: text,
        }),
      });

      const data = await parseSafeJson(res);
      if (res.ok && data.item) {
        setItem(data.item);
        clearFn();
      } else {
        await showError(data.error || 'Gagal mengirim komentar pribadi', 'Gagal Mengirim');
      }
    } catch (error) {
      console.error('Error sending private comment:', error);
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
    <div className="relative min-h-screen w-full bg-[#0b1026] text-white overflow-x-hidden">
      <Background />

      <div className="relative z-10 flex flex-col min-h-screen">
        <DashboardNavbar
          role={user.role}
          onOpenCreateQuiz={() => setIsQuizModalOpen(true)}
        />

        {/* Sub-Header Navigasi Cyber HUD */}
        <div className="bg-[#101733]/90 backdrop-blur-md border-b border-cyan-500/25 px-4 py-3">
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
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-400/35 text-cyan-300 text-xs font-bold transition-all"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali ke Kelas</span>
              </button>

              <div className="hidden sm:flex items-center gap-2 text-xs text-gray-400 truncate">
                <span className="text-gray-300 font-semibold truncate max-w-44">
                  {classItem.name}
                </span>
                <span className="text-cyan-500">/</span>
                <span className="text-cyan-300 font-bold">{item.type}</span>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold border tracking-wider ${meta.badgeStyle}`}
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
              <div className="relative rounded-3xl bg-[#151c36]/90 backdrop-blur-md border border-cyan-500/30 p-6 md:p-8 shadow-[0_0_35px_rgba(0,195,255,0.12)] overflow-hidden">
                <div className="pointer-events-none absolute top-0 left-0 w-16 h-16 border-t-2 border-l-2 border-cyan-400/60 rounded-tl-3xl" />
                <div className="pointer-events-none absolute bottom-0 right-0 w-16 h-16 border-b-2 border-r-2 border-purple-400/50 rounded-br-3xl" />

                <div className="flex items-start gap-4">
                  <div
                    className={`w-13 h-13 shrink-0 rounded-2xl flex items-center justify-center ${meta.orbStyle}`}
                  >
                    {meta.icon}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-linear-to-r from-white via-cyan-100 to-cyan-300 bg-clip-text text-transparent">
                      {item.type === 'Pengumuman'
                        ? `Pengumuman dari ${item.authorName}`
                        : `${item.type.toUpperCase()} - ${item.title}`}
                    </h1>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-gray-400 mt-1.5">
                      <span className="font-bold text-gray-200 uppercase tracking-wide">
                        {item.authorName}
                      </span>
                      <span>•</span>
                      <span>{formattedDate}</span>
                    </div>

                    {isGradableTask && (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-cyan-300">100 poin</span>
                          {isQuizUlangan && (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-purple-500/20 text-purple-200 border border-purple-400/40">
                              Quiz Ulangan • #{item.linkedQuizCode}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#0b1026] border ${
                              isPastDeadline
                                ? 'border-red-500/45 text-red-300'
                                : 'border-emerald-500/45 text-emerald-300'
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

                <div className="my-5 h-px w-full bg-linear-to-r from-cyan-400/60 via-purple-500/40 to-transparent" />

                <div className="text-sm md:text-[15px] text-gray-200 leading-relaxed whitespace-pre-line">
                  {item.description}
                </div>

                {teacherAttachments.length > 0 && (
                  <div className="mt-6 pt-5 border-t border-white/10 space-y-3">
                    <p className="text-xs font-extrabold text-cyan-300 uppercase tracking-wider">
                      Lampiran Materi / Soal ({teacherAttachments.length} File)
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {teacherAttachments.map((file, idx) =>
                        isImageAttachment(file) ? (
                          <a
                            key={`${file.url}-${idx}`}
                            href={file.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group relative block overflow-hidden rounded-2xl border border-cyan-500/30 bg-[#0b1026] hover:border-cyan-400 transition-all"
                          >
                            <img
                              src={file.url}
                              alt={file.name}
                              className="max-h-60 w-full object-contain transition duration-200 group-hover:scale-[1.02]"
                            />
                            <span className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 rounded-xl bg-black/80 backdrop-blur-sm px-3 py-1 text-[11px] font-semibold text-cyan-300 border border-cyan-500/30">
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
                            className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#0b1026]/90 border border-cyan-500/30 hover:border-cyan-400 hover:bg-cyan-500/10 text-xs text-cyan-200 font-semibold transition-all"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center shrink-0">
                                <FileText className="w-4 h-4 text-cyan-300" />
                              </div>
                              <span className="truncate">{file.name}</span>
                            </div>
                            <ExternalLink className="w-4 h-4 shrink-0 text-cyan-400" />
                          </a>
                        )
                      )}
                    </div>
                  </div>
                )}

                {clickableLink && (
                  <div className="mt-4">
                    <a
                      href={clickableLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-[#0b1026] border border-purple-500/35 hover:border-purple-400 hover:bg-purple-500/10 text-xs text-purple-200 font-semibold transition-all break-all"
                    >
                      <Link2 className="w-4 h-4 shrink-0 text-purple-400" />
                      <span>{clickableLink}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-80" />
                    </a>
                  </div>
                )}
              </div>

              {/* Bagian Komentar Kelas */}
              <div className="rounded-3xl bg-[#151c36]/85 backdrop-blur-md border border-cyan-500/25 p-6 shadow-lg space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
                    <Users className="w-4 h-4 text-cyan-400" />
                    <span>Komentar kelas ({classComments.length})</span>
                  </h2>
                  <span className="text-[11px] text-gray-400">
                    Terlihat oleh semua di kelas
                  </span>
                </div>

                {classComments.length > 0 && (
                  <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                    {classComments.map((comment) => (
                      <div
                        key={comment.id}
                        className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#0b1026]/80 border border-white/10"
                      >
                        <div className="w-8 h-8 rounded-full bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-xs font-extrabold text-cyan-300 shrink-0">
                          {comment.authorName.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-white">
                              {comment.authorName}
                            </span>
                            {comment.authorRole === 'Teacher' && (
                              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-[10px] font-bold text-amber-300">
                                Pengajar
                              </span>
                            )}
                            <span className="text-[10px] text-gray-500">
                              {new Date(comment.createdAt).toLocaleString(
                                'id-ID'
                              )}
                            </span>
                          </div>
                          <p className="text-xs text-gray-200 mt-1 whitespace-pre-line leading-relaxed">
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
                  <div className="w-9 h-9 rounded-full bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-xs font-extrabold text-cyan-300 shrink-0">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <input
                    type="text"
                    value={classCommentInput}
                    onChange={(e) => setClassCommentInput(e.target.value)}
                    placeholder="Tambahkan komentar kelas..."
                    className="flex-1 px-4 py-2.5 rounded-full bg-[#0b1026] border border-cyan-500/30 focus:border-cyan-400 text-xs text-white placeholder-gray-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={sendingClassComment || !classCommentInput.trim()}
                    className="p-2.5 rounded-full bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/50 text-cyan-300 transition-all disabled:opacity-40"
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
                    <div className="relative rounded-3xl bg-[#151c36]/95 backdrop-blur-md border-2 border-purple-500/40 p-6 shadow-[0_0_30px_rgba(168,85,247,0.2)] space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="text-lg font-extrabold text-white tracking-tight flex items-center gap-2">
                          <Gamepad2 className="w-5 h-5 text-purple-300" />
                          <span>Quiz Ulangan</span>
                        </h2>

                        {hasCompletedQuiz ? (
                          <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[11px] font-extrabold">
                            Selesai
                          </span>
                        ) : isPastDeadline && !item.allowLateSubmission ? (
                          <span className="px-2.5 py-1 rounded-full bg-red-500/20 border border-red-400/50 text-red-300 text-[11px] font-extrabold">
                            Ditutup
                          </span>
                        ) : (
                          <span
                            className={`text-xs font-extrabold ${
                              isPastDeadline ? 'text-amber-300' : 'text-emerald-400'
                            }`}
                          >
                            {isPastDeadline ? 'Terlambat' : 'Siap Dikerjakan'}
                          </span>
                        )}
                      </div>

                      <div className="p-3.5 rounded-2xl bg-[#0b1026]/90 border border-purple-400/30 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-gray-400">Kode Quiz</span>
                          <span className="font-mono font-extrabold text-purple-200">
                            #{item.linkedQuizCode}
                          </span>
                        </div>
                        {item.linkedQuizTitle && (
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-gray-400">Judul Quiz</span>
                            <span className="font-bold text-white truncate max-w-44">
                              {item.linkedQuizTitle}
                            </span>
                          </div>
                        )}
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-gray-400">Kesempatan</span>
                          <span className="font-bold text-cyan-300">
                            1x Pengerjaan
                          </span>
                        </div>
                      </div>

                      {hasCompletedQuiz && mySubmission ? (
                        <div className="space-y-3">
                          {item.isGradePublished ? (
                            <div className="p-4 rounded-2xl bg-linear-to-r from-emerald-500/20 via-teal-500/15 to-cyan-500/20 border border-emerald-400/45 space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-300">
                                  <CheckCircle2 className="w-4 h-4" />
                                  Nilai Ulangan
                                </span>
                                <span className="inline-flex items-center gap-1 text-base font-black text-amber-300">
                                  <Award className="w-4 h-4" />
                                  {mySubmission.grade} / 100
                                </span>
                              </div>
                              {mySubmission.quizResult && (
                                <p className="text-[11px] text-emerald-100/90">
                                  Jawaban benar:{' '}
                                  {mySubmission.quizResult.correctCount} /{' '}
                                  {mySubmission.quizResult.totalQuestions} soal
                                </p>
                              )}
                              {mySubmission.feedback && (
                                <p className="text-xs text-emerald-100/90 pt-1 border-t border-emerald-400/20">
                                  {mySubmission.feedback}
                                </p>
                              )}
                            </div>
                          ) : (
                            <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-amber-500/15 border border-amber-400/40 text-xs text-amber-200">
                              <EyeOff className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                              <span>
                                Quiz sudah dikerjakan. Menunggu pengajar
                                memublikasikan nilai.
                              </span>
                            </div>
                          )}

                          <button
                            type="button"
                            disabled
                            className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-full bg-white/5 border border-white/15 text-gray-400 text-xs font-extrabold cursor-not-allowed"
                          >
                            <Lock className="w-4 h-4 text-amber-400" />
                            <span>Sudah Dikerjakan</span>
                          </button>
                        </div>
                      ) : isPastDeadline && !item.allowLateSubmission ? (
                        <div className="flex items-start gap-2 p-3.5 rounded-2xl bg-red-500/10 border border-red-500/35 text-xs text-red-200">
                          <Lock className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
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
                          className="flex items-center justify-center gap-2 w-full py-3.5 px-4 rounded-full bg-linear-to-r from-purple-500 via-indigo-600 to-cyan-500 hover:from-purple-400 hover:to-cyan-400 text-white text-xs font-extrabold shadow-[0_0_22px_rgba(168,85,247,0.45)] transition-all active:scale-95 cursor-pointer"
                        >
                          <Play className="w-4 h-4" />
                          <span>Masuk & Kerjakan Quiz</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="relative rounded-3xl bg-[#151c36]/95 backdrop-blur-md border-2 border-cyan-500/35 p-6 shadow-[0_0_30px_rgba(0,195,255,0.18)] space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-lg font-extrabold text-white tracking-tight">
                        Tugas Anda
                      </h2>

                      {isAcceptedStatus ? (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[11px] font-extrabold">
                          Accepted
                        </span>
                      ) : isReturnedStatus ? (
                        <span className="px-2.5 py-1 rounded-full bg-rose-500/20 border border-rose-400/50 text-rose-300 text-[11px] font-extrabold">
                          Returned
                        </span>
                      ) : isSubmittedStatus ? (
                        <span className="px-2.5 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 text-[11px] font-extrabold">
                          Diserahkan
                        </span>
                      ) : (
                        <span
                          className={`text-xs font-extrabold ${
                            isPastDeadline ? 'text-red-400' : 'text-emerald-400'
                          }`}
                        >
                          {isPastDeadline ? 'Terlambat' : 'Ditugaskan'}
                        </span>
                      )}
                    </div>

                    {isAcceptedStatus && mySubmission && (
                      <div className="p-4 rounded-2xl bg-linear-to-r from-emerald-500/20 via-teal-500/15 to-cyan-500/20 border border-emerald-400/45 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-300">
                            <CheckCircle2 className="w-4 h-4" />
                            Accepted (Diterima)
                          </span>
                          <span className="inline-flex items-center gap-1 text-base font-black text-amber-300">
                            <Award className="w-4 h-4" />
                            {mySubmission.grade} / 100
                          </span>
                        </div>
                        {mySubmission.feedback && (
                          <p className="text-xs text-emerald-100/90 pt-1 border-t border-emerald-400/20">
                            {mySubmission.feedback}
                          </p>
                        )}
                      </div>
                    )}

                    {isReturnedStatus && mySubmission && (
                      <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-400/45 text-xs text-rose-200 space-y-1">
                        <span className="font-extrabold flex items-center gap-1.5 text-rose-300">
                          <RotateCcw className="w-3.5 h-3.5" />
                          Dikembalikan oleh Guru:
                        </span>
                        <p>{mySubmission.feedback}</p>
                      </div>
                    )}

                    {keptFiles.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                          Lampiran Anda ({keptFiles.length} File)
                        </p>
                        {keptFiles.map((file, idx) => (
                          <div
                            key={`${file.url}-${idx}`}
                            className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#0b1026] border border-cyan-500/30 text-xs"
                          >
                            <a
                              href={file.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 text-cyan-300 hover:underline truncate"
                            >
                              <FileText className="w-4 h-4 shrink-0 text-cyan-400" />
                              <span className="truncate">{file.name}</span>
                            </a>

                            {canStudentEditOrSubmit && (
                              <button
                                type="button"
                                onClick={() =>
                                  setKeptFiles((prev) =>
                                    prev.filter((_, i) => i !== idx)
                                  )
                                }
                                className="p-1 text-red-400 hover:text-red-300 shrink-0"
                                title="Hapus file"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {canStudentEditOrSubmit && pendingFiles.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-[11px] font-bold text-purple-300">
                          File Baru Siap Kirim ({pendingFiles.length}):
                        </p>
                        {pendingFiles.map((file, idx) => (
                          <div
                            key={`${file.name}-${idx}`}
                            className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-purple-500/15 border border-purple-400/40 text-xs"
                          >
                            <span className="truncate text-white">
                              {file.name}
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

                    {!isAcceptedStatus && (
                      <div className="space-y-3 pt-1">
                        <input
                          type="text"
                          value={studentNote}
                          disabled={!canStudentEditOrSubmit}
                          onChange={(e) => setStudentNote(e.target.value)}
                          placeholder="Catatan pengumpulan (opsional)..."
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b1026] border border-white/15 focus:border-cyan-400 text-xs text-white placeholder-gray-500 focus:outline-none disabled:opacity-45 disabled:cursor-not-allowed"
                        />

                        {canStudentEditOrSubmit ? (
                          <label className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-full bg-[#0b1026] hover:bg-cyan-500/15 border border-cyan-400/50 text-cyan-300 text-xs font-extrabold cursor-pointer transition-all shadow-[0_0_15px_rgba(34,211,238,0.12)]">
                            <Plus className="w-4 h-4" />
                            <span>Tambah file (Tanpa batas)</span>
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
                            className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-full bg-[#0b1026]/60 border border-white/15 text-gray-500 text-xs font-extrabold opacity-55 cursor-not-allowed select-none"
                          >
                            <Plus className="w-4 h-4" />
                            <span>Tambah file (Tanpa batas)</span>
                          </button>
                        )}

                        {isSubmittedStatus ? (
                          <button
                            type="button"
                            disabled={unsubmittingWork}
                            onClick={handleUnsubmitWork}
                            className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-full bg-[#0b1026] hover:bg-rose-500/15 border border-rose-400/55 text-rose-300 text-xs font-extrabold shadow-[0_0_18px_rgba(244,63,94,0.18)] transition-all active:scale-95 disabled:opacity-50"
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
                            className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-full bg-linear-to-r from-cyan-500 via-blue-600 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white text-xs font-extrabold shadow-[0_0_20px_rgba(0,195,255,0.4)] transition-all active:scale-95 disabled:opacity-50"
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
                          <div className="flex items-start gap-2 p-3 rounded-2xl bg-red-500/10 border border-red-500/35 text-xs text-red-200">
                            <Lock className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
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
                  <div className="rounded-3xl bg-[#151c36]/90 backdrop-blur-md border border-cyan-500/25 p-5 shadow-lg space-y-3.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-extrabold text-white flex items-center gap-2">
                        <UserIcon className="w-4 h-4 text-purple-400" />
                        <span>Komentar pribadi</span>
                      </h3>
                      <span className="text-[10px] text-gray-400">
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
                                ? 'bg-purple-500/15 border-purple-400/35 text-purple-100'
                                : 'bg-[#0b1026] border-cyan-500/25 text-gray-200'
                            }`}
                          >
                            <div className="flex items-center justify-between text-[10px] text-gray-400 mb-0.5">
                              <span className="font-bold text-white">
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
                        className="flex-1 px-3.5 py-2 rounded-full bg-[#0b1026] border border-purple-500/30 focus:border-purple-400 text-xs text-white placeholder-gray-500 focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={
                          sendingPrivateComment || !privateCommentInput.trim()
                        }
                        className="p-2 rounded-full bg-purple-500/20 hover:bg-purple-500/35 border border-purple-400/50 text-purple-300 disabled:opacity-40"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  </div>
                </>
              )}

              {/* 2. SIDEBAR RINGKAS UNTUK GURU + TOMBOL KE HALAMAN PENGUMPULAN */}
              {isTeacher && isGradableTask && (
                <div className="rounded-3xl bg-[#151c36]/95 backdrop-blur-md border-2 border-cyan-500/35 p-6 shadow-[0_0_25px_rgba(0,195,255,0.16)] space-y-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-cyan-400" />
                      <span>Telemetry Pengumpulan</span>
                    </h2>
                  </div>

                  {/* 3 Angka Utama */}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-3 rounded-2xl bg-[#0b1026] border border-cyan-500/25">
                      <span className="block text-2xl font-black text-cyan-300">
                        {activeSubmissions.length}
                      </span>
                      <span className="text-[10px] text-gray-400 font-bold">
                        Diserahkan
                      </span>
                    </div>
                    <div className="p-3 rounded-2xl bg-[#0b1026] border border-emerald-500/25">
                      <span className="block text-2xl font-black text-emerald-300">
                        {acceptedCount}
                      </span>
                      <span className="text-[10px] text-gray-400 font-bold">
                        Dinilai
                      </span>
                    </div>
                    <div className="p-3 rounded-2xl bg-[#0b1026] border border-purple-500/25">
                      <span className="block text-2xl font-black text-purple-300">
                        {students.length}
                      </span>
                      <span className="text-[10px] text-gray-400 font-bold">
                        Total Siswa
                      </span>
                    </div>
                  </div>

                  {/* Rincian Status */}
                  <div className="space-y-2 text-xs bg-[#0b1026]/85 p-3.5 rounded-2xl border border-white/10">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Menunggu Penilaian</span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold text-[11px]">
                        {pendingReviewCount} Siswa
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Dikembalikan (Returned)</span>
                      <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-bold text-[11px]">
                        {returnedCount} Siswa
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Belum Mengumpulkan</span>
                      <span className="px-2 py-0.5 rounded-full bg-white/10 text-gray-300 font-bold text-[11px]">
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
                    className="flex items-center justify-center gap-2 w-full py-3.5 px-4 rounded-2xl bg-linear-to-r from-cyan-500 via-blue-600 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white text-xs font-extrabold shadow-[0_0_22px_rgba(0,195,255,0.38)] transition-all active:scale-95 cursor-pointer"
                  >
                    <FolderCheck className="w-4 h-4" />
                    <span>Lihat Daftar Pengumpulan</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* 3. SIDEBAR UNTUK MATERI / PENGUMUMAN */}
              {!isGradableTask && (
                <div className="rounded-3xl bg-[#151c36]/90 backdrop-blur-md border border-cyan-500/30 p-6 shadow-lg space-y-4">
                  <h2 className="text-sm font-extrabold text-cyan-300 uppercase tracking-wider flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Informasi Konten
                  </h2>
                  <div className="space-y-2.5 text-xs text-gray-300">
                    <div className="flex justify-between py-1.5 border-b border-white/10">
                      <span className="text-gray-400">Kategori</span>
                      <span className="font-bold text-white">{item.type}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-white/10">
                      <span className="text-gray-400">Pengajar</span>
                      <span className="font-bold text-white">
                        {item.authorName}
                      </span>
                    </div>
                    <div className="flex justify-between py-1.5">
                      <span className="text-gray-400">Total Lampiran</span>
                      <span className="font-bold text-cyan-300">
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