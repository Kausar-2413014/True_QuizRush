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
    <div className="rounded-3xl qr-card p-5 md:p-6 space-y-5">
      {/* Header & Sakelar Utama */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#112A46] text-[#F2F6FB] flex items-center justify-center">
            <Gamepad2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-[#0A1B2E]">
              Mini-Game Interaktif (Latihan)
            </h3>
            <p className="text-[11px] text-[#34506D]">
              Ubah soal PG & Esai menjadi tantangan mini-game seru
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onToggleEnabled(!enabled)}
          className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition-all cursor-pointer ${
            enabled
              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
              : 'bg-rose-50 border-rose-300 text-rose-800'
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
              className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                mode === 'random_pool'
                  ? 'bg-[#112A46] border-[#112A46] text-[#F2F6FB]'
                  : 'bg-[#E1E8F0] border-[#C4D2E1] text-[#34506D] hover:text-[#0A1B2E]'
              }`}
            >
              <span className="flex items-center gap-1.5 text-xs font-bold">
                <Shuffle className="w-3.5 h-3.5" />
                Acak Otomatis
              </span>
              <span className="text-[10px] opacity-80 block mt-0.5">
                Sistem mengacak dari daftar aktif
              </span>
            </button>

            <button
              type="button"
              onClick={() => onChangeMode('per_question')}
              className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                mode === 'per_question'
                  ? 'bg-[#112A46] border-[#112A46] text-[#F2F6FB]'
                  : 'bg-[#E1E8F0] border-[#C4D2E1] text-[#34506D] hover:text-[#0A1B2E]'
              }`}
            >
              <span className="flex items-center gap-1.5 text-xs font-bold">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Atur Per Soal
              </span>
              <span className="text-[10px] opacity-80 block mt-0.5">
                Pilih spesifik di tiap kartu soal
              </span>
            </button>
          </div>

          {/* Info Status Pool */}
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#34506D] font-semibold font-mono-num">
              Mini-Game Aktif:{' '}
              <strong className="text-[#0A1B2E]">{activeCount}</strong> /{' '}
              {ALL_MINIGAMES.length}
            </span>

            {disabledIds.length > 0 && (
              <button
                type="button"
                onClick={onEnableAll}
                className="text-[11px] font-bold text-[#112A46] hover:underline cursor-pointer"
              >
                Aktifkan Semua
              </button>
            )}
          </div>

          {/* Daftar Mini-Game (PG & Esai) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-96 overflow-y-auto pr-1">
            {ALL_MINIGAMES.map((mg) => {
              const isDisabled = disabledIds.includes(mg.id);
              const isPG = mg.targetType === 'PG';

              return (
                <div
                  key={mg.id}
                  className={`p-3.5 rounded-xl border transition-colors flex flex-col justify-between gap-2.5 ${
                    isDisabled
                      ? 'bg-[#E1E8F0]/50 border-[#C4D2E1] opacity-65'
                      : 'bg-[#E1E8F0] border-[#C4D2E1] hover:border-[#557392]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`text-xs font-extrabold ${
                          isDisabled ? 'text-[#7A8CA6]' : 'text-[#0A1B2E]'
                        }`}
                      >
                        {mg.name}
                      </span>

                      <span
                        className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          isPG
                            ? 'bg-[#112A46] border-[#112A46] text-[#F2F6FB]'
                            : 'bg-white border-[#C4D2E1] text-[#34506D]'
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

                    <p className="text-[11px] text-[#34506D] mt-1.5 leading-relaxed">
                      {mg.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-end pt-1 border-t border-[#C4D2E1]">
                    <button
                      type="button"
                      onClick={() => onToggleGame(mg.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-[11px] font-extrabold border transition-all cursor-pointer ${
                        isDisabled
                          ? 'bg-white border-[#C4D2E1] text-[#34506D] hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-800'
                          : 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-800'
                      }`}
                    >
                      {isDisabled ? (
                        <>
                          <XCircle className="w-3 h-3 text-[#7A8CA6]" />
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
        <div className="p-4 rounded-2xl bg-[#E1E8F0] border border-dashed border-[#C4D2E1] flex items-center gap-3 text-xs text-[#34506D]">
          <ShieldAlert className="w-5 h-5 text-[#112A46] shrink-0" />
          <span>
            Mode Mini-Game dinonaktifkan. Seluruh soal PG dan Esai akan tampil
            dalam mode kartu standar.
          </span>
        </div>
      )}
    </div>
  );
}