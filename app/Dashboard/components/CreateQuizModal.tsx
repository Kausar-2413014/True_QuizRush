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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A1B2E]/80 backdrop-blur-sm">
      <div className="relative w-full max-w-lg bg-[#F2F6FB] border border-[#C4D2E1] rounded-2xl p-6 md:p-8 shadow-2xl shadow-[#0A1B2E]/50 text-[#0A1B2E]">
        {/* Tombol Tutup */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-[#E1E8F0] hover:bg-[#C4D2E1] text-[#34506D] hover:text-[#0A1B2E] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Modal */}
        <div className="mb-6">
          <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-[#E1E8F0] text-[#112A46] border border-[#C4D2E1] mb-2">
            Role: {user.role}
          </span>
          <h2 className="font-heading text-2xl font-bold text-[#0A1B2E]">Buat Quiz Baru</h2>
          <p className="text-xs text-[#557392] mt-1">
            {isTeacher
              ? 'Pilih jenis kuis untuk evaluasi ulangan resmi atau latihan mandiri siswa.'
              : 'Sebagai Student, kamu dapat membuat Quiz Latihan untuk belajar mandiri atau bersama teman.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Pilihan Jenis Quiz */}
          <div>
            <label className="block text-xs font-semibold text-[#112A46] mb-2.5">
              Pilih Jenis Quiz
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Opsi 1: Quiz Latihan */}
              <button
                type="button"
                onClick={() => handleSelectType('Latihan')}
                className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                  quizType === 'Latihan'
                    ? 'bg-[#557392] border-[#34506D] text-[#F2F6FB]'
                    : 'bg-[#FFFFFF] border-[#C4D2E1] hover:border-[#7A8CA6] text-[#0A1B2E]'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div
                    className={`p-2 rounded-lg ${
                      quizType === 'Latihan'
                        ? 'bg-[#112A46] text-[#F2F6FB]'
                        : 'bg-[#E1E8F0] text-[#34506D]'
                    }`}
                  >
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                      quizType === 'Latihan'
                        ? 'bg-[#112A46]/60 text-[#F2F6FB]'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}
                  >
                    Tersedia
                  </span>
                </div>
                <h3 className="font-semibold text-sm">Quiz Latihan</h3>
                <p
                  className={`text-[11px] mt-1 leading-relaxed ${
                    quizType === 'Latihan' ? 'text-[#E1E8F0]' : 'text-[#557392]'
                  }`}
                >
                  Mode santai untuk latihan soal, belajar mandiri, dan Power-Ups.
                </p>
              </button>

              {/* Opsi 2: Quiz Ulangan */}
              <button
                type="button"
                disabled={!isTeacher}
                onClick={() => handleSelectType('Ulangan')}
                className={`p-4 rounded-xl border text-left transition-colors ${
                  !isTeacher
                    ? 'bg-[#E1E8F0]/60 border-[#C4D2E1] opacity-60 cursor-not-allowed text-[#557392]'
                    : quizType === 'Ulangan'
                    ? 'bg-[#112A46] border-[#0A1B2E] text-[#F2F6FB] cursor-pointer'
                    : 'bg-[#FFFFFF] border-[#C4D2E1] hover:border-[#7A8CA6] text-[#0A1B2E] cursor-pointer'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div
                    className={`p-2 rounded-lg ${
                      quizType === 'Ulangan' && isTeacher
                        ? 'bg-[#557392] text-[#F2F6FB]'
                        : isTeacher
                        ? 'bg-[#E1E8F0] text-[#34506D]'
                        : 'bg-[#C4D2E1]/60 text-[#557392]'
                    }`}
                  >
                    <ClipboardCheck className="w-5 h-5" />
                  </div>
                  {isTeacher ? (
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                        quizType === 'Ulangan'
                          ? 'bg-[#557392] text-[#F2F6FB]'
                          : 'bg-[#E1E8F0] text-[#112A46]'
                      }`}
                    >
                      Tersedia
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-300">
                      <Lock className="w-3 h-3" /> Teacher
                    </span>
                  )}
                </div>
                <h3 className="font-semibold text-sm">Quiz Ulangan</h3>
                <p
                  className={`text-[11px] mt-1 leading-relaxed ${
                    quizType === 'Ulangan' && isTeacher ? 'text-[#E1E8F0]' : 'text-[#557392]'
                  }`}
                >
                  {isTeacher
                    ? 'Mode evaluasi resmi untuk ujian harian atau penilaian kelas.'
                    : 'Hanya akun Teacher yang dapat membuat Quiz Ulangan.'}
                </p>
              </button>
            </div>
          </div>

          {/* Input Judul Quiz */}
          <div>
            <label className="block text-xs font-semibold text-[#112A46] mb-1.5">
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
              className="w-full px-4 py-3 bg-[#FFFFFF] border border-[#C4D2E1] rounded-xl text-sm text-[#0A1B2E] placeholder-[#7A8CA6] focus:outline-none focus:border-[#557392] transition-colors"
            />
          </div>

          {/* Mata Pelajaran & Jenjang */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#112A46] mb-1.5">
                Mata Pelajaran
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Contoh: Matematika / IPA"
                className="w-full px-4 py-3 bg-[#FFFFFF] border border-[#C4D2E1] rounded-xl text-sm text-[#0A1B2E] placeholder-[#7A8CA6] focus:outline-none focus:border-[#557392] transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#112A46] mb-1.5">
                Jenjang / Kategori
              </label>
              <select
                value={schoolLevel}
                onChange={(e) => setSchoolLevel(e.target.value)}
                className="w-full px-4 py-3 bg-[#FFFFFF] border border-[#C4D2E1] rounded-xl text-sm text-[#0A1B2E] focus:outline-none focus:border-[#557392] transition-colors"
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
              className="px-5 py-2.5 rounded-xl text-xs font-semibold text-[#557392] hover:text-[#0A1B2E] hover:bg-[#E1E8F0] transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="qr-btn-cyan flex items-center gap-2 px-6 py-2.5 text-xs font-bold rounded-xl cursor-pointer"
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