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
  AlertTriangle,
  Link2,
  FileText,
  Trash2,
} from 'lucide-react';
import Background from '@/app/Login/components/Background';
import DashboardNavbar from '@/app/Dashboard/components/DashboardNavbar';
import { UserData } from '@/app/Dashboard/components/UserProfileCard';
import CreateQuizModal from '@/app/Dashboard/components/CreateQuizModal';
import { ClassItem } from '@/app/api/classes/route';
import {
  AttachmentFile,
  ClassContentItem,
  ContentType,
} from '@/app/api/classes/[id]/route';
import ClassContentCard from '@/app/Class/components/ClassContentCard';
import CreateClassContentModal from '@/app/Class/components/CreateClassContentModal';

interface EnrolledStudent {
  username: string;
  name: string;
  schoolLevel: string;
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
    <div className="relative min-h-screen w-full bg-[#0b1026] text-white flex flex-col items-center justify-center">
      <Background />
      <div className="relative z-10 flex flex-col items-center gap-3">
        <Loader2 className="w-10 h-10 text-cyan-400 animate-spin" />
        <p className="text-sm text-cyan-200 font-medium">Membuka ruang kelas...</p>
      </div>
    </div>
  );
}

function ClassDetailContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const classId = params?.id as string;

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
  const [editQuizTitle, setEditQuizTitle] = useState<string>('');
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
      const res = await fetch(`/api/classes/${classId}`);
      if (res.ok) {
        const data = await res.json();
        setClassItem(data.classItem);
        setStudents(data.enrolledStudents || []);
        setContents(data.contents || []);
      } else {
        router.push('/Class');
      }
    } catch (error) {
      console.error('Gagal memuat detail kelas:', error);
      router.push('/Class');
    }
  }, [classId, router]);

  useEffect(() => {
    const init = async () => {
      try {
        const userRes = await fetch('/api/auth/me');
        if (!userRes.ok) {
          router.push('/Login');
          return;
        }
        const userData: UserData = await userRes.json();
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
    setEditQuizTitle(item.linkedQuizTitle || '');

    if (item.type === 'Ulangan') {
      try {
        const res = await fetch('/api/quizzes', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          const list: UlanganQuizOption[] = Array.isArray(data?.quizzes)
            ? data.quizzes
            : Array.isArray(data)
            ? data
            : [];
          setAvailableQuizzes(
            list.filter((q) => String(q?.mode || '') === 'Ulangan')
          );
        }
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
      const res = await fetch(`/api/classes/${classItem.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'edit_content',
          contentId: editingItem.id,
          title: editTitle.trim(),
          description: editDescription.trim(),
          dueDate: editDueDate,
          dueTime: editDueTime,
          allowLateSubmission: editAllowLate,
          linkUrl: editLinkUrl.trim(),
          attachments: editAttachments,
          linkedQuizCode: editQuizCode,
          linkedQuizTitle: editQuizTitle,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Gagal menyimpan perubahan konten.');
        return;
      }

      handleItemUpdated(data.item);
      setEditingItem(null);
    } catch (err) {
      console.error('Gagal memperbarui konten:', err);
      alert('Terjadi kesalahan saat memperbarui konten.');
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem || !classItem) return;

    setIsDeletingContent(true);
    try {
      const res = await fetch(`/api/classes/${classItem.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'delete_content',
          contentId: deletingItem.id,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Gagal menghapus konten.');
        return;
      }

      handleItemDeleted(deletingItem.id);
      setDeletingItem(null);
    } catch (err) {
      console.error('Gagal menghapus konten:', err);
      alert('Terjadi kesalahan saat menghapus konten.');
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
    <div className="relative min-h-screen w-full bg-[#0b1026] text-white overflow-x-hidden select-none">
      <Background />

      <div className="relative z-10 flex flex-col min-h-screen">
        <DashboardNavbar
          role={user.role}
          onOpenCreateQuiz={() => setIsQuizModalOpen(true)}
        />

        {/* Sub-Navbar Tab Ala Google Classroom */}
        <div className="bg-[#101733]/90 backdrop-blur-md border-b border-cyan-500/20 px-4">
          <div className="max-w-5xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-1 sm:gap-6">
              <button
                type="button"
                onClick={() => router.push('/Class')}
                title="Kembali ke Daftar Kelas"
                className="p-2 mr-1 rounded-full text-gray-400 hover:text-cyan-300 hover:bg-white/5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('forum')}
                className={`py-3.5 px-3 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'forum'
                    ? 'border-cyan-400 text-cyan-400'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                Forum
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('tugas')}
                className={`py-3.5 px-3 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'tugas'
                    ? 'border-cyan-400 text-cyan-400'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                Tugas kelas
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('orang')}
                className={`py-3.5 px-3 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'orang'
                    ? 'border-cyan-400 text-cyan-400'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                Orang
              </button>
            </div>

            <span className="hidden md:inline-block text-xs font-semibold text-gray-400 truncate max-w-[220]">
              {classItem.name}
            </span>
          </div>
        </div>

        {/* Konten Utama Ruang Kelas */}
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-6">
          {activeTab === 'forum' && (
            <div className="space-y-6">
              <div
                className={`relative rounded-3xl bg-linear-to-r ${BANNER_STYLES[classItem.bannerTheme]} p-6 md:p-8 min-h-[180] flex flex-col justify-between shadow-[0_10px_30px_rgba(0,0,0,0.4)] overflow-hidden`}
              >
                <BookOpen className="absolute right-6 bottom-2 w-36 h-36 text-white/10 rotate-12 pointer-events-none" />

                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-black/30 text-white text-xs font-bold uppercase tracking-wider">
                    Jenjang {classItem.schoolLevel}
                  </span>

                  <button
                    type="button"
                    onClick={() => setShowClassInfo((prev) => !prev)}
                    title="Detail Kelas"
                    className="p-2 rounded-full bg-black/25 hover:bg-black/40 text-white transition-colors cursor-pointer"
                  >
                    <Info className="w-5 h-5" />
                  </button>
                </div>

                <div className="mt-6 relative z-10">
                  <h1 className="text-2xl md:text-4xl font-extrabold text-white tracking-tight">
                    {classItem.name}
                  </h1>
                  <p className="text-sm md:text-base text-white/85 font-medium mt-1">
                    {classItem.subject}
                  </p>
                </div>

                {showClassInfo && (
                  <div className="mt-4 pt-3 border-t border-white/20 text-xs text-white/90 flex flex-wrap gap-4">
                    <span>
                      Pengajar: <strong>{classItem.teacherName}</strong>
                    </span>
                    <span>
                      Kode Kelas:{' '}
                      <strong className="font-mono">{classItem.code}</strong>
                    </span>
                    <span>
                      Jumlah Siswa: <strong>{students.length}</strong>
                    </span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="md:col-span-1 space-y-4">
                  <div className="bg-[#151c36]/90 backdrop-blur-sm border border-cyan-500/30 rounded-2xl p-4 shadow-md">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-gray-300">
                        Kode kelas
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyCode}
                        className="p-1.5 rounded-lg hover:bg-white/10 text-cyan-300 transition-colors cursor-pointer"
                        title="Salin Kode"
                      >
                        {copiedCode ? (
                          <Check className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    <p className="font-mono text-xl font-extrabold tracking-widest text-cyan-400">
                      {classItem.code}
                    </p>
                  </div>

                  <div className="bg-[#151c36]/90 backdrop-blur-sm border border-cyan-500/30 rounded-2xl p-4 shadow-md">
                    <h3 className="text-xs font-bold text-white mb-3 flex items-center gap-1.5">
                      <CalendarClock className="w-4 h-4 text-cyan-400" />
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
                            className="p-2.5 rounded-xl bg-[#0b1026]/80 border border-white/10 hover:border-cyan-400/40 cursor-pointer transition-colors"
                          >
                            <span className="block text-[10px] font-bold text-amber-300">
                              {task.type}{' '}
                              {task.dueDate
                                ? `• ${task.dueDate}${
                                    task.dueTime ? ` (${task.dueTime})` : ''
                                  }`
                                : ''}
                            </span>
                            <p className="text-xs font-semibold text-white truncate mt-0.5">
                              {task.title}
                            </p>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => setActiveTab('tugas')}
                          className="w-full text-right text-[11px] font-bold text-cyan-400 hover:underline pt-1 cursor-pointer"
                        >
                          Lihat semua
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400 leading-relaxed">
                        Hore, tidak ada tugas atau ulangan yang perlu segera
                        diselesaikan!
                      </p>
                    )}
                  </div>
                </div>

                <div className="md:col-span-3 space-y-4">
                  <div className="bg-[#151c36]/90 backdrop-blur-sm border border-cyan-500/30 rounded-2xl p-4 shadow-md">
                    <button
                      type="button"
                      onClick={() => openCreateContent('Pengumuman')}
                      className="w-full flex items-center gap-3 text-left group cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-full bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300 font-bold shrink-0">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 px-4 py-2.5 rounded-full bg-[#0b1026] border border-cyan-500/20 group-hover:border-cyan-400/60 text-xs sm:text-sm text-gray-400 group-hover:text-gray-200 transition-all flex items-center justify-between">
                        <span>Pengumuman baru untuk kelas...</span>
                        <PenLine className="w-4 h-4 text-cyan-400" />
                      </div>
                    </button>

                    {isTeacher && (
                      <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-semibold text-gray-400 mr-1">
                          Buat Konten Guru:
                        </span>
                        <button
                          type="button"
                          onClick={() => openCreateContent('Materi')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-300 text-xs font-bold transition-all cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5" /> + Materi
                        </button>
                        <button
                          type="button"
                          onClick={() => openCreateContent('Tugas')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-500/15 hover:bg-purple-500/25 border border-purple-400/40 text-purple-300 text-xs font-bold transition-all cursor-pointer"
                        >
                          <ClipboardList className="w-3.5 h-3.5" /> + Tugas
                        </button>
                        <button
                          type="button"
                          onClick={() => openCreateContent('Ulangan')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-300 text-xs font-bold transition-all cursor-pointer"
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
                    <div className="bg-[#151c36]/60 border border-dashed border-cyan-500/30 rounded-2xl p-10 text-center">
                      <p className="text-sm font-semibold text-gray-300">
                        Belum ada aktivitas di forum kelas ini.
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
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
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-cyan-500/20">
                <div>
                  <h2 className="text-xl font-bold text-white">
                    Materi, Tugas & Ulangan
                  </h2>
                  <p className="text-xs text-gray-400 mt-0.5">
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
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-cyan-300 text-xs font-bold transition-all cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Materi
                    </button>
                    <button
                      type="button"
                      onClick={() => openCreateContent('Tugas')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/50 text-purple-300 text-xs font-bold transition-all cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Tugas
                    </button>
                    <button
                      type="button"
                      onClick={() => openCreateContent('Ulangan')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-300 text-xs font-bold transition-all cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Ulangan
                    </button>
                  </div>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[11px] text-gray-400">
                    <Lock className="w-3.5 h-3.5 text-amber-400" />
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
                <div className="bg-[#151c36]/80 border border-cyan-900/50 rounded-2xl p-12 text-center">
                  <ClipboardList className="w-12 h-12 text-cyan-400 mx-auto mb-3 opacity-80" />
                  <h3 className="text-lg font-bold text-white">
                    Belum Ada Materi, Tugas, atau Ulangan
                  </h3>
                  <p className="text-xs text-gray-400 max-w-md mx-auto mt-1">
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
                <h2 className="text-lg font-bold text-cyan-400 pb-3 border-b border-cyan-500/30 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5" /> Pengajar
                </h2>
                <div className="mt-4 flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#151c36]/80 border border-cyan-500/20">
                  <div className="w-10 h-10 rounded-full bg-linear-to-tr from-amber-400 to-orange-500 flex items-center justify-center text-sm font-extrabold text-[#0b1026]">
                    {classItem.teacherName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">
                      {classItem.teacherName}
                    </p>
                    <p className="text-xs text-gray-400 font-mono">
                      @{classItem.teacherUsername}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between pb-3 border-b border-cyan-500/30">
                  <h2 className="text-lg font-bold text-cyan-400 flex items-center gap-2">
                    <Users className="w-5 h-5" /> Siswa
                  </h2>
                  <span className="text-xs font-bold text-gray-400">
                    {students.length} siswa
                  </span>
                </div>

                {students.length > 0 ? (
                  <div className="mt-4 space-y-2.5">
                    {students.map((student) => (
                      <div
                        key={student.username}
                        className="flex items-center justify-between p-3.5 rounded-2xl bg-[#151c36]/80 border border-white/10"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="w-10 h-10 rounded-full bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-sm font-extrabold text-cyan-300">
                            {student.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-white">
                              {student.name}
                            </p>
                            <p className="text-xs text-gray-400 font-mono">
                              @{student.username}
                            </p>
                          </div>
                        </div>

                        <span className="px-2.5 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-[11px] font-bold text-purple-200">
                          {student.schoolLevel}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 text-xs text-gray-400">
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
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="max-w-lg w-full rounded-3xl bg-[#151c36] border border-cyan-500/40 p-6 space-y-4 shadow-2xl my-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-black text-white">
                Edit {editingItem.type}
              </h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3.5 text-xs">
              {editingItem.type !== 'Pengumuman' && (
                <div>
                  <label className="block font-bold text-cyan-300 mb-1">
                    Judul {editingItem.type}
                  </label>
                  <input
                    type="text"
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b1026] border border-white/15 text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              )}

              <div>
                <label className="block font-bold text-cyan-300 mb-1">
                  Deskripsi / Instruksi
                </label>
                <textarea
                  rows={3}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b1026] border border-white/15 text-white focus:outline-none focus:border-cyan-400 resize-none"
                />
              </div>

              {editingItem.type === 'Ulangan' && (
                <div>
                  <label className="block font-bold text-purple-300 mb-1">
                    Tautkan Quiz Ulangan
                  </label>
                  {availableQuizzes.length > 0 ? (
                    <select
                      value={editQuizCode}
                      onChange={(e) => {
                        const selectedCode = e.target.value;
                        setEditQuizCode(selectedCode);
                        const found = availableQuizzes.find(
                          (q) => q.gameCode === selectedCode
                        );
                        if (found) setEditQuizTitle(found.title);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b1026] border border-purple-400/35 text-white focus:outline-none focus:border-purple-400"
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
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b1026] border border-purple-400/35 text-white font-mono focus:outline-none focus:border-purple-400"
                    />
                  )}
                </div>
              )}

              {(editingItem.type === 'Tugas' ||
                editingItem.type === 'Ulangan') && (
                <div className="space-y-3 p-3.5 rounded-2xl bg-[#0b1026]/80 border border-white/10">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-amber-300 mb-1">
                        Tanggal Tenggat
                      </label>
                      <input
                        type="date"
                        value={editDueDate}
                        onChange={(e) => setEditDueDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#151c36] border border-white/15 text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-amber-300 mb-1">
                        Jam Tenggat
                      </label>
                      <input
                        type="time"
                        value={editDueTime}
                        onChange={(e) => setEditDueTime(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#151c36] border border-white/15 text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-gray-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editAllowLate}
                      onChange={(e) => setEditAllowLate(e.target.checked)}
                      className="rounded border-white/20 bg-[#151c36] text-cyan-500"
                    />
                    <span>Izinkan pengumpulan terlambat melewati tenggat</span>
                  </label>
                </div>
              )}

              <div>
                <label className="block font-bold text-cyan-300 mb-1">
                  Tautan Referensi (Opsional)
                </label>
                <div className="relative">
                  <Link2 className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    value={editLinkUrl}
                    onChange={(e) => setEditLinkUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[#0b1026] border border-white/15 text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              {editAttachments.length > 0 && (
                <div>
                  <label className="block font-bold text-cyan-300 mb-1">
                    Lampiran File Terpasang
                  </label>
                  <div className="space-y-1.5">
                    {editAttachments.map((att, idx) => (
                      <div
                        key={`${att.url}-${idx}`}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#0b1026] border border-white/10"
                      >
                        <span className="inline-flex items-center gap-1.5 text-gray-200 truncate">
                          <FileText className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                          <span className="truncate">{att.name}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setEditAttachments((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          className="text-rose-400 hover:text-rose-300 font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" /> Hapus
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-gray-200 font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSavingEdit}
                  className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-[#071324] font-extrabold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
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
      {deletingItem && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-3xl bg-[#151c36] border border-rose-500/45 p-6 text-center space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-400/40 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6 text-rose-400" />
            </div>

            <h3 className="text-lg font-black text-white">
              Hapus {deletingItem.type} Ini?
            </h3>
            <p className="text-xs text-gray-300 leading-relaxed">
              Kamu yakin ingin menghapus{' '}
              <strong className="text-white">
                &ldquo;{deletingItem.title}&rdquo;
              </strong>
              ? Seluruh lampiran, komentar, dan data nilai siswa pada{' '}
              {deletingItem.type.toLowerCase()} ini akan terhapus permanen.
            </p>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                disabled={isDeletingContent}
                onClick={() => setDeletingItem(null)}
                className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-gray-200 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isDeletingContent}
                onClick={handleConfirmDelete}
                className="flex-1 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-extrabold disabled:opacity-50 cursor-pointer"
              >
                {isDeletingContent ? 'Menghapus...' : 'Ya, Hapus Permanen'}
              </button>
            </div>
          </div>
        </div>
      )}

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