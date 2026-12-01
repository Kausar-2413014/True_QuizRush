'use client';

import React from 'react';
import {
  Gamepad2,
  Shuffle,
  SlidersHorizontal,
  CheckCircle2,
  XCircle,
  ListChecks,
  FileText,
  ShieldAlert,
} from 'lucide-react';
import { ALL_MINIGAMES, LatihanMiniGameMode } from '../types';

interface MiniGameManagerProps {
  enabled: boolean;
  mode: LatihanMiniGameMode;
  disabledIds: string[];
  onToggleEnabled: (enabled: boolean) => void;
  onChangeMode: (mode: LatihanMiniGameMode) => void;
  onToggleGame: (miniGameId: string) => void;
  onEnableAll: () => void;
}

export default function MiniGameManager({
  enabled,
  mode,
  disabledIds,
  onToggleEnabled,
  onChangeMode,
  onToggleGame,
  onEnableAll,
}: MiniGameManagerProps) {
  const activeCount = ALL_MINIGAMES.length - disabledIds.length;

  return (
    <div className="rounded-3xl bg-[#151c36]/95 backdrop-blur-md border border-purple-500/35 p-5 md:p-6 shadow-[0_0_25px_rgba(168,85,247,0.14)] space-y-5">
      {/* Header & Sakelar Utama */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-purple-300">
            <Gamepad2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-white">
              Mini-Game Interaktif (Latihan)
            </h3>
            <p className="text-[11px] text-gray-400">
              Ubah soal PG & Esai menjadi tantangan mini-game seru
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onToggleEnabled(!enabled)}
          className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition-all cursor-pointer ${
            enabled
              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.25)]'
              : 'bg-rose-500/15 border-rose-400/40 text-rose-300'
          }`}
        >
          {enabled ? 'Mini-Game: AKTIF' : 'Mini-Game: NONAKTIF'}
        </button>
      </div>

      {enabled ? (
        <div className="space-y-4">
          {/* Pilihan Mode Kemunculan Mini-Game */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onChangeMode('random_pool')}
              className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                mode === 'random_pool'
                  ? 'bg-purple-500/20 border-purple-400 text-white'
                  : 'bg-[#0b1026] border-white/10 text-gray-400 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-1.5 text-xs font-extrabold">
                <Shuffle className="w-3.5 h-3.5 text-purple-300" />
                Acak Otomatis
              </span>
              <span className="text-[10px] opacity-80 block mt-0.5">
                Sistem mengacak dari daftar aktif
              </span>
            </button>

            <button
              type="button"
              onClick={() => onChangeMode('per_question')}
              className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                mode === 'per_question'
                  ? 'bg-purple-500/20 border-purple-400 text-white'
                  : 'bg-[#0b1026] border-white/10 text-gray-400 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-1.5 text-xs font-extrabold">
                <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-300" />
                Atur Per Soal
              </span>
              <span className="text-[10px] opacity-80 block mt-0.5">
                Pilih spesifik di tiap kartu soal
              </span>
            </button>
          </div>

          {/* Info Status Pool */}
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-300 font-bold">
              Mini-Game Aktif:{' '}
              <strong className="text-purple-300">{activeCount}</strong> /{' '}
              {ALL_MINIGAMES.length}
            </span>

            {disabledIds.length > 0 && (
              <button
                type="button"
                onClick={onEnableAll}
                className="text-[11px] font-bold text-cyan-300 hover:underline cursor-pointer"
              >
                Aktifkan Semua
              </button>
            )}
          </div>

          {/* Daftar 6 Mini-Game (PG & Esai) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-96 overflow-y-auto pr-1">
            {ALL_MINIGAMES.map((mg) => {
              const isDisabled = disabledIds.includes(mg.id);
              const isPG = mg.targetType === 'PG';

              return (
                <div
                  key={mg.id}
                  className={`p-3.5 rounded-2xl border transition-all flex flex-col justify-between gap-2.5 ${
                    isDisabled
                      ? 'bg-white/5 border-white/10 opacity-60'
                      : 'bg-[#0b1026]/90 border-purple-500/30 hover:border-purple-400/60'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`text-xs font-extrabold ${
                          isDisabled ? 'text-gray-400' : 'text-white'
                        }`}
                      >
                        {mg.name}
                      </span>

                      <span
                        className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          isPG
                            ? 'bg-cyan-500/15 border-cyan-400/40 text-cyan-300'
                            : 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                        }`}
                      >
                        {isPG ? (
                          <ListChecks className="w-2.5 h-2.5" />
                        ) : (
                          <FileText className="w-2.5 h-2.5" />
                        )}
                        {mg.badgeText}
                      </span>
                    </div>

                    <p className="text-[11px] text-gray-400 mt-1.5 leading-relaxed">
                      {mg.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-end pt-1 border-t border-white/5">
                    <button
                      type="button"
                      onClick={() => onToggleGame(mg.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-[11px] font-extrabold border transition-all cursor-pointer ${
                        isDisabled
                          ? 'bg-white/5 border-white/15 text-gray-300 hover:bg-emerald-500/20 hover:border-emerald-400/40 hover:text-emerald-200'
                          : 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300 hover:bg-rose-500/20 hover:border-rose-400/40 hover:text-rose-200'
                      }`}
                    >
                      {isDisabled ? (
                        <>
                          <XCircle className="w-3 h-3 text-gray-400" />
                          <span>Nonaktif (Klik Aktifkan)</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Aktif (Klik Matikan)</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-[#0b1026]/80 border border-dashed border-purple-500/30 flex items-center gap-3 text-xs text-gray-400">
          <ShieldAlert className="w-5 h-5 text-purple-400 shrink-0" />
          <span>
            Mode Mini-Game dinonaktifkan. Seluruh soal PG dan Esai akan tampil
            dalam mode kartu standar.
          </span>
        </div>
      )}
    </div>
  );
}