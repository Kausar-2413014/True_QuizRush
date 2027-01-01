'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Rocket,
  Sparkles,
  Target,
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
        <span className="text-[#112A46] font-bold">Ide Pengembangan</span>{' '}
        platform QuizRush, menangani{' '}
        <span className="text-[#112A46] font-bold">
          Migrasi &amp; Struktur Database
        </span>
        , membangun seluruh arsitektur{' '}
        <span className="text-[#112A46] font-bold">Backend</span> (API,
        autentikasi, keamanan &amp; sistem inti), serta merancang{' '}
        <span className="text-[#112A46] font-bold">Ide Fitur Kelas</span>{' '}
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
        <span className="text-[#112A46] font-bold">Desain UI/UX</span>{' '}
        serta mengembangkan antarmuka{' '}
        <span className="text-[#112A46] font-bold">Front-end</span>{' '}
        QuizRush yang modern dan interaktif. Bertanggung jawab atas{' '}
        <span className="text-[#112A46] font-bold">Desain Logo</span>{' '}
        identitas visual QuizRush serta mengembangkan{' '}
        <span className="text-[#112A46] font-bold">Ide Fitur Quiz</span>{' '}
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
    <div className="relative min-h-screen w-full bg-[#112A46] text-[#F2F6FB] overflow-x-hidden flex flex-col">
      {/* Animasi Background Cosmic QuizRush */}
      <Background />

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
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1B3B5A] hover:bg-[#34506D] border border-[#557392] text-[#F2F6FB] text-xs font-bold transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>

        {/* JUDUL UTAMA */}
        <section className="text-center mb-14 pt-2 max-w-3xl mx-auto">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#1B3B5A] border border-[#557392] text-[#E1E8F0] text-[11px] font-bold uppercase tracking-widest mb-4">
            <Sparkles className="w-3.5 h-3.5 text-[#C4D2E1]" />
            Credits &amp; About QuizRush
          </span>
          <h1 className="font-heading text-4xl md:text-5xl font-bold text-[#F2F6FB] tracking-tight uppercase mb-4">
            TENTANG <span className="text-[#C4D2E1]">QUIZRUSH</span>
          </h1>
          <p className="text-[#C4D2E1] text-base md:text-lg leading-relaxed">
            Kenali lebih dekat platform kuis edukasi digital berbasis gamifikasi
            yang dirancang khusus untuk membuat proses belajar, latihan soal,
            dan ulangan kelas semakin seru dan terukur.
          </p>
        </section>

        {/* SECTION 1: KISAH KAMI (7 COLS) + VISI UTAMA (5 COLS) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-7 w-full mb-16 items-stretch">
          <div className="lg:col-span-7 qr-card p-7 md:p-8 rounded-2xl relative overflow-hidden transition-colors duration-200">
            <div className="relative z-10">
              <h2 className="font-heading text-2xl font-bold text-[#0A1B2E] uppercase tracking-tight mb-5 flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] flex items-center justify-center">
                  <Rocket className="w-5 h-5 text-[#112A46]" />
                </span>
                <span>KISAH KAMI</span>
              </h2>
              <p className="text-[#0A1B2E] leading-relaxed text-sm md:text-base mb-4">
                <strong>QuizRush</strong> lahir sebagai solusi inovatif untuk
                menghadirkan suasana belajar yang lebih hidup, kompetitif, dan
                menyenangkan di lingkungan sekolah maupun belajar mandiri. Kami
                percaya bahwa evaluasi pembelajaran tidak harus terasa kaku atau
                membosankan.
              </p>
              <p className="text-[#34506D] leading-relaxed text-sm">
                Melalui integrasi mode{' '}
                <span className="text-[#112A46] font-bold">
                  Quiz Latihan &amp; Ulangan
                </span>
                ,{' '}
                <span className="text-[#112A46] font-bold">
                  Tantangan Harian Dinamis
                </span>
                ,{' '}
                <span className="text-[#112A46] font-bold">
                  Ruang Kelas Digital
                </span>
                , pelacakan analitik{' '}
                <span className="text-[#112A46] font-bold">
                  My Progress
                </span>
                , serta{' '}
                <span className="text-[#112A46] font-bold">
                  QuizRush Shop
                </span>
                , platform ini menyatukan pembelajaran interaktif yang intuitif,
                cepat, dan akurat bagi guru maupun siswa.
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 qr-card p-7 md:p-8 rounded-2xl flex flex-col justify-center transition-colors duration-200">
            <h2 className="font-heading text-2xl font-bold text-[#0A1B2E] uppercase tracking-tight mb-5 flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] flex items-center justify-center">
                <Target className="w-5 h-5 text-[#112A46]" />
              </span>
              <span>VISI UTAMA</span>
            </h2>
            <p className="text-[#34506D] leading-relaxed text-base italic border-l-4 border-[#557392] pl-5 py-1">
              &ldquo;Menjadi ekosistem pembelajaran interaktif dan gamifikasi
              edukasi nomor satu yang memberdayakan guru serta siswa untuk
              berkembang secara seru, konsisten, dan terukur.&rdquo;
            </p>
          </div>
        </section>

        {/* SECTION 2: TIM PENGEMBANG */}
        <section className="w-full mb-16 pt-2">
          <div className="text-center mb-10">
            <h2 className="font-heading text-2xl md:text-3xl font-bold text-[#F2F6FB] uppercase tracking-widest pb-3 border-b border-[#557392] inline-block px-6">
              TIM <span className="text-[#C4D2E1]">PENGEMBANG</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 w-full">
            {DEVELOPER_CARDS.map((dev) => {
              const live = getDeveloperLiveInfo(dev);

              return (
                <div
                  key={dev.key}
                  className="qr-card hover:border-[#557392] p-7 md:p-8 rounded-2xl flex flex-col sm:flex-row gap-6 items-center sm:items-start group transition-colors duration-200"
                >
                  {/* Foto / Avatar Developer */}
                  <div className="relative shrink-0">
                    <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full p-1 border-2 border-[#557392] bg-[#E1E8F0] group-hover:scale-105 transition-transform duration-300">
                      <div className="w-full h-full rounded-full bg-[#112A46] overflow-hidden">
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
                      <h3 className="font-heading text-xl font-bold text-[#0A1B2E] group-hover:text-[#557392] transition-colors">
                        {live.displayName}
                      </h3>
                      <DeveloperBadge />
                    </div>

                    <p className="text-xs font-mono text-[#557392] mb-2.5">
                      @{live.username}
                    </p>

                    <span className="font-bold tracking-wider text-[11px] uppercase mb-3 px-3 py-1 rounded-full border inline-block self-center sm:self-start bg-[#E1E8F0] text-[#112A46] border-[#C4D2E1]">
                      {dev.roleTitle}
                    </span>

                    <div className="mb-4 pb-3 border-b border-[#C4D2E1]">
                      <span className="text-sm font-bold text-[#0A1B2E] block">
                        {dev.program}
                      </span>
                      <p className="text-[#557392] text-xs mt-0.5">
                        {dev.university}
                      </p>
                    </div>

                    <div className="text-[#34506D] text-sm leading-relaxed text-justify sm:text-left">
                      <span className="font-bold text-[#0A1B2E] text-xs uppercase tracking-wider block mb-1.5">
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
        <footer className="flex flex-col items-center gap-4 border-t border-[#34506D] pt-10 w-full mt-auto">
          <p className="text-center text-[#C4D2E1] text-sm font-medium tracking-wide">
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
