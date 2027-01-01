'use client';

import React, { useEffect, useState, useCallback, Suspense } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Copy,
  Check,
  Info,
  PenLine,
  BookOpen,
  ClipboardList,
  FileCheck2,
  Plus,
  Users,
  ShieldCheck,
  Loader2,
  CalendarClock,
  Lock,
  X,
  Save,
  Link2,
  FileText,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import Background from '@/app/Login/components/Background';
import DashboardNavbar from '@/app/Dashboard/components/DashboardNavbar';
import { UserData } from '@/app/Dashboard/components/UserProfileCard';
import CreateQuizModal from '@/app/Dashboard/components/CreateQuizModal';
import { ClassItem } from '@/app/types/api';
import { apiClient, isModerationError } from '@/app/lib/api-client';
import { inspectAttachmentSafety } from '@/app/lib/file-safety';
import { formatSchoolLevel } from '@/app/lib/school-level';
import {
  AttachmentFile,
  ClassContentItem,
  ContentType,
} from '@/app/types/api';
import ClassContentCard from '@/app/Class/components/ClassContentCard';
import CreateClassContentModal from '@/app/Class/components/CreateClassContentModal';
import QuizRushPopup from '@/app/components/QuizRushPopup';
import UserAvatar from '@/app/components/UserAvatar';
import { usePopup } from '@/app/components/PopupProvider';

interface EnrolledStudent {
  username: string;
  name: string;
  schoolLevel: string;
  avatarUrl?: string | null;
}

interface UlanganQuizOption {
  gameCode: string;
  title: string;
  subject: string;
  mode: string;
}

const BANNER_STYLES: Record<ClassItem['bannerTheme'], string> = {
  cyan: 'from-cyan-600 via-blue-700 to-[#162447]',
  purple: 'from-purple-600 via-indigo-700 to-[#1f1647]',
  emerald: 'from-emerald-600 via-teal-700 to-[#113336]',
  amber: 'from-amber-500 via-orange-600 to-[#3b1c14]',
};

function ClassLoadingFallback() {
  return (
    <div className="relative min-h-screen w-full bg-[#112A46] text-[#F2F6FB] flex flex-col items-center justify-center">
      <Background />
      <div className="relative z-10 flex flex-col items-center gap-3">
        <Loader2 className="w-10 h-10 text-[#C4D2E1] animate-spin" />
        <p className="text-sm text-[#E1E8F0] font-medium">Membuka ruang kelas...</p>
      </div>
    </div>
  );
}

function ClassDetailContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const classId = params?.id as string;
  const { showError, showWarning } = usePopup();

  const [user, setUser] = useState<UserData | null>(null);
  const [classItem, setClassItem] = useState<ClassItem | null>(null);
  const [students, setStudents] = useState<EnrolledStudent[]>([]);
  const [contents, setContents] = useState<ClassContentItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const initialTab =
    (searchParams.get('tab') as 'forum' | 'tugas' | 'orang') || 'forum';
  const [activeTab, setActiveTab] = useState<'forum' | 'tugas' | 'orang'>(
    initialTab
  );
  const [showClassInfo, setShowClassInfo] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  const [isQuizModalOpen, setIsQuizModalOpen] = useState<boolean>(false);
  const [contentModalOpen, setContentModalOpen] = useState<boolean>(false);
  const [contentModalType, setContentModalType] =
    useState<ContentType>('Pengumuman');

  // State Modal Edit Konten (Materi, Tugas, Ulangan)
  const [editingItem, setEditingItem] = useState<ClassContentItem | null>(null);
  const [editTitle, setEditTitle] = useState<string>('');
  const [editDescription, setEditDescription] = useState<string>('');
  const [editDueDate, setEditDueDate] = useState<string>('');
  const [editDueTime, setEditDueTime] = useState<string>('');
  const [editAllowLate, setEditAllowLate] = useState<boolean>(false);
  const [editLinkUrl, setEditLinkUrl] = useState<string>('');
  const [editAttachments, setEditAttachments] = useState<AttachmentFile[]>([]);
  const [editQuizCode, setEditQuizCode] = useState<string>('');
  const [availableQuizzes, setAvailableQuizzes] = useState<UlanganQuizOption[]>(
    []
  );
  const [isSavingEdit, setIsSavingEdit] = useState<boolean>(false);

  // State Modal Hapus Konten
  const [deletingItem, setDeletingItem] = useState<ClassContentItem | null>(
    null
  );
  const [isDeletingContent, setIsDeletingContent] = useState<boolean>(false);

  const fetchClassDetail = useCallback(async () => {
    try {
      const data = await apiClient.getClassById(classId);
      setClassItem(data.classItem);
      setStudents(data.enrolledStudents || []);
      setContents(data.contents || []);
    } catch (error) {
      console.error('Gagal memuat detail kelas:', error);
      router.push('/Class');
    }
  }, [classId, router]);

  useEffect(() => {
    const init = async () => {
      try {
        const userData: UserData | null = await apiClient.getCurrentUser();
        if (!userData) {
          router.push('/Login');
          return;
        }
        setUser(userData);
        await fetchClassDetail();
      } catch (error) {
        console.error('Error init class detail:', error);
        router.push('/Login');
      } finally {
        setLoading(false);
      }
    };

    if (classId) init();
  }, [classId, router, fetchClassDetail]);

  const openCreateContent = (type: ContentType) => {
    setContentModalType(type);
    setContentModalOpen(true);
  };

  const handleCopyCode = () => {
    if (!classItem) return;
    navigator.clipboard.writeText(classItem.code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleItemUpdated = (updatedItem: ClassContentItem) => {
    setContents((prev) =>
      prev.map((c) => (c.id === updatedItem.id ? updatedItem : c))
    );
  };

  const handleItemDeleted = (deletedId: string) => {
    setContents((prev) => prev.filter((c) => c.id !== deletedId));
  };

  const openEditModal = async (item: ClassContentItem) => {
    setEditingItem(item);
    setEditTitle(item.title || '');
    setEditDescription(item.description || '');
    setEditDueDate(item.dueDate || '');
    setEditDueTime(item.dueTime || '');
    setEditAllowLate(Boolean(item.allowLateSubmission));
    setEditLinkUrl(item.linkUrl || '');
    setEditAttachments(Array.isArray(item.attachments) ? [...item.attachments] : []);
    setEditQuizCode(item.linkedQuizCode || '');

    if (item.type === 'Ulangan') {
      try {
        const data = await apiClient.getQuizzes();
        const list: UlanganQuizOption[] = Array.isArray(data?.quizzes)
          ? data.quizzes
          : Array.isArray(data)
            ? data
            : [];
        setAvailableQuizzes(
          list.filter((q) => String(q?.mode || '') === 'Ulangan')
        );
      } catch (err) {
        console.error('Gagal memuat daftar quiz ulangan:', err);
      }
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !classItem) return;
    if (editingItem.type !== 'Pengumuman' && !editTitle.trim()) return;

    setIsSavingEdit(true);
    try {
      const data = await apiClient.updateClassContent(classItem.id, editingItem.id, {
        title: editTitle.trim(),
        description: editDescription.trim(),
        dueDate: editDueDate,
        dueTime: editDueTime,
        allowLateSubmission: editAllowLate,
        linkUrl: editLinkUrl.trim(),
        attachments: editAttachments,
        linkedQuizCode: editQuizCode,
      });

      handleItemUpdated(data.item);
      setEditingItem(null);
    } catch (err: unknown) {
      if (isModerationError(err)) {
        const mod = err.moderation;
        if (mod.banned) {
          await showError(
            err.message,
            `Akun Diban Otomatis (${mod.banDurationLabel || 'Diblokir'})`,
            'Ke Halaman Login'
          );
          setEditingItem(null);
          router.push('/Login');
          return;
        }
        await showWarning(
          err.message,
          `Peringatan Konten Vulgar (${mod.warningsInStage}/${mod.stageLimit})`
        );
        return;
      }
      console.error('Gagal memperbarui konten:', err);
      const message =
        err instanceof Error ? err.message : 'Gagal menyimpan perubahan konten.';
      await showError(message, 'Gagal Menyimpan');
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem || !classItem) return;

    setIsDeletingContent(true);
    try {
      await apiClient.deleteClassContent(classItem.id, deletingItem.id);

      handleItemDeleted(deletingItem.id);
      setDeletingItem(null);
    } catch (err: unknown) {
      console.error('Gagal menghapus konten:', err);
      const message =
        err instanceof Error ? err.message : 'Gagal menghapus konten.';
      await showError(message, 'Gagal Menghapus');
    } finally {
      setIsDeletingContent(false);
    }
  };

  if (loading || !user || !classItem) {
    return <ClassLoadingFallback />;
  }

  const isTeacher =
    user.role === 'Teacher' && classItem.teacherUsername === user.username;

  const upcomingTasks = contents.filter(
    (c) => c.type === 'Tugas' || c.type === 'Ulangan'
  );
  const classworkItems = contents.filter((c) => c.type !== 'Pengumuman');

  return (
    <div className="relative min-h-screen w-full bg-[#112A46] text-[#F2F6FB] overflow-x-hidden select-none">
      <Background />

      <div className="relative z-10 flex flex-col min-h-screen">
        <DashboardNavbar
          role={user.role}
          onOpenCreateQuiz={() => setIsQuizModalOpen(true)}
        />

        {/* Sub-Navbar Tab Ala Google Classroom */}
        <div className="bg-[#0A1B2E]/95 backdrop-blur-md border-b border-[#34506D] px-4">
          <div className="max-w-5xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-1 sm:gap-6">
              <button
                type="button"
                onClick={() => router.push('/Class')}
                title="Kembali ke Daftar Kelas"
                className="p-2 mr-1 rounded-full text-[#C4D2E1] hover:text-[#F2F6FB] hover:bg-[#1B3B5A] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('forum')}
                className={`py-3.5 px-3 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'forum'
                    ? 'border-[#F2F6FB] text-[#F2F6FB]'
                    : 'border-transparent text-[#A1B2C4] hover:text-[#F2F6FB]'
                }`}
              >
                Forum
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('tugas')}
                className={`py-3.5 px-3 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'tugas'
                    ? 'border-[#F2F6FB] text-[#F2F6FB]'
                    : 'border-transparent text-[#A1B2C4] hover:text-[#F2F6FB]'
                }`}
              >
                Tugas kelas
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('orang')}
                className={`py-3.5 px-3 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'orang'
                    ? 'border-[#F2F6FB] text-[#F2F6FB]'
                    : 'border-transparent text-[#A1B2C4] hover:text-[#F2F6FB]'
                }`}
              >
                Orang
              </button>
            </div>

            <span className="hidden md:inline-block text-xs font-semibold text-[#C4D2E1] truncate max-w-[220px]">
              {classItem.name}
            </span>
          </div>
        </div>

        {/* Konten Utama Ruang Kelas */}
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-6">
          {activeTab === 'forum' && (
            <div className="space-y-6">
              <div
                className={`relative rounded-2xl bg-linear-to-r ${BANNER_STYLES[classItem.bannerTheme]} border border-[#557392]/60 p-6 md:p-8 min-h-[180px] flex flex-col justify-between overflow-hidden shadow-lg shadow-[#0A1B2E]/30`}
              >
                <BookOpen className="absolute right-6 bottom-2 w-36 h-36 text-white/10 rotate-12 pointer-events-none" />

                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-[#0A1B2E]/60 text-[#F2F6FB] text-xs font-bold uppercase tracking-wider">
                    Jenjang {formatSchoolLevel(classItem.schoolLevel)}
                  </span>

                  <button
                    type="button"
                    onClick={() => setShowClassInfo((prev) => !prev)}
                    title="Detail Kelas"
                    className="p-2 rounded-full bg-[#0A1B2E]/40 hover:bg-[#0A1B2E]/65 text-[#F2F6FB] transition-colors cursor-pointer"
                  >
                    <Info className="w-5 h-5" />
                  </button>
                </div>

                <div className="mt-6 relative z-10">
                  <h1 className="font-heading text-2xl md:text-4xl font-bold text-[#F2F6FB] tracking-tight">
                    {classItem.name}
                  </h1>
                  <p className="text-sm md:text-base text-[#E1E8F0] font-medium mt-1">
                    {classItem.subject}
                  </p>
                </div>

                {showClassInfo && (
                  <div className="mt-4 pt-3 border-t border-white/20 text-xs text-[#F2F6FB] flex flex-wrap gap-4">
                    <span>
                      Pengajar: <strong>{classItem.teacherName}</strong>
                    </span>
                    <span>
                      Kode Kelas:{' '}
                      <strong className="font-mono">{classItem.code}</strong>
                    </span>
                    <span>
                      Jumlah Siswa: <strong className="font-mono-num">{students.length}</strong>
                    </span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="md:col-span-1 space-y-4">
                  <div className="qr-card rounded-2xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-[#34506D]">
                        Kode kelas
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyCode}
                        className="p-1.5 rounded-lg bg-[#E1E8F0] hover:bg-[#C4D2E1] text-[#112A46] transition-colors cursor-pointer"
                        title="Salin Kode"
                      >
                        {copiedCode ? (
                          <Check className="w-4 h-4 text-emerald-700" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    <p className="font-mono text-xl font-bold tracking-widest text-[#112A46]">
                      {classItem.code}
                    </p>
                  </div>

                  <div className="qr-card rounded-2xl p-4">
                    <h3 className="text-xs font-bold text-[#0A1B2E] mb-3 flex items-center gap-1.5">
                      <CalendarClock className="w-4 h-4 text-[#557392]" />
                      Mendatang
                    </h3>

                    {upcomingTasks.length > 0 ? (
                      <div className="space-y-2.5">
                        {upcomingTasks.slice(0, 3).map((task) => (
                          <div
                            key={task.id}
                            onClick={() =>
                              router.push(`/Class/${classId}/item/${task.id}`)
                            }
                            className="p-2.5 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] hover:border-[#557392] cursor-pointer transition-colors"
                          >
                            <span className="block text-[10px] font-bold text-[#34506D]">
                              {task.type}{' '}
                              {task.dueDate
                                ? `• ${task.dueDate}${
                                    task.dueTime ? ` (${task.dueTime})` : ''
                                  }`
                                : ''}
                            </span>
                            <p className="text-xs font-semibold text-[#0A1B2E] truncate mt-0.5">
                              {task.title}
                            </p>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => setActiveTab('tugas')}
                          className="w-full text-right text-[11px] font-bold text-[#112A46] hover:underline pt-1 cursor-pointer"
                        >
                          Lihat semua
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-[#34506D] leading-relaxed">
                        Hore, tidak ada tugas atau ulangan yang perlu segera
                        diselesaikan!
                      </p>
                    )}
                  </div>
                </div>

                <div className="md:col-span-3 space-y-4">
                  <div className="qr-card rounded-2xl p-4">
                    <button
                      type="button"
                      onClick={() => openCreateContent('Pengumuman')}
                      className="w-full flex items-center gap-3 text-left group cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-full bg-[#112A46] text-[#F2F6FB] flex items-center justify-center font-bold shrink-0">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 px-4 py-2.5 rounded-full bg-[#E1E8F0] border border-[#C4D2E1] group-hover:border-[#557392] text-xs sm:text-sm text-[#34506D] group-hover:text-[#0A1B2E] transition-colors flex items-center justify-between">
                        <span>Pengumuman baru untuk kelas...</span>
                        <PenLine className="w-4 h-4 text-[#557392]" />
                      </div>
                    </button>

                    {isTeacher && (
                      <div className="mt-3 pt-3 border-t border-[#C4D2E1] flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-semibold text-[#34506D] mr-1">
                          Buat Konten Guru:
                        </span>
                        <button
                          type="button"
                          onClick={() => openCreateContent('Materi')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E1E8F0] hover:bg-[#C4D2E1] border border-[#C4D2E1] text-[#112A46] text-xs font-bold transition-colors cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5" /> + Materi
                        </button>
                        <button
                          type="button"
                          onClick={() => openCreateContent('Tugas')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] text-xs font-bold transition-colors cursor-pointer"
                        >
                          <ClipboardList className="w-3.5 h-3.5" /> + Tugas
                        </button>
                        <button
                          type="button"
                          onClick={() => openCreateContent('Ulangan')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#112A46] hover:bg-[#1B3B5A] text-[#F2F6FB] text-xs font-bold transition-colors cursor-pointer"
                        >
                          <FileCheck2 className="w-3.5 h-3.5" /> + Ulangan
                        </button>
                      </div>
                    )}
                  </div>

                  {contents.length > 0 ? (
                    <div className="space-y-4">
                      {contents.map((item) => (
                        <ClassContentCard
                          key={item.id}
                          item={item}
                          classId={classItem.id}
                          currentUser={user}
                          isTeacher={isTeacher}
                          onUpdated={handleItemUpdated}
                          onEdit={openEditModal}
                          onDelete={setDeletingItem}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="qr-card border-dashed rounded-2xl p-10 text-center">
                      <p className="text-sm font-semibold text-[#0A1B2E]">
                        Belum ada aktivitas di forum kelas ini.
                      </p>
                      <p className="text-xs text-[#34506D] mt-1">
                        {isTeacher
                          ? 'Mulai bagikan pengumuman, materi pelajaran, tugas, atau ulangan kepada siswa.'
                          : 'Pengumuman, materi, tugas, dan ulangan dari guru akan muncul di sini.'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'tugas' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#34506D]">
                <div>
                  <h2 className="text-xl font-bold text-[#F2F6FB]">
                    Materi, Tugas & Ulangan
                  </h2>
                  <p className="text-xs text-[#C4D2E1] mt-0.5">
                    {isTeacher
                      ? 'Kelola bahan ajar, penugasan, dan evaluasi ulangan untuk kelas ini.'
                      : 'Daftar materi belajar, tugas, dan ulangan yang diberikan oleh pengajar.'}
                  </p>
                </div>

                {isTeacher ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openCreateContent('Materi')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F2F6FB] hover:bg-[#E1E8F0] text-[#0A1B2E] text-xs font-bold transition-all cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Materi
                    </button>
                    <button
                      type="button"
                      onClick={() => openCreateContent('Tugas')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] text-xs font-bold transition-all cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Tugas
                    </button>
                    <button
                      type="button"
                      onClick={() => openCreateContent('Ulangan')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1B3B5A] hover:bg-[#34506D] border border-[#557392] text-[#F2F6FB] text-xs font-bold transition-all cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Ulangan
                    </button>
                  </div>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1B3B5A] border border-[#34506D] text-[11px] text-[#E1E8F0]">
                    <Lock className="w-3.5 h-3.5 text-[#C4D2E1]" />
                    Hanya Guru yang dapat membuat konten
                  </span>
                )}
              </div>

              {classworkItems.length > 0 ? (
                <div className="space-y-4">
                  {classworkItems.map((item) => (
                    <ClassContentCard
                      key={item.id}
                      item={item}
                      classId={classItem.id}
                      currentUser={user}
                      isTeacher={isTeacher}
                      defaultExpanded
                      onUpdated={handleItemUpdated}
                      onEdit={openEditModal}
                      onDelete={setDeletingItem}
                    />
                  ))}
                </div>
              ) : (
                <div className="qr-card rounded-2xl p-12 text-center">
                  <ClipboardList className="w-12 h-12 text-[#557392] mx-auto mb-3 opacity-80" />
                  <h3 className="text-lg font-bold text-[#0A1B2E]">
                    Belum Ada Materi, Tugas, atau Ulangan
                  </h3>
                  <p className="text-xs text-[#34506D] max-w-md mx-auto mt-1">
                    {isTeacher
                      ? 'Klik tombol + Materi, + Tugas, atau + Ulangan di atas untuk mulai mengisi konten kelas.'
                      : 'Pengajar belum menambahkan materi, tugas, atau ulangan pada kelas ini.'}
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'orang' && (
            <div className="max-w-3xl mx-auto space-y-8">
              <div>
                <h2 className="text-lg font-bold text-[#F2F6FB] pb-3 border-b border-[#34506D] flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#C4D2E1]" /> Pengajar
                </h2>
                <div className="mt-4 flex items-center gap-3.5 p-3.5 rounded-2xl qr-card">
                  <UserAvatar
                    avatarUrl={classItem.teacherAvatarUrl}
                    name={classItem.teacherName}
                    size="sm"
                  />
                  <div>
                    <p className="text-sm font-bold text-[#0A1B2E]">
                      {classItem.teacherName}
                    </p>
                    <p className="text-xs text-[#557392] font-mono">
                      @{classItem.teacherUsername}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between pb-3 border-b border-[#34506D]">
                  <h2 className="text-lg font-bold text-[#F2F6FB] flex items-center gap-2">
                    <Users className="w-5 h-5 text-[#C4D2E1]" /> Siswa
                  </h2>
                  <span className="text-xs font-bold text-[#C4D2E1]">
                    {students.length} siswa
                  </span>
                </div>

                {students.length > 0 ? (
                  <div className="mt-4 space-y-2.5">
                    {students.map((student) => (
                      <div
                        key={student.username}
                        className="flex items-center justify-between p-3.5 rounded-2xl qr-card"
                      >
                        <div className="flex items-center gap-3.5">
                          <UserAvatar
                            avatarUrl={student.avatarUrl}
                            name={student.name}
                            size="sm"
                          />
                          <div>
                            <p className="text-sm font-bold text-[#0A1B2E]">
                              {student.name}
                            </p>
                            <p className="text-xs text-[#557392] font-mono">
                              @{student.username}
                            </p>
                          </div>
                        </div>

                        <span className="px-2.5 py-1 rounded-full bg-[#E1E8F0] border border-[#C4D2E1] text-[11px] font-bold text-[#112A46]">
                          {formatSchoolLevel(student.schoolLevel)}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 text-xs text-[#C4D2E1]">
                    Belum ada siswa yang bergabung ke kelas ini.
                  </p>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* MODAL EDIT MATERI / TUGAS / ULANGAN */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-[#0A1B2E]/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="max-w-lg w-full rounded-2xl bg-[#F2F6FB] border border-[#C4D2E1] p-6 space-y-4 shadow-2xl shadow-[#0A1B2E]/50 text-[#0A1B2E] my-auto">
            <div className="flex items-center justify-between border-b border-[#C4D2E1] pb-3">
              <h3 className="font-heading text-base font-bold text-[#0A1B2E]">
                Edit {editingItem.type}
              </h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="p-1.5 rounded-lg bg-[#E1E8F0] hover:bg-[#C4D2E1] text-[#34506D] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3.5 text-xs">
              {editingItem.type !== 'Pengumuman' && (
                <div>
                  <label className="block font-bold text-[#34506D] mb-1">
                    Judul {editingItem.type}
                  </label>
                  <input
                    type="text"
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#C4D2E1] text-[#0A1B2E] focus:outline-none focus:border-[#557392]"
                  />
                </div>
              )}

              <div>
                <label className="block font-bold text-[#34506D] mb-1">
                  Deskripsi / Instruksi
                </label>
                <textarea
                  rows={3}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#C4D2E1] text-[#0A1B2E] focus:outline-none focus:border-[#557392] resize-none"
                />
              </div>

              {editingItem.type === 'Ulangan' && (
                <div>
                  <label className="block font-bold text-[#34506D] mb-1">
                    Tautkan Quiz Ulangan
                  </label>
                  {availableQuizzes.length > 0 ? (
                    <select
                      value={editQuizCode}
                      onChange={(e) => {
                        setEditQuizCode(e.target.value);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#C4D2E1] text-[#0A1B2E] focus:outline-none focus:border-[#557392]"
                    >
                      <option value="">-- Pilih Quiz Ulangan --</option>
                      {availableQuizzes.map((q) => (
                        <option key={q.gameCode} value={q.gameCode}>
                          #{q.gameCode} — {q.title} ({q.subject})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={editQuizCode}
                      onChange={(e) => setEditQuizCode(e.target.value)}
                      placeholder="Kode Quiz Ulangan (misal: 759710)"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#C4D2E1] text-[#0A1B2E] font-mono focus:outline-none focus:border-[#557392]"
                    />
                  )}
                </div>
              )}

              {(editingItem.type === 'Tugas' ||
                editingItem.type === 'Ulangan') && (
                <div className="space-y-3 p-3.5 rounded-2xl bg-[#E1E8F0] border border-[#C4D2E1]">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-[#34506D] mb-1">
                        Tanggal Tenggat
                      </label>
                      <input
                        type="date"
                        value={editDueDate}
                        onChange={(e) => setEditDueDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-[#C4D2E1] text-[#0A1B2E] focus:outline-none focus:border-[#557392]"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-[#34506D] mb-1">
                        Jam Tenggat
                      </label>
                      <input
                        type="time"
                        value={editDueTime}
                        onChange={(e) => setEditDueTime(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-[#C4D2E1] text-[#0A1B2E] focus:outline-none focus:border-[#557392]"
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-[#0A1B2E] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editAllowLate}
                      onChange={(e) => setEditAllowLate(e.target.checked)}
                      className="rounded border-[#C4D2E1] accent-[#557392]"
                    />
                    <span>Izinkan pengumpulan terlambat melewati tenggat</span>
                  </label>
                </div>
              )}

              <div>
                <label className="block font-bold text-[#34506D] mb-1">
                  Tautan Referensi (Opsional)
                </label>
                <div className="relative">
                  <Link2 className="w-3.5 h-3.5 text-[#557392] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    value={editLinkUrl}
                    onChange={(e) => setEditLinkUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white border border-[#C4D2E1] text-[#0A1B2E] focus:outline-none focus:border-[#557392]"
                  />
                </div>
              </div>

              {editAttachments.length > 0 && (
                <div>
                  <label className="block font-bold text-[#34506D] mb-1">
                    Lampiran File Terpasang
                  </label>
                  <div className="space-y-1.5">
                    {editAttachments.map((att, idx) => {
                      const safety = inspectAttachmentSafety(att);
                      return (
                        <div
                          key={`${att.url}-${idx}`}
                          className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border ${
                            safety.isRisky
                              ? 'bg-amber-50 border-amber-300'
                              : 'bg-white border-[#C4D2E1]'
                          }`}
                        >
                          <span className="inline-flex items-center gap-1.5 text-[#0A1B2E] truncate min-w-0">
                            {safety.isRisky ? (
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                            ) : (
                              <FileText className="w-3.5 h-3.5 text-[#557392] shrink-0" />
                            )}
                            <span className="truncate">{att.name}</span>
                            {safety.isRisky && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-100 border border-amber-300 text-[9px] font-extrabold text-amber-800 uppercase shrink-0">
                                Peringatan {safety.extension}
                              </span>
                            )}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setEditAttachments((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                            className="text-rose-700 hover:text-rose-900 font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" /> Hapus
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-[#C4D2E1]">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 rounded-xl bg-[#E1E8F0] hover:bg-[#C4D2E1] text-[#0A1B2E] font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSavingEdit}
                  className="px-5 py-2 rounded-xl bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] font-extrabold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSavingEdit ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI HAPUS MATERI / TUGAS / ULANGAN */}
      <QuizRushPopup
        isOpen={Boolean(deletingItem)}
        variant="confirm"
        destructive
        loading={isDeletingContent}
        title={deletingItem ? `Hapus ${deletingItem.type} Ini?` : 'Hapus Konten?'}
        message={
          deletingItem
            ? `Kamu yakin ingin menghapus "${deletingItem.title}"? Seluruh lampiran, komentar, dan data nilai siswa pada ${deletingItem.type.toLowerCase()} ini akan terhapus permanen.`
            : ''
        }
        confirmText={isDeletingContent ? 'Menghapus...' : 'Ya, Hapus Permanen'}
        cancelText="Batal"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingItem(null)}
        onClose={() => setDeletingItem(null)}
      />

      <CreateClassContentModal
        isOpen={contentModalOpen}
        initialType={contentModalType}
        isTeacher={isTeacher}
        classId={classItem.id}
        authorName={user.name}
        authorUsername={user.username}
        onClose={() => setContentModalOpen(false)}
        onCreated={(newItem) => setContents((prev) => [newItem, ...prev])}
      />

      <CreateQuizModal
        isOpen={isQuizModalOpen}
        onClose={() => setIsQuizModalOpen(false)}
        user={user}
      />
    </div>
  );
}

export default function ClassDetailPage() {
  return (
    <Suspense fallback={<ClassLoadingFallback />}>
      <ClassDetailContent />
    </Suspense>
  );
}