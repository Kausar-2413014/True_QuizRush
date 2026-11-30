'use client';

import React, { useState } from 'react';
import { Gamepad2 } from 'lucide-react';

export default function GameCodeInput() {
  const [code, setCode] = useState('');

  return (
    <div className="bg-[#151c36]/80 backdrop-blur-sm border border-cyan-500/30 rounded-2xl p-6 flex flex-col md:flex-row items-center gap-4 h-full shadow-[0_0_20px_rgba(0,0,0,0.3)]">
      <div className="flex-1 w-full relative">
        <Gamepad2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-cyan-400" />
        <input 
          type="text" 
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} // Hanya angka
          placeholder="Masukkan kode game (hanya angka)" 
          className="w-full pl-12 pr-4 py-4 bg-[#0b1026] border-2 border-[#2a3766] rounded-xl text-lg text-white placeholder-gray-500 font-bold focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_15px_rgba(0,195,255,0.3)] transition-all"
        />
      </div>
      <button className="w-full md:w-auto px-8 py-4 bg-[#8b5cf6] hover:bg-[#7c3aed] text-white font-bold rounded-xl text-lg shadow-[0_0_15px_rgba(139,92,246,0.5)] transition-all active:scale-95">
        Gabung
      </button>
    </div>
  );
}