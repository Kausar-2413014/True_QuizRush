'use client';

import React, { useState } from 'react';
import { Coins, Flame, GraduationCap, ShieldCheck, UserCheck } from 'lucide-react';

export interface UserData {
  name: string;
  username: string;
  schoolLevel: string;
  role: string;
}

interface UserProfileCardProps {
  user: UserData;
}

export default function UserProfileCard({ user }: UserProfileCardProps) {
  const [coins, setCoins] = useState<number>(750);
  const [claimed, setClaimed] = useState<boolean>(false);

  const handleClaimCoins = () => {
    if (!claimed) {
      setCoins((prev) => prev + 500);
      setClaimed(true);
    }
  };

  const isTeacher = user.role === 'Teacher';

  return (
    <div className="relative overflow-hidden bg-linear-to-br from-[#2a1b4d] to-[#151c36] border border-purple-500/40 rounded-2xl p-5 h-full shadow-[0_0_25px_rgba(139,92,246,0.25)] flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-4">
          {/* Avatar */}
          <div className="w-16 h-16 shrink-0 rounded-xl bg-linear-to-tr from-cyan-400 to-purple-500 p-0.5 shadow-lg">
            <div className="w-full h-full bg-[#0b1026] rounded-[10px] flex items-center justify-center">
              <Flame className="w-8 h-8 text-orange-400" />
            </div>
          </div>
          
          <div className="overflow-hidden">
            <p className="text-gray-400 text-xs font-medium">Halo,</p>
            <h2 className="text-lg font-bold text-white tracking-wide truncate" title={user.name}>
              {user.name}
            </h2>
            <p className="text-xs text-cyan-300/80 font-mono truncate">@{user.username}</p>
          </div>
        </div>

        {/* Badge Role & Jenjang Sekolah */}
        <div className="mt-4 flex flex-wrap gap-2">
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
            isTeacher 
              ? 'bg-amber-500/15 text-amber-300 border-amber-500/40' 
              : 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40'
          }`}>
            {isTeacher ? <ShieldCheck className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
            {user.role}
          </span>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-500/20 text-purple-200 border border-purple-500/40">
            <GraduationCap className="w-3.5 h-3.5" />
            Jenjang {user.schoolLevel}
          </span>
        </div>
      </div>

      {/* Bagian Koin */}
      <div className="mt-5 pt-3 border-t border-white/10 flex flex-col gap-2">
        <button 
          onClick={handleClaimCoins}
          disabled={claimed}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg font-bold text-xs transition-all ${
            claimed 
              ? 'bg-gray-800/60 text-gray-500 border border-gray-700 cursor-not-allowed' 
              : 'bg-[#ffb800]/15 border border-[#ffb800]/40 text-[#ffcf40] hover:bg-[#ffb800]/25 active:scale-[0.98]'
          }`}
        >
          <span className="flex items-center gap-2">
            <Coins className="w-4 h-4" /> 
            {claimed ? 'Koin Harian Diklaim' : 'Klaim Koin Harian +500'}
          </span>
        </button>

        <div className="flex items-center justify-between px-2 pt-1 text-gray-300 font-semibold text-sm">
          <span className="text-xs text-gray-400">Total Saldo:</span>
          <span className="flex items-center gap-1.5 text-[#ffb800] font-bold">
            <Coins className="w-4 h-4" /> {coins} Koin
          </span>
        </div>
      </div>
    </div>
  );
}