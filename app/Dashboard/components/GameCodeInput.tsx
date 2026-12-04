'use client';

import React, { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Gamepad2, Loader2, AlertCircle } from 'lucide-react';
import { apiClient } from '@/app/lib/api-client';

export default function GameCodeInput() {
  const router = useRouter();
  const [code, setCode] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleJoinQuiz = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleaned = code.trim();

    if (!cleaned) {
      setErrorMsg('Masukkan kode quiz angka terlebih dahulu.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const data = await apiClient.getQuizByCode(cleaned);
      const quiz = data?.quiz ?? data;

      if (!quiz?.gameCode) {
        setErrorMsg(`Kode quiz "${cleaned}" tidak ditemukan.`);
        return;
      }

      router.push(`/Play/${quiz.gameCode}`);
    } catch (error: unknown) {
      console.error('Error joining quiz:', error);
      setErrorMsg(
        error instanceof Error
          ? error.message
          : `Kode quiz "${cleaned}" tidak ditemukan.`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleJoinQuiz}
      className="bg-[#151c36]/80 backdrop-blur-sm border border-cyan-500/30 rounded-2xl p-6 flex flex-col justify-center gap-3 h-full shadow-[0_0_20px_rgba(0,0,0,0.3)]"
    >
      <div className="flex flex-col md:flex-row items-center gap-4 w-full">
        <div className="flex-1 w-full relative">
          <Gamepad2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-cyan-400" />
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={code}
            onChange={(e) => {
              setCode(e.target.value.replace(/\D/g, ''));
              if (errorMsg) setErrorMsg(null);
            }}
            placeholder="Masukkan kode game (hanya angka)"
            className="w-full pl-12 pr-4 py-4 bg-[#0b1026] border-2 border-[#2a3766] rounded-xl text-lg text-white placeholder-gray-500 font-bold tracking-widest focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_15px_rgba(0,195,255,0.3)] transition-all"
          />
        </div>

        <button
          type="submit"
          disabled={loading || !code.trim()}
          className="w-full md:w-auto px-8 py-4 bg-[#8b5cf6] hover:bg-[#7c3aed] text-white font-bold rounded-xl text-lg shadow-[0_0_15px_rgba(139,92,246,0.5)] transition-all active:scale-95 disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Memeriksa...</span>
            </>
          ) : (
            <span>Gabung</span>
          )}
        </button>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 text-xs font-semibold text-rose-300 bg-rose-500/15 border border-rose-400/40 px-3.5 py-2 rounded-xl">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </form>
  );
}