'use client';

import React, { useState, useEffect, useRef, FormEvent, ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  X,
  BookOpen,
  ClipboardList,
  FileCheck2,
  Megaphone,
  Loader2,
  Link2,
  UploadCloud,
  FileText,
  Trash2,
  Calendar,
  Clock,
  ShieldAlert,
  Sparkles,
  Eye,
  AlertTriangle,
  Ban,
} from 'lucide-react';
import { ContentType, ClassContentItem } from '@/app/types/api';
import { usePopup } from '@/app/components/PopupProvider';
import { apiClient, isModerationError } from '@/app/lib/api-client';
import {
  detectSuspiciousVulgarName,
  formatRiskyFilesList,
  inspectFileSafety,
  type FileSafetyInfo,
} from '@/app/lib/file-safety';

const MAX_TEACHER_FILES = 10;

interface SelectedFileItem {
  file: File;
  previewUrl: string | null;
  safety: FileSafetyInfo;
  vulgarMatch: string | null;
}

interface UlanganQuizOption {
  id: string;
  gameCode: string;
  title: string;
  subject: string;
  schoolLevel: string;
  mode: string;
  authorUsername?: string;
  questions: unknown[];
}

interface CreateClassContentModalProps {
  isOpen: boolean;
  initialType: ContentType;
  isTeacher: boolean;
  classId: string;
  authorName?: string;
  authorUsername?: string;
  onClose: () => void;
  onCreated: (newItem: ClassContentItem) => void;
}

export default function CreateClassContentModal({
  isOpen,
  initialType,
  isTeacher,
  classId,
  authorName = '',
  authorUsername = '',
  onClose,
  onCreated,
}: CreateClassContentModalProps) {
  const router = useRouter();
  const { showWarning, showError, showConfirm } = usePopup();
  const [typeOverride, setTypeOverride] = useState<ContentType | null>(null);
  const type: ContentType = isTeacher ? (typeOverride ?? initialType) : 'Pengumuman';
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [dueDate, setDueDate] = useState<string>('');
  const [dueTime, setDueTime] = useState<string>('');
  const [allowLateSubmission, setAllowLateSubmission] =
    useState<boolean>(false);
  const [linkUrl, setLinkUrl] = useState<string>('');
  const [selectedFiles, setSelectedFiles] = useState<SelectedFileItem[]>([]);
  const selectedFilesRef = useRef<SelectedFileItem[]>([]);
  const [submitting, setSubmitting] = useState<boolean>(false);

  useEffect(() => {
    selectedFilesRef.current = selectedFiles;
  }, [selectedFiles]);

  useEffect(() => {
    return () => {
      selectedFilesRef.current.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
    };
  }, []);

  // State khusus menautkan Quiz Ulangan
  const [availableUlanganQuizzes, setAvailableUlanganQuizzes] = useState<
    UlanganQuizOption[]
  >([]);
  const [loadingQuizzes, setLoadingQuizzes] = useState<boolean>(false);
  const [selectedQuizCode, setSelectedQuizCode] = useState<string>('');
  const [publishGradeImmediately, setPublishGradeImmediately] =
    useState<boolean>(false);

  // Muat daftar Quiz Ulangan milik pengajar saat modal terbuka
  useEffect(() => {
    if (!isOpen || !isTeacher) return;

    let active = true;
    const loadQuizzes = async () => {
      await Promise.resolve();
      if (!active) return;
      setLoadingQuizzes(true);
      try {
        const data = await apiClient.getQuizzes();
        if (!active) return;
        const rawList: UlanganQuizOption[] = Array.isArray(data?.quizzes)
          ? data.quizzes
          : Array.isArray(data)
            ? data
            : [];

        const ulanganOnly = rawList.filter((q) => q.mode === 'Ulangan');
        const ownedUlangan = authorUsername
          ? ulanganOnly.filter((q) => q.authorUsername === authorUsername)
          : ulanganOnly;

        setAvailableUlanganQuizzes(
          ownedUlangan.length > 0 ? ownedUlangan : ulanganOnly,
        );
      } catch {
        if (active) setAvailableUlanganQuizzes([]);
      } finally {
        if (active) setLoadingQuizzes(false);
      }
    };

    void loadQuizzes();

    return () => {
      active = false;
    };
  }, [isOpen, isTeacher, authorUsername]);

  if (!isOpen) return null;

  const availableTypes: ContentType[] = isTeacher
    ? ['Materi', 'Tugas', 'Ulangan', 'Pengumuman']
    : ['Pengumuman'];

  const chosenQuiz = availableUlanganQuizzes.find(
    (q) => q.gameCode === selectedQuizCode
  );

  const handleSelectQuiz = (code: string) => {
    setSelectedQuizCode(code);
    const found = availableUlanganQuizzes.find((q) => q.gameCode === code);
    if (found && !title.trim()) {
      setTitle(found.title);
    }
  };

  const handleFilesChange = (e: ChangeEvent<HTMLInputElement>) => {
    const filesArray = Array.from(e.target.files || []);
    if (filesArray.length === 0) return;

    const remainingSlots = MAX_TEACHER_FILES - selectedFiles.length;
    if (remainingSlots <= 0) {
      void showWarning(`Maksimal ${MAX_TEACHER_FILES} file lampiran.`, 'Batas File');
      e.target.value = '';
      return;
    }

    if (filesArray.length > remainingSlots) {
      void showWarning(
        `Batas maksimal adalah ${MAX_TEACHER_FILES} file. Hanya ${remainingSlots} file tambahan yang dimasukkan.`,
        'Sebagian File Ditambahkan'
      );
    }

    const acceptedFiles = filesArray.slice(0, remainingSlots).map((file) => {
      const safety = inspectFileSafety(file.name);
      const vulgarMatch = detectSuspiciousVulgarName(file.name);
      return {
        file,
        safety,
        vulgarMatch,
        previewUrl:
          !safety.isRisky && !vulgarMatch && file.type.startsWith('image/')
            ? URL.createObjectURL(file)
            : null,
      };
    });

    const newlyVulgarFiles = acceptedFiles.filter((item) => Boolean(item.vulgarMatch));
    const newlyRiskyFiles = acceptedFiles.filter(
      (item) => item.safety.isRisky && !item.vulgarMatch
    );
    setSelectedFiles((prev) => [...prev, ...acceptedFiles]);
    e.target.value = '';

    if (newlyVulgarFiles.length > 0) {
      const vulgarNames = newlyVulgarFiles.map((item) => item.file.name);
      void showWarning(
        `Judul file mencurigakan/vulgar terdeteksi: ${formatRiskyFilesList(vulgarNames)}. File vulgar dilarang dikirim — jika tetap dikirim akan diblokir dan memicu peringatan (lebih dari 3x = ban otomatis 1 bulan, 3x lagi = 1 tahun, berikutnya = ban permanen).`,
        'Konten Vulgar Dilarang'
      );
    } else if (newlyRiskyFiles.length > 0) {
      const riskyNames = newlyRiskyFiles.map((item) => item.file.name);
      void showWarning(
        `File berikut terdeteksi berpotensi berbahaya: ${formatRiskyFilesList(riskyNames)}. File ini tetap dapat diposting sebagai lampiran kelas, namun akan diberi tanda peringatan keamanan untuk semua anggota kelas.`,
        'Peringatan File Berbahaya'
      );
    }
  };

  const handleRemoveFile = (indexToRemove: number) => {
    setSelectedFiles((prev) => {
      const target = prev[indexToRemove];
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((_, idx) => idx !== indexToRemove);
    });
  };

  const clearAllFiles = () => {
    selectedFiles.forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    });
    setSelectedFiles([]);
  };

  const handleClose = () => {
    setTypeOverride(null);
    onClose();
  };

  const handleDateChange = (newDate: string) => {
    setDueDate(newDate);
    if (newDate && !dueTime) {
      setDueTime('23:59');
    }
  };

  const vulgarSelectedFiles = selectedFiles.filter((item) =>
    Boolean(item.vulgarMatch)
  );
  const riskySelectedFiles = selectedFiles.filter(
    (item) => item.safety.isRisky && !item.vulgarMatch
  );

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const finalType: ContentType = isTeacher ? type : 'Pengumuman';

    if (riskySelectedFiles.length > 0) {
      const riskyNames = riskySelectedFiles.map((item) => item.file.name);
      const confirmed = await showConfirm({
        variant: 'warning',
        title: 'Tetap Posting File Berpotensi Berbahaya?',
        message: `Lampiran Anda memuat ${riskySelectedFiles.length} file berisiko (${formatRiskyFilesList(riskyNames)}). File seperti .exe, .bat, .sh, .sa, .php, atau .html tetap bisa diposting, tetapi akan ditandai peringatan keamanan. Lanjutkan posting ${finalType}?`,
        confirmText: 'Tetap Posting',
        cancelText: 'Periksa Lagi',
      });
      if (!confirmed) return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('type', finalType);
      formData.append('title', title);
      formData.append('description', description);
      if (authorName) formData.append('authorName', authorName);
      if (authorUsername) formData.append('authorUsername', authorUsername);

      if (finalType === 'Tugas' || finalType === 'Ulangan') {
        if (dueDate) {
          formData.append('dueDate', dueDate);
          if (dueTime) {
            formData.append('dueTime', dueTime);
          }
        }
        formData.append(
          'allowLateSubmission',
          allowLateSubmission ? 'true' : 'false'
        );
      }

      if (finalType === 'Ulangan' && chosenQuiz) {
        formData.append('linkedQuizCode', chosenQuiz.gameCode);
        formData.append('linkedQuizTitle', chosenQuiz.title);
        formData.append(
          'isGradePublished',
          publishGradeImmediately ? 'true' : 'false'
        );
      }

      if (linkUrl.trim()) {
        formData.append('linkUrl', linkUrl.trim());
      }

      selectedFiles.forEach(({ file }) => {
        formData.append('files', file);
      });

      const data = await apiClient.createClassContent(classId, formData);

      setTitle('');
      setDescription('');
      setDueDate('');
      setDueTime('');
      setAllowLateSubmission(false);
      setSelectedQuizCode('');
      setPublishGradeImmediately(false);
      setLinkUrl('');
      setTypeOverride(null);
      clearAllFiles();
      onCreated(data.item);
      onClose();

      if (data?.hasSecurityWarning) {
        void showWarning(
          data.message ||
            `${finalType} berhasil diposting dengan peringatan keamanan pada lampiran berisiko.`,
          'Diposting dengan Peringatan'
        );
      }
    } catch (error: unknown) {
      if (isModerationError(error)) {
        const mod = error.moderation;
        if (mod.flaggedFiles && mod.flaggedFiles.length > 0) {
          const flaggedSet = new Set(mod.flaggedFiles);
          setSelectedFiles((prev) => {
            prev.forEach((item) => {
              if (flaggedSet.has(item.file.name) && item.previewUrl) {
                URL.revokeObjectURL(item.previewUrl);
              }
            });
            return prev.filter((item) => !flaggedSet.has(item.file.name));
          });
        }
        if (mod.banned) {
          await showError(
            error.message,
            `Akun Diban Otomatis (${mod.banDurationLabel || 'Diblokir'})`,
            'Ke Halaman Login'
          );
          onClose();
          router.push('/Login');
          return;
        }
        await showWarning(
          error.message,
          `Peringatan Konten Vulgar (${mod.warningsInStage}/${mod.stageLimit})`
        );
        return;
      }
      console.error('Error creating class content:', error);
      const message =
        error instanceof Error ? error.message : 'Gagal menyimpan konten';
      await showError(message, 'Gagal Menyimpan');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#151c36] border-2 border-cyan-500/40 rounded-3xl p-6 md:p-7 shadow-[0_0_35px_rgba(0,195,255,0.35)] text-white">
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-white/5 hover:bg-white/15 text-gray-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-5">
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 mb-1.5">
            {isTeacher ? 'Panel Pengajar (Teacher)' : 'Forum Kelas (Student)'}
          </span>
          <h2 className="text-xl font-bold">
            {type === 'Pengumuman'
              ? 'Tulis Pengumuman Baru'
              : `Buat ${type} Baru`}
          </h2>
        </div>

        {/* Pilihan Kategori */}
        {isTeacher && (
          <div className="grid grid-cols-4 gap-2 mb-5">
            {availableTypes.map((itemType) => {
              const isSelected = type === itemType;
              return (
                <button
                  key={itemType}
                  type="button"
                  onClick={() => setTypeOverride(itemType)}
                  className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl border text-xs font-bold transition-all ${
                    isSelected
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_12px_rgba(0,195,255,0.25)]'
                      : 'bg-[#0b1026]/70 border-gray-700 text-gray-400 hover:text-white'
                  }`}
                >
                  {itemType === 'Materi' && <BookOpen className="w-4 h-4" />}
                  {itemType === 'Tugas' && (
                    <ClipboardList className="w-4 h-4" />
                  )}
                  {itemType === 'Ulangan' && <FileCheck2 className="w-4 h-4" />}
                  {itemType === 'Pengumuman' && (
                    <Megaphone className="w-4 h-4" />
                  )}
                  <span>{itemType}</span>
                </button>
              );
            })}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* PEMILIH QUIZ ULANGAN KHUSUS TAB ULANGAN */}
          {type === 'Ulangan' && isTeacher && (
            <div className="rounded-2xl bg-purple-950/35 border border-purple-400/35 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-extrabold text-purple-200">
                  <Sparkles className="w-3.5 h-3.5 text-purple-300" />
                  Tautkan Quiz Ulangan (1x Pengerjaan Otomatis)
                </label>
                {loadingQuizzes && (
                  <Loader2 className="w-3.5 h-3.5 text-purple-300 animate-spin" />
                )}
              </div>

              <select
                value={selectedQuizCode}
                onChange={(e) => handleSelectQuiz(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#0b1026] border border-purple-400/40 rounded-xl text-xs font-semibold text-white focus:outline-none focus:border-purple-300"
              >
                <option value="">
                  -- Tanpa Quiz (Ulangan Upload File Biasa) --
                </option>
                {availableUlanganQuizzes.map((q) => (
                  <option key={q.id || q.gameCode} value={q.gameCode}>
                    #{q.gameCode} — {q.title} ({q.subject} • {q.questions.length}{' '}
                    Soal)
                  </option>
                ))}
              </select>

              {chosenQuiz && (
                <div className="space-y-2.5 pt-1">
                  <div className="p-2.5 rounded-xl bg-[#0b1026]/90 border border-purple-400/30 text-[11px] text-purple-200 leading-relaxed">
                    Siswa hanya dapat mengerjakan{' '}
                    <strong>{chosenQuiz.title}</strong> sebanyak{' '}
                    <strong>1 kali</strong>. Nilai otomatis masuk ke{' '}
                    <strong>Penilaian Siswa</strong> setelah siswa selesai.
                  </div>

                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={publishGradeImmediately}
                      onChange={(e) =>
                        setPublishGradeImmediately(e.target.checked)
                      }
                      className="mt-0.5 w-4 h-4 rounded accent-emerald-500 cursor-pointer"
                    />
                    <div className="text-xs leading-relaxed">
                      <span className="font-bold text-emerald-300 flex items-center gap-1.5">
                        <Eye className="w-3.5 h-3.5 shrink-0" />
                        Langsung publikasikan nilai ke siswa setelah selesai
                      </span>
                      <span className="block text-[11px] text-gray-400 mt-0.5">
                        {publishGradeImmediately
                          ? 'Aktif: Siswa langsung melihat nilai mereka setelah selesai mengerjakan.'
                          : 'Nonaktif (Disarankan): Nilai masuk ke Penilaian Pengajar dulu, dan Anda bisa mempublikasikannya nanti.'}
                      </span>
                    </div>
                  </label>
                </div>
              )}
            </div>
          )}

          {type !== 'Pengumuman' && (
            <div>
              <label className="block text-xs font-bold text-gray-300 mb-1.5">
                Judul {type}
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  type === 'Materi'
                    ? 'Contoh: Modul 1 - Pengenalan Dasar'
                    : type === 'Tugas'
                    ? 'Contoh: Tugas Praktik Bab 1'
                    : 'Contoh: Ulangan Harian 1'
                }
                className="w-full px-4 py-3 bg-[#0b1026] border border-cyan-500/30 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-gray-300 mb-1.5">
              {type === 'Pengumuman'
                ? 'Isi Pengumuman untuk Kelas'
                : 'Deskripsi / Petunjuk'}
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                type === 'Pengumuman'
                  ? 'Umumkan sesuatu kepada kelas Anda...'
                  : 'Tuliskan rincian materi, instruksi pengerjaan, atau aturan ulangan...'
              }
              className="w-full px-4 py-3 bg-[#0b1026] border border-cyan-500/30 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 resize-none"
            />
          </div>

          {/* Tenggat Tanggal, Jam & Kebijakan Keterlambatan */}
          {(type === 'Tugas' || type === 'Ulangan') && (
            <div className="space-y-3 rounded-2xl bg-[#0b1026]/70 border border-amber-500/25 p-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-gray-300 mb-1.5">
                    <Calendar className="w-3.5 h-3.5 text-amber-400" />
                    Tanggal Tenggat
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => handleDateChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#151c36] border border-cyan-500/30 rounded-xl text-sm text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-gray-300 mb-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    Jam Tenggat
                  </label>
                  <input
                    type="time"
                    value={dueTime}
                    onChange={(e) => setDueTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#151c36] border border-cyan-500/30 rounded-xl text-sm text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={allowLateSubmission}
                  onChange={(e) => setAllowLateSubmission(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded accent-cyan-500 cursor-pointer"
                />
                <div className="text-xs leading-relaxed">
                  <span className="font-bold text-gray-200 flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    Izinkan siswa mengumpulkan setelah melewati deadline
                  </span>
                  <span className="block text-[11px] text-gray-400 mt-0.5">
                    {allowLateSubmission
                      ? 'Aktif: Siswa yang belum mengumpulkan tetap bisa mengirim (ditandai Terlambat).'
                      : 'Nonaktif: Pengumpulan otomatis ditutup saat melewati tanggal & jam tenggat.'}
                  </span>
                </div>
              </label>
            </div>
          )}

          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold text-gray-300 mb-1.5">
              <Link2 className="w-3.5 h-3.5 text-cyan-400" />
              Lampiran Link (Opsional)
            </label>
            <input
              type="text"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="Contoh: https://youtube.com/... atau link referensi"
              className="w-full px-4 py-2.5 bg-[#0b1026] border border-cyan-500/30 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="flex items-center gap-1.5 text-xs font-bold text-gray-300">
                <UploadCloud className="w-3.5 h-3.5 text-cyan-400" />
                Lampiran File / Foto / Dokumen (Opsional)
              </label>
              <span className="text-[11px] font-bold text-cyan-300">
                {selectedFiles.length} / {MAX_TEACHER_FILES} file
              </span>
            </div>

            {selectedFiles.length < MAX_TEACHER_FILES && (
              <label className="flex flex-col items-center justify-center w-full py-4 px-3 rounded-xl border-2 border-dashed border-cyan-500/30 bg-[#0b1026]/80 cursor-pointer hover:border-cyan-400 transition-colors">
                <UploadCloud className="w-6 h-6 text-cyan-400 mb-1" />
                <span className="text-xs font-medium text-gray-200 text-center">
                  Klik untuk pilih file (maks. 10 file)
                </span>
                <input
                  type="file"
                  multiple
                  onChange={handleFilesChange}
                  className="hidden"
                />
              </label>
            )}

            {vulgarSelectedFiles.length > 0 && (
              <div className="mt-2.5 flex items-start gap-2.5 rounded-xl border border-rose-500/65 bg-rose-500/15 p-3 text-[11px] text-rose-200 leading-relaxed">
                <Ban className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-extrabold text-rose-300">
                    Konten Vulgar Dilarang: {vulgarSelectedFiles.length} file terindikasi judul mencurigakan/vulgar
                  </p>
                  <p className="text-rose-100/85 mt-0.5">
                    Hapus file tersebut sebelum memposting. Mengirim foto vulgar/telanjang, berbikini, minim pakaian, bertelanjang dada, atau file berjudul mencurigakan akan ditolak dan dikenai peringatan hingga auto-ban (&gt;3x = 1 bulan, 3x lagi = 1 tahun, berikutnya = permanen).
                  </p>
                </div>
              </div>
            )}

            {riskySelectedFiles.length > 0 && (
              <div className="mt-2.5 flex items-start gap-2.5 rounded-xl border border-amber-400/55 bg-amber-500/12 p-3 text-[11px] text-amber-200 leading-relaxed">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-extrabold text-amber-300">
                    Peringatan Keamanan: {riskySelectedFiles.length} file berpotensi berbahaya terdeteksi
                  </p>
                  <p className="text-amber-100/85 mt-0.5">
                    File tipe eksekusi/skrip/kode web (.exe, .bat, .sh, .sa, .php, .html, dll.) tetap bisa diposting, tetapi akan ditandai peringatan keamanan dan diunduh secara aman.
                  </p>
                </div>
              </div>
            )}

            {selectedFiles.length > 0 && (
              <div className="mt-2.5 space-y-2 max-h-48 overflow-y-auto pr-1">
                {selectedFiles.map((item, idx) => {
                  const isVulgar = Boolean(item.vulgarMatch);
                  const isRisky = item.safety.isRisky && !isVulgar;
                  return (
                    <div
                      key={`${item.file.name}-${idx}`}
                      className={`flex items-center justify-between gap-2.5 rounded-xl border p-2.5 ${
                        isVulgar
                          ? 'border-rose-500/70 bg-rose-950/35'
                          : isRisky
                          ? 'border-amber-400/60 bg-amber-950/30'
                          : 'border-cyan-500/25 bg-[#0b1026]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {item.previewUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.previewUrl}
                            alt={item.file.name}
                            className="w-10 h-10 rounded-lg object-cover border border-white/10 shrink-0"
                          />
                        ) : isVulgar ? (
                          <div className="w-10 h-10 rounded-lg bg-rose-500/25 border border-rose-400/55 flex items-center justify-center shrink-0">
                            <Ban className="w-5 h-5 text-rose-300" />
                          </div>
                        ) : isRisky ? (
                          <div className="w-10 h-10 rounded-lg bg-amber-500/20 border border-amber-400/45 flex items-center justify-center shrink-0">
                            <AlertTriangle className="w-5 h-5 text-amber-300" />
                          </div>
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center shrink-0">
                            <FileText className="w-5 h-5 text-cyan-300" />
                          </div>
                        )}

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <p className="text-xs font-semibold text-white truncate">
                              {item.file.name}
                            </p>
                            {isVulgar && (
                              <span className="px-1.5 py-0.5 rounded-md bg-rose-500/30 border border-rose-400/60 text-[9px] font-extrabold text-rose-200 uppercase shrink-0">
                                Dilarang (Vulgar)
                              </span>
                            )}
                            {isRisky && (
                              <span className="px-1.5 py-0.5 rounded-md bg-amber-500/25 border border-amber-400/50 text-[9px] font-extrabold text-amber-200 uppercase shrink-0">
                                Peringatan {item.safety.extension}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-gray-400">
                            {(item.file.size / 1024).toFixed(1)} KB
                            {isVulgar
                              ? ' • Judul mencurigakan/vulgar (akan ditolak)'
                              : isRisky
                              ? ` • ${item.safety.categoryLabel}`
                              : ''}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveFile(idx)}
                        className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/15 hover:text-red-300 shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-400 hover:text-white hover:bg-white/5"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 px-6 py-2.5 bg-linear-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-bold rounded-xl shadow-[0_0_15px_rgba(0,195,255,0.4)] transition-all active:scale-95 disabled:opacity-50"
            >
              {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Posting {type}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}