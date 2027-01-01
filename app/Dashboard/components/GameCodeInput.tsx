'use client';

import React, { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, AlertCircle, ArrowRight } from 'lucide-react';
import { apiClient } from '@/app/lib/api-client';
import AppIcon from '@/app/components/AppIcon';

export default function GameCodeInput() {
  const router = useRouter();
  const [code, setCode] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isComplete = code.length === 6;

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
          : `Kode quiz "${cleaned}" tidak ditemukan.`,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleJoinQuiz} className="w-full space-y-2">
      <div className="flex items-center gap-2.5 rounded-2xl p-1.5 pl-2.5 bg-indigo-50/95 border-2 border-indigo-200 border-b-4 border-b-indigo-300 shadow-sm dark:bg-indigo-950/50 dark:border-indigo-500/35 dark:border-b-indigo-950 dark:shadow-none focus-within:border-indigo-500 dark:focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-500/15 transition-all duration-200 ease-out">
        {/* Solid Vibrant Gamepad Badge */}
        <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
          <AppIcon name="solar:gamepad-bold-duotone" size={20} />
        </div>

        {/* Input + Character Counter 0/6 */}
        <div className="flex-1 min-w-0 flex items-center gap-2">
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={code}
            onChange={(e) => {
              setCode(e.target.value.replace(/\D/g, ''));
              if (errorMsg) setErrorMsg(null);
            }}
            placeholder="Masukkan kode game 6 digit..."
            aria-label="Kode game 6 digit"
            className={`flex-1 min-w-[165px] border-0 outline-none ring-0 focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 shadow-none bg-transparent text-sm text-text-primary placeholder:text-slate-500 dark:placeholder:text-indigo-200/55 py-1.5 ${
              code
                ? 'font-mono font-bold tracking-[0.2em] uppercase tabular-nums'
                : 'font-sans font-medium'
            }`}
          />

          <span
            className={`px-2 py-0.5 rounded-md font-mono text-[11px] font-bold tabular-nums shrink-0 transition-colors duration-200 ${
              isComplete
                ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                : 'bg-indigo-200/70 text-indigo-700 dark:bg-indigo-900/70 dark:text-indigo-300'
            }`}
          >
            {code.length}/6
          </span>
        </div>

        {/* Tactile High-Contrast Join Button */}
        <button
          type="submit"
          disabled={loading || !code.trim()}
          className={`px-4 py-2 rounded-xl font-bold text-xs sm:text-sm border-b-4 active:border-b-0 active:translate-y-[2px] transition-all duration-200 ease-out inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 disabled:cursor-not-allowed ${
            isComplete
              ? 'bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-700'
              : 'bg-blue-600 hover:bg-blue-700 text-white border-blue-800 disabled:bg-indigo-600/80 disabled:border-indigo-800/80 disabled:opacity-80'
          }`}
        >
          {loading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Cek...</span>
            </>
          ) : (
            <>
              <span>Gabung</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 text-xs font-semibold text-danger-text bg-danger-soft border border-danger/35 px-3 py-2 rounded-xl">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </form>
  );
}
