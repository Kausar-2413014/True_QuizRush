'use client';

import React from 'react';
import {
  Zap,
  ShieldAlert,
  Clock,
  Sparkles,
  CheckCircle2,
  Ban,
  PackageCheck,
} from 'lucide-react';
import { ALL_POWERUPS } from '../types';

interface PowerUpManagerProps {
  enabled: boolean;
  bannedIds: string[];
  onToggleEnabled: (enabled: boolean) => void;
  onToggleBan: (powerUpId: string) => void;
  onResetAll: () => void;
}

export default function PowerUpManager({
  enabled,
  bannedIds,
  onToggleEnabled,
  onToggleBan,
  onResetAll,
}: PowerUpManagerProps) {
  const activeCount = ALL_POWERUPS.length - bannedIds.length;

  return (
    <div className="rounded-3xl bg-[#151c36]/95 backdrop-blur-md border border-cyan-500/30 p-5 md:p-6 shadow-[0_0_25px_rgba(0,195,255,0.12)] space-y-5">
      {/* Header & Sakelar Utama */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-white">
              Sistem Power-Ups (12 Jenis)
            </h3>
            <p className="text-[11px] text-gray-400">
              Atur kemunculan acak, slot penyimpanan, & daftar BAN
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
          {enabled ? 'Power-Ups: AKTIF' : 'Power-Ups: NONAKTIF'}
        </button>
      </div>

      {/* Info Mekanisme Kemunculan & Penyimpanan */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
        <div className="p-3 rounded-2xl bg-[#0b1026] border border-emerald-500/25">
          <span className="text-[10px] font-extrabold text-emerald-400 uppercase block">
            Streak Benar
          </span>
          <span className="font-bold text-white mt-0.5 block">
            Setiap 3 Soal
          </span>
          <span className="text-[11px] text-gray-400">
            Jika jawaban terus benar
          </span>
        </div>

        <div className="p-3 rounded-2xl bg-[#0b1026] border border-amber-500/25">
          <span className="text-[10px] font-extrabold text-amber-400 uppercase block">
            Banyak Salah
          </span>
          <span className="font-bold text-white mt-0.5 block">
            Setiap 5 Soal
          </span>
          <span className="text-[11px] text-gray-400">
            Interval melambat otomatis
          </span>
        </div>

        <div className="p-3 rounded-2xl bg-[#0b1026] border border-cyan-500/25">
          <span className="text-[10px] font-extrabold text-cyan-400 uppercase flex items-center gap-1">
            <PackageCheck className="w-3 h-3" /> Inventory
          </span>
          <span className="font-bold text-white mt-0.5 block">
            Acak & Disimpan
          </span>
          <span className="text-[11px] text-gray-400">
            Bisa dipakai kapan saja
          </span>
        </div>
      </div>

      {/* Daftar 12 Power-Ups & Kontrol BAN */}
      {enabled ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-300 font-bold">
              Pool Aktif:{' '}
              <strong className="text-cyan-300">{activeCount}</strong> /{' '}
              {ALL_POWERUPS.length} Power-Ups
              {bannedIds.length > 0 && (
                <span className="ml-2 text-rose-400 font-semibold">
                  ({bannedIds.length} di-BAN)
                </span>
              )}
            </span>

            {bannedIds.length > 0 && (
              <button
                type="button"
                onClick={onResetAll}
                className="text-[11px] font-bold text-cyan-300 hover:underline cursor-pointer"
              >
                Aktifkan Semua
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-96 overflow-y-auto pr-1">
            {ALL_POWERUPS.map((pu) => {
              const isBanned = bannedIds.includes(pu.id);
              const isLastRemaining = !isBanned && activeCount <= 1;

              return (
                <div
                  key={pu.id}
                  className={`p-3.5 rounded-2xl border transition-all flex flex-col justify-between gap-2.5 ${
                    isBanned
                      ? 'bg-rose-950/20 border-rose-500/30 opacity-65'
                      : 'bg-[#0b1026]/90 border-cyan-500/25 hover:border-cyan-400/50'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`text-xs font-extrabold ${
                          isBanned
                            ? 'line-through text-gray-400'
                            : 'text-white'
                        }`}
                      >
                        {pu.name}
                      </span>

                      <span
                        className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          pu.category === 'buff'
                            ? 'bg-purple-500/15 border-purple-400/40 text-purple-300'
                            : 'bg-cyan-500/15 border-cyan-400/40 text-cyan-300'
                        }`}
                      >
                        {pu.category === 'buff' ? (
                          <Clock className="w-2.5 h-2.5" />
                        ) : (
                          <Sparkles className="w-2.5 h-2.5" />
                        )}
                        {pu.badgeText}
                      </span>
                    </div>

                    <p className="text-[11px] text-gray-400 mt-1.5 leading-relaxed">
                      {pu.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-end pt-1 border-t border-white/5">
                    <button
                      type="button"
                      disabled={isLastRemaining}
                      onClick={() => onToggleBan(pu.id)}
                      title={
                        isLastRemaining
                          ? 'Minimal 1 Power-Up harus tetap aktif'
                          : isBanned
                          ? 'Cabut BAN Power-Up ini'
                          : 'BAN Power-Up ini dari kuis'
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-[11px] font-extrabold border transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                        isBanned
                          ? 'bg-rose-500/25 border-rose-400/60 text-rose-200 hover:bg-rose-500/35'
                          : 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300 hover:bg-rose-500/20 hover:border-rose-400/50 hover:text-rose-200'
                      }`}
                    >
                      {isBanned ? (
                        <>
                          <Ban className="w-3 h-3" />
                          <span>DI-BAN (Klik untuk Aktifkan)</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Aktif (Klik untuk BAN)</span>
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
        <div className="p-4 rounded-2xl bg-[#0b1026]/80 border border-dashed border-rose-500/30 flex items-center gap-3 text-xs text-gray-400">
          <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
          <span>
            Semua Power-Ups dinonaktifkan untuk Quiz Latihan ini. Aktifkan
            sakelar di atas jika ingin memilih atau mem-BAN Power-Ups tertentu.
          </span>
        </div>
      )}
    </div>
  );
}