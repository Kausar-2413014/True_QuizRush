'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Code2,
  Gamepad2,
  GraduationCap,
  Rocket,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import Background from '@/app/Login/components/Background';
import DashboardNavbar from '@/app/Dashboard/components/DashboardNavbar';
import CreateQuizModal from '@/app/Dashboard/components/CreateQuizModal';
import { UserData } from '@/app/Dashboard/components/UserProfileCard';
import DeveloperBadge from '@/app/components/DeveloperBadge';
import { resolveAvatarUrl } from '@/app/lib/avatars';
import { apiClient } from '@/app/lib/api-client';

interface LiveDeveloperProfile {
  username: string;
  name: string;
  role: string;
  avatarUrl?: string | null;
}

interface DeveloperCardItem {
  key: 'kausar' | 'sam';
  username: string;
  name: string;
  roleTitle: string;
  program: string;
  university: string;
  fallbackAvatar: string;
  responsibilities: React.ReactNode;
}

const DEVELOPER_CARDS: DeveloperCardItem[] = [
  {
    key: 'kausar',
    username: 'Admin Kausar',
    name: 'Muhammad Kausar',
    roleTitle: 'Full-stack Developer',
    program: 'Mahasiswa - Sistem Informasi',
    university: 'Universitas Mulia Balikpapan',
    fallbackAvatar: '/avatars/wizard.svg',
    responsibilities: (
      <>
        Menginisiasi{' '}
        <span className="text-cyan-300 font-semibold">Ide Pengembangan</span>{' '}
        platform QuizRush, menangani{' '}
        <span className="text-cyan-300 font-semibold">
          Migrasi &amp; Struktur Database
        </span>
        , membangun seluruh arsitektur{' '}
        <span className="text-cyan-300 font-semibold">Backend</span> (API,
        autentikasi, keamanan &amp; sistem inti), serta merancang{' '}
        <span className="text-cyan-300 font-semibold">Ide Fitur Kelas</span>{' '}
        untuk pengelolaan materi, tugas, dan ulangan digital.
      </>
    ),
  },
  {
    key: 'sam',
    username: 'Admin Sam',
    name: 'Samuel Georgiou',
    roleTitle: 'UI/UX & Front-end Developer',
    program: 'Mahasiswa - Sistem Informasi',
    university: 'Universitas Mulia Balikpapan',
    fallbackAvatar: '/avatars/alien.svg',
    responsibilities: (
      <>
        Merancang{' '}
        <span className="text-purple-300 font-semibold">Desain UI/UX</span>{' '}
        serta mengembangkan antarmuka{' '}
        <span className="text-purple-300 font-semibold">Front-end</span>{' '}
        QuizRush yang modern dan interaktif. Bertanggung jawab atas{' '}
        <span className="text-purple-300 font-semibold">Desain Logo</span>{' '}
        identitas visual QuizRush serta mengembangkan{' '}
        <span className="text-purple-300 font-semibold">Ide Fitur Quiz</span>{' '}
        (mode latihan, ulangan, tantangan, dan pengalaman bermain).
      </>
    ),
  },
];

export default function CreditPage() {
  const [user, setUser] = useState<UserData | null>(null);
  const [liveDevelopers, setLiveDevelopers] = useState<LiveDeveloperProfile[]>(
    [],
  );
  const [isQuizModalOpen, setIsQuizModalOpen] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    const loadCreditData = async () => {
      const [meRes, devRes] = await Promise.allSettled([
        apiClient.getCurrentUser(),
        apiClient.getDevelopers(),
      ]);
      if (!active) return;

      if (meRes.status === 'fulfilled' && meRes.value) {
        setUser(meRes.value as UserData);
      }
      if (devRes.status === 'fulfilled' && Array.isArray(devRes.value?.developers)) {
        setLiveDevelopers(devRes.value.developers as LiveDeveloperProfile[]);
      }
    };
    void loadCreditData();
    return () => {
      active = false;
    };
  }, []);

  const getDeveloperLiveInfo = (card: DeveloperCardItem) => {
    const matched = liveDevelopers.find(
      (d) => d.username.toLowerCase() === card.username.toLowerCase(),
    );
    const resolvedAvatar =
      resolveAvatarUrl(matched?.avatarUrl) || card.fallbackAvatar;
    return {
      displayName: matched?.name || card.name,
      username: matched?.username || card.username,
      avatarSrc: resolvedAvatar,
    };
  };

  return (
    <div className="relative min-h-screen w-full bg-[#0b1026] text-white overflow-x-hidden flex flex-col">
      {/* Animasi Background Cosmic QuizRush */}
      <Background />

      {/* Floating Decorative Icons (Mengikuti Struktur Template) */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <Gamepad2 className="hidden md:block fixed top-[22%] left-[4%] w-20 h-20 text-cyan-400/10 animate-pulse" />
        <Trophy className="hidden md:block fixed top-[54%] left-[6%] w-16 h-16 text-purple-400/10 animate-bounce [animation-duration:6s]" />
        <GraduationCap className="hidden md:block fixed bottom-[14%] left-[4%] w-16 h-16 text-amber-400/10 animate-pulse" />
        <Rocket className="hidden md:block fixed top-[26%] right-[5%] w-20 h-20 text-amber-400/10 animate-bounce [animation-duration:7s]" />
        <Code2 className="hidden md:block fixed top-[58%] right-[4%] w-20 h-20 text-cyan-400/10 animate-pulse" />
        <Sparkles className="hidden md:block fixed bottom-[12%] right-[7%] w-16 h-16 text-purple-400/10 animate-bounce [animation-duration:5s]" />
      </div>

      {/* Navbar */}
      <div className="relative z-20">
        <DashboardNavbar
          role={user?.role}
          onOpenCreateQuiz={() => setIsQuizModalOpen(true)}
        />
      </div>

      {/* Konten Utama */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-5 md:px-10 pt-8 pb-14 flex flex-col items-center">
        {/* Tombol Kembali Ringkas */}
        <div className="w-full flex justify-start mb-4">
          <Link
            href="/Dashboard"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#151c36]/85 hover:bg-[#1e2952] border border-cyan-400/35 text-cyan-300 text-xs font-bold transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>

        {/* JUDUL UTAMA */}
        <section className="text-center mb-14 pt-2 max-w-3xl mx-auto">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 text-[11px] font-black uppercase tracking-widest mb-4">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Credits &amp; About QuizRush
          </span>
          <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight uppercase mb-4">
            TENTANG{' '}
            <span className="bg-linear-to-r from-cyan-400 via-sky-300 to-purple-400 bg-clip-text text-transparent">
              QUIZRUSH
            </span>
          </h1>
          <p className="text-gray-300 text-base md:text-lg leading-relaxed">
            Kenali lebih dekat platform kuis edukasi digital berbasis gamifikasi
            yang dirancang khusus untuk membuat proses belajar, latihan soal,
            dan ulangan kelas semakin seru dan terukur.
          </p>
        </section>

        {/* SECTION 1: KISAH KAMI (7 COLS) + VISI UTAMA (5 COLS) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-7 w-full mb-16 items-stretch">
          <div className="lg:col-span-7 bg-[#151c36]/90 backdrop-blur-md border border-cyan-500/30 hover:border-cyan-400/55 p-7 md:p-8 rounded-3xl relative overflow-hidden shadow-[0_0_30px_rgba(34,211,238,0.1)] transition-all duration-300 hover:-translate-y-1">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-cyan-400/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10">
              <h2 className="text-2xl font-black text-cyan-300 uppercase tracking-tight mb-5 flex items-center gap-3">
                <span className="w-10 h-10 rounded-2xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center">
                  <Rocket className="w-5 h-5 text-cyan-300" />
                </span>
                <span>KISAH KAMI</span>
              </h2>
              <p className="text-gray-200 leading-relaxed text-sm md:text-base mb-4">
                <strong>QuizRush</strong> lahir sebagai solusi inovatif untuk
                menghadirkan suasana belajar yang lebih hidup, kompetitif, dan
                menyenangkan di lingkungan sekolah maupun belajar mandiri. Kami
                percaya bahwa evaluasi pembelajaran tidak harus terasa kaku atau
                membosankan.
              </p>
              <p className="text-gray-400 leading-relaxed text-sm">
                Melalui integrasi mode{' '}
                <span className="text-cyan-300 font-semibold">
                  Quiz Latihan &amp; Ulangan
                </span>
                ,{' '}
                <span className="text-purple-300 font-semibold">
                  Tantangan Harian Dinamis
                </span>
                ,{' '}
                <span className="text-emerald-300 font-semibold">
                  Ruang Kelas Digital
                </span>
                , pelacakan analitik{' '}
                <span className="text-amber-300 font-semibold">
                  My Progress
                </span>
                , serta{' '}
                <span className="text-cyan-300 font-semibold">
                  QuizRush Shop
                </span>
                , platform ini menyatukan pembelajaran interaktif yang intuitif,
                cepat, dan akurat bagi guru maupun siswa.
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 bg-linear-to-br from-[#1b224a]/95 via-[#151c36]/95 to-[#1f1642]/95 border-2 border-cyan-400/60 rounded-3xl p-7 md:p-8 flex flex-col justify-center shadow-[0_0_28px_rgba(34,211,238,0.16)] transition-all duration-300 hover:-translate-y-1">
            <h2 className="text-2xl font-black text-white uppercase tracking-tight mb-5 flex items-center gap-3">
              <span className="w-10 h-10 rounded-2xl bg-purple-500/25 border border-purple-400/50 flex items-center justify-center">
                <Target className="w-5 h-5 text-purple-300" />
              </span>
              <span>VISI UTAMA</span>
            </h2>
            <p className="text-gray-200 leading-relaxed text-base italic border-l-4 border-cyan-400 pl-5 py-1">
              &ldquo;Menjadi ekosistem pembelajaran interaktif dan gamifikasi
              edukasi nomor satu yang memberdayakan guru serta siswa untuk
              berkembang secara seru, konsisten, dan terukur.&rdquo;
            </p>
          </div>
        </section>

        {/* SECTION 2: TIM PENGEMBANG */}
        <section className="w-full mb-16 pt-2">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-widest pb-3 border-b border-cyan-500/30 inline-block px-6">
              TIM{' '}
              <span className="text-cyan-300">PENGEMBANG</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 w-full">
            {DEVELOPER_CARDS.map((dev) => {
              const live = getDeveloperLiveInfo(dev);
              const isKausar = dev.key === 'kausar';

              return (
                <div
                  key={dev.key}
                  className="bg-[#151c36]/92 backdrop-blur-md border border-cyan-500/30 hover:border-cyan-400/70 p-7 md:p-8 rounded-3xl flex flex-col sm:flex-row gap-6 items-center sm:items-start group transition-all duration-300 hover:-translate-y-1 shadow-[0_0_28px_rgba(15,23,42,0.5)] hover:shadow-[0_0_32px_rgba(34,211,238,0.2)]"
                >
                  {/* Foto / Avatar Developer */}
                  <div className="relative shrink-0">
                    <div
                      className={`w-30 h-30 sm:w-32 sm:h-32 rounded-full p-1 bg-linear-to-tr ${
                        isKausar
                          ? 'from-cyan-400 via-blue-500 to-purple-500'
                          : 'from-purple-500 via-fuchsia-500 to-cyan-400'
                      } shadow-[0_0_24px_rgba(34,211,238,0.35)] group-hover:scale-105 transition-transform duration-300`}
                    >
                      <div className="w-full h-full rounded-full bg-[#0b1026] overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={live.avatarSrc}
                          alt={`Foto ${live.displayName}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Detail Profil Developer */}
                  <div className="flex flex-col text-center sm:text-left min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
                      <h3 className="text-xl font-black text-white group-hover:text-cyan-300 transition-colors">
                        {live.displayName}
                      </h3>
                      <DeveloperBadge />
                    </div>

                    <p className="text-xs font-mono text-cyan-300/80 mb-2.5">
                      @{live.username}
                    </p>

                    <span
                      className={`font-extrabold tracking-wider text-[11px] uppercase mb-3 px-3 py-1 rounded-full border inline-block self-center sm:self-start ${
                        isKausar
                          ? 'bg-cyan-500/15 text-cyan-300 border-cyan-400/40'
                          : 'bg-purple-500/20 text-purple-200 border-purple-400/40'
                      }`}
                    >
                      {dev.roleTitle}
                    </span>

                    <div className="mb-4 pb-3 border-b border-white/10">
                      <span className="text-sm font-bold text-gray-100 block">
                        {dev.program}
                      </span>
                      <p className="text-gray-400 text-xs mt-0.5">
                        {dev.university}
                      </p>
                    </div>

                    <div className="text-gray-300 text-sm leading-relaxed text-justify sm:text-left">
                      <span className="font-bold text-white text-xs uppercase tracking-wider block mb-1.5">
                        Tanggung Jawab Utama:
                      </span>
                      {dev.responsibilities}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION 3: CREDIT FOOTER */}
        <footer className="flex flex-col items-center gap-4 border-t border-white/10 pt-10 w-full mt-auto">
          <p className="text-center text-gray-400 text-sm font-medium tracking-wide">
            &copy; 2026 QuizRush. Dibuat dengan dedikasi untuk Proyek Sistem
            Informasi — Universitas Mulia Balikpapan.
          </p>
        </footer>
      </main>

      {user && (
        <CreateQuizModal
          isOpen={isQuizModalOpen}
          onClose={() => setIsQuizModalOpen(false)}
          user={user}
        />
      )}
    </div>
  );
}
