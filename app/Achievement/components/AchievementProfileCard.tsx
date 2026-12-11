'use client';

import React from 'react';
import Link from 'next/link';
import { Star, Sparkles, CircleDollarSign } from 'lucide-react';
import DeveloperBadge from '@/app/components/DeveloperBadge';
import UserAvatar from '@/app/components/UserAvatar';
import { formatSchoolLevel } from '@/app/lib/school-level';

export interface AchievementProfile {
  name: string;
  username: string;
  role: string;
  schoolLevel: string;
  avatarUrl?: string | null;
  coins: number;
  level: number;
  totalXp: number;
  currentLevelXp: number;
  xpPerLevel: number;
  ranks: {
    overall: string;
    yearly: string;
    quarterly: string;
    monthly: string;
  };
}

interface AchievementProfileCardProps {
  profile: AchievementProfile;
}

export default function AchievementProfileCard({
  profile,
}: AchievementProfileCardProps) {
  const isTeacher = profile.role === 'Teacher';
  const isAdmin = profile.role === 'Admin';
  const progressPercent = Math.min(
    100,
    Math.round((profile.currentLevelXp / profile.xpPerLevel) * 100)
  );

  return (
    <div className="bg-[#151c36]/90 backdrop-blur-md border border-cyan-500/30 rounded-3xl p-5 md:p-6 shadow-[0_0_25px_rgba(0,195,255,0.12)] flex flex-col justify-between h-full">
      <div>
        {/* Avatar & Identitas Tersinkronisasi */}
        <Link
          href="/Account"
          title="Buka Pengaturan Akun & Foto Profil"
          className="flex items-center gap-3.5 mb-4 group"
        >
          <UserAvatar
            avatarUrl={profile.avatarUrl}
            name={profile.name}
            size="lg"
            className="group-hover:brightness-110 transition-all"
          />

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <h2 className="text-lg font-extrabold text-white truncate group-hover:text-cyan-300 transition-colors">
                {profile.name}
              </h2>
              {isAdmin && <DeveloperBadge compact />}
            </div>
            <p className="text-xs text-cyan-400 font-mono truncate">
              @{profile.username}
            </p>
          </div>
        </Link>

        {/* Badge Role & Jenjang */}
        <div className="flex flex-wrap items-center gap-2 pb-5 border-b border-white/10">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold border ${
              isAdmin
                ? 'bg-purple-500/20 text-cyan-200 border-cyan-400/50'
                : isTeacher
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                : 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35'
            }`}
          >
            {isAdmin ? 'Admin Developer' : profile.role}
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-500/15 text-purple-200 border border-purple-500/35">
            Jenjang {formatSchoolLevel(profile.schoolLevel)}
          </span>
        </div>

        {/* 3 Kolom Statistik: Level, Total XP, Total Saldo */}
        <div className="grid grid-cols-3 gap-2 py-5 text-center">
          <div className="flex flex-col items-center">
            <div className="w-9 h-9 rounded-full bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center mb-1.5">
              <Star className="w-4 h-4 text-cyan-300" fill="currentColor" />
            </div>
            <span className="text-lg font-extrabold text-white">
              {profile.level}
            </span>
            <span className="text-[11px] text-gray-400 font-medium">Level</span>
          </div>

          <div className="flex flex-col items-center">
            <div className="w-9 h-9 rounded-full bg-purple-500/15 border border-purple-400/30 flex items-center justify-center mb-1.5">
              <Sparkles className="w-4 h-4 text-purple-300" />
            </div>
            <span className="text-lg font-extrabold text-white">
              {profile.totalXp}
            </span>
            <span className="text-[11px] text-gray-400 font-medium">
              Total XP
            </span>
          </div>

          <div className="flex flex-col items-center">
            <div className="w-9 h-9 rounded-full bg-amber-500/15 border border-amber-400/30 flex items-center justify-center mb-1.5">
              <CircleDollarSign className="w-4 h-4 text-amber-400" />
            </div>
            <span className="text-lg font-extrabold text-amber-300">
              {profile.coins}
            </span>
            <span className="text-[11px] text-gray-400 font-medium">
              Total Saldo
            </span>
          </div>
        </div>

        {/* Progress Bar XP to Next Level */}
        <div className="pb-6 border-b border-white/10">
          <div className="w-full h-3 bg-[#0b1026] rounded-full overflow-hidden border border-cyan-500/25 p-0.5">
            <div
              className="h-full rounded-full bg-linear-to-r from-cyan-400 via-blue-500 to-purple-500 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="flex items-center justify-between mt-2 text-xs">
            <span className="text-gray-400 font-medium">
              XP menuju Level {profile.level + 1}
            </span>
            <span className="text-cyan-300 font-bold">
              {profile.currentLevelXp}/{profile.xpPerLevel}
            </span>
          </div>
        </div>
      </div>

      {/* Daftar Peringkat (Rankings) */}
      <div className="pt-5 space-y-3.5 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-gray-400 font-medium">Overall rank</span>
          <span className="text-sm font-extrabold text-gray-300">
            {profile.ranks.overall}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-gray-400 font-medium">Yearly rank</span>
          <span className="text-sm font-extrabold text-gray-300">
            {profile.ranks.yearly}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-gray-400 font-medium">Quarterly rank</span>
          <span className="text-sm font-extrabold text-gray-300">
            {profile.ranks.quarterly}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-gray-400 font-medium">Monthly rank</span>
          <span className="text-sm font-extrabold text-gray-300">
            {profile.ranks.monthly}
          </span>
        </div>
      </div>
    </div>
  );
}
