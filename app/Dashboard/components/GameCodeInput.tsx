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
    <form onSubmit={handleJoinQuiz} className="w-full space-y-2">
      <div className="flex items-center gap-2 bg-[#F2F6FB] border border-[#C4D2E1] rounded-xl p-1.5 pl-4 shadow-lg shadow-[#0A1B2E]/25 focus-within:border-[#557392] transition-colors">
        <Gamepad2 className="w-4 h-4 text-[#557392] shrink-0" />
        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={code}
          onChange={(e) => {
            setCode(e.target.value.replace(/\D/g, ''));
            if (errorMsg) setErrorMsg(null);
          }}
          placeholder="Masukkan kode game 6 digit untuk langsung bermain..."
          className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-[#0A1B2E] placeholder-[#7A8CA6] font-medium font-mono-num tracking-wider focus:outline-none py-1.5"
        />

        <button
          type="submit"
          disabled={loading || !code.trim()}
          className="qr-btn-cyan px-5 py-2 rounded-lg font-bold text-xs disabled:opacity-45 inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
        >
          {loading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Cek...</span>
            </>
          ) : (
            <span>Gabung</span>
          )}
        </button>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 text-xs font-semibold text-rose-800 bg-rose-50 border border-rose-300 px-3.5 py-1.5 rounded-xl">
          <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </form>
  );
}
