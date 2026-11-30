'use client';

import React, { useState, useEffect, FormEvent } from 'react';
import { X, BookOpen, ClipboardList, FileCheck2, Megaphone, Loader2 } from 'lucide-react';
import { ContentType, ClassContentItem } from '@/app/api/classes/[id]/route';

interface CreateClassContentModalProps {
  isOpen: boolean;
  initialType: ContentType;
  isTeacher: boolean;
  classId: string;
  onClose: () => void;
  onCreated: (newItem: ClassContentItem) => void;
}

export default function CreateClassContentModal({
  isOpen,
  initialType,
  isTeacher,
  classId,
  onClose,
  onCreated,
}: CreateClassContentModalProps) {
  const [type, setType] = useState<ContentType>(isTeacher ? initialType : 'Pengumuman');
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [dueDate, setDueDate] = useState<string>('');
  const [attachmentNote, setAttachmentNote] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);

  useEffect(() => {
    setType(isTeacher ? initialType : 'Pengumuman');
  }, [initialType, isTeacher, isOpen]);

  if (!isOpen) return null;

  const availableTypes: ContentType[] = isTeacher
    ? ['Materi', 'Tugas', 'Ulangan', 'Pengumuman']
    : ['Pengumuman'];

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const finalType: ContentType = isTeacher ? type : 'Pengumuman';

      const res = await fetch(`/api/classes/${classId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: finalType,
          title,
          description,
          dueDate: finalType === 'Tugas' || finalType === 'Ulangan' ? dueDate : undefined,
          attachmentNote,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setTitle('');
        setDescription('');
        setDueDate('');
        setAttachmentNote('');
        onCreated(data.item);
        onClose();
      } else {
        alert(data.error || 'Gagal menyimpan konten');
      }
    } catch (error) {
      console.error('Error creating class content:', error);
      alert('Terjadi kesalahan saat menghubungi server.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="relative w-full max-w-lg bg-[#151c36] border-2 border-cyan-500/40 rounded-3xl p-6 md:p-7 shadow-[0_0_35px_rgba(0,195,255,0.35)] text-white">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-white/5 hover:bg-white/15 text-gray-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-5">
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 mb-1.5">
            {isTeacher ? 'Panel Pengajar (Teacher)' : 'Forum Kelas (Student)'}
          </span>
          <h2 className="text-xl font-bold">
            {type === 'Pengumuman' ? 'Tulis Pengumuman Baru' : `Buat ${type} Baru`}
          </h2>
        </div>

        {/* Pilihan Kategori (Khusus Teacher bisa pilih Materi, Tugas, Ulangan, Pengumuman) */}
        {isTeacher && (
          <div className="grid grid-cols-4 gap-2 mb-5">
            {availableTypes.map((itemType) => {
              const isSelected = type === itemType;
              return (
                <button
                  key={itemType}
                  type="button"
                  onClick={() => setType(itemType)}
                  className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl border text-xs font-bold transition-all ${
                    isSelected
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_12px_rgba(0,195,255,0.25)]'
                      : 'bg-[#0b1026]/70 border-gray-700 text-gray-400 hover:text-white'
                  }`}
                >
                  {itemType === 'Materi' && <BookOpen className="w-4 h-4" />}
                  {itemType === 'Tugas' && <ClipboardList className="w-4 h-4" />}
                  {itemType === 'Ulangan' && <FileCheck2 className="w-4 h-4" />}
                  {itemType === 'Pengumuman' && <Megaphone className="w-4 h-4" />}
                  <span>{itemType}</span>
                </button>
              );
            })}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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
              {type === 'Pengumuman' ? 'Isi Pengumuman untuk Kelas' : 'Deskripsi / Petunjuk'}
            </label>
            <textarea
              rows={4}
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

          {(type === 'Tugas' || type === 'Ulangan') && (
            <div>
              <label className="block text-xs font-bold text-gray-300 mb-1.5">
                Tenggat Waktu (Opsional)
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#0b1026] border border-cyan-500/30 rounded-xl text-sm text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-gray-300 mb-1.5">
              Tautan Referensi / Kode Quiz (Opsional)
            </label>
            <input
              type="text"
              value={attachmentNote}
              onChange={(e) => setAttachmentNote(e.target.value)}
              placeholder="Contoh: Link materi atau Kode Quiz Game"
              className="w-full px-4 py-2.5 bg-[#0b1026] border border-cyan-500/30 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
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