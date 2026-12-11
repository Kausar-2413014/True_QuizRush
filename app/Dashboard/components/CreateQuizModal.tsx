'use client';

import React, { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { X, BookOpen, ClipboardCheck, Lock, ArrowRight } from 'lucide-react';
import { UserData } from './UserProfileCard';
import { SCHOOL_LEVEL_OPTIONS } from '@/app/lib/school-level';

interface CreateQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserData;
}

export default function CreateQuizModal({
  isOpen,
  onClose,
  user,
}: CreateQuizModalProps) {
  const router = useRouter();
  const isTeacher = user.role === 'Teacher' || user.role === 'Admin';

  const [quizType, setQuizType] = useState<'Latihan' | 'Ulangan'>('Latihan');
  const [title, setTitle] = useState<string>('');
  const [subject, setSubject] = useState<string>('');
  const [schoolLevel, setSchoolLevel] = useState<string>(
    user.schoolLevel || 'SMP'
  );

  if (!isOpen) return null;

  const handleSelectType = (type: 'Latihan' | 'Ulangan') => {
    if (type === 'Ulangan' && !isTeacher) return;
    setQuizType(type);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const finalType = isTeacher ? quizType : 'Latihan';

    const params = new URLSearchParams({
      title: title.trim(),
      subject: subject.trim(),
      level: schoolLevel,
      type: finalType,
    });

    onClose();
    router.push(`/Createquiz?${params.toString()}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="relative w-full max-w-lg bg-[#151c36] border-2 border-cyan-500/40 rounded-3xl p-6 md:p-8 shadow-[0_0_35px_rgba(0,195,255,0.35)] text-white">
        {/* Tombol Tutup */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-white/5 hover:bg-white/15 text-gray-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Modal */}
        <div className="mb-6">
          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 mb-2">
            Role: {user.role}
          </span>
          <h2 className="text-2xl font-bold tracking-tight">Buat Quiz Baru</h2>
          <p className="text-xs text-gray-400 mt-1">
            {isTeacher
              ? 'Pilih jenis kuis untuk evaluasi ulangan resmi atau latihan mandiri siswa.'
              : 'Sebagai Student, kamu dapat membuat Quiz Latihan untuk belajar mandiri atau bersama teman.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Pilihan Jenis Quiz */}
          <div>
            <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-2.5">
              Pilih Jenis Quiz
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Opsi 1: Quiz Latihan */}
              <button
                type="button"
                onClick={() => handleSelectType('Latihan')}
                className={`p-4 rounded-2xl border-2 text-left transition-all ${
                  quizType === 'Latihan'
                    ? 'bg-cyan-500/15 border-cyan-400 shadow-[0_0_15px_rgba(0,195,255,0.25)]'
                    : 'bg-[#0b1026]/80 border-gray-700/70 hover:border-cyan-500/40'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-300">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                    Tersedia
                  </span>
                </div>
                <h3 className="font-bold text-sm text-white">Quiz Latihan</h3>
                <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">
                  Mode santai untuk latihan soal, belajar mandiri, dan Power-Ups.
                </p>
              </button>

              {/* Opsi 2: Quiz Ulangan */}
              <button
                type="button"
                disabled={!isTeacher}
                onClick={() => handleSelectType('Ulangan')}
                className={`p-4 rounded-2xl border-2 text-left transition-all ${
                  !isTeacher
                    ? 'bg-[#0b1026]/40 border-gray-800 opacity-60 cursor-not-allowed'
                    : quizType === 'Ulangan'
                    ? 'bg-purple-500/20 border-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.3)]'
                    : 'bg-[#0b1026]/80 border-gray-700/70 hover:border-purple-500/40'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div
                    className={`p-2 rounded-xl ${
                      isTeacher
                        ? 'bg-purple-500/20 text-purple-300'
                        : 'bg-gray-800 text-gray-500'
                    }`}
                  >
                    <ClipboardCheck className="w-5 h-5" />
                  </div>
                  {isTeacher ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300">
                      Tersedia
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                      <Lock className="w-3 h-3" /> Teacher
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-sm text-white">Quiz Ulangan</h3>
                <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">
                  {isTeacher
                    ? 'Mode evaluasi resmi untuk ujian harian atau penilaian kelas.'
                    : 'Hanya akun Teacher yang dapat membuat Quiz Ulangan.'}
                </p>
              </button>
            </div>
          </div>

          {/* Input Judul Quiz */}
          <div>
            <label className="block text-xs font-bold text-gray-300 mb-1.5">
              Judul {quizType === 'Ulangan' ? 'Quiz Ulangan' : 'Quiz Latihan'}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                quizType === 'Ulangan'
                  ? 'Contoh: Ulangan Harian Bab 1 - Aljabar'
                  : 'Contoh: Latihan Soal Persiapan Ujian'
              }
              className="w-full px-4 py-3 bg-[#0b1026] border border-cyan-500/30 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 transition-all"
            />
          </div>

          {/* Mata Pelajaran & Jenjang */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-300 mb-1.5">
                Mata Pelajaran
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Contoh: Matematika / IPA"
                className="w-full px-4 py-3 bg-[#0b1026] border border-cyan-500/30 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-300 mb-1.5">
                Jenjang / Kategori
              </label>
              <select
                value={schoolLevel}
                onChange={(e) => setSchoolLevel(e.target.value)}
                className="w-full px-4 py-3 bg-[#0b1026] border border-cyan-500/30 rounded-xl text-sm text-white focus:outline-none focus:border-cyan-400 transition-all"
              >
                {SCHOOL_LEVEL_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.description}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Tombol Lanjut */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-2.5 bg-linear-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-bold rounded-xl shadow-[0_0_15px_rgba(0,195,255,0.4)] transition-all active:scale-95"
            >
              <span>Lanjut Buat Soal</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}