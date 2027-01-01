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
    <div className="rounded-3xl qr-card p-5 md:p-6 space-y-5">
      {/* Header & Sakelar Utama */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#112A46] text-[#F2F6FB] flex items-center justify-center">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-[#0A1B2E]">
              Sistem Power-Ups (12 Jenis)
            </h3>
            <p className="text-[11px] text-[#34506D]">
              Atur kemunculan acak, slot penyimpanan, & daftar BAN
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
          {enabled ? 'Power-Ups: AKTIF' : 'Power-Ups: NONAKTIF'}
        </button>
      </div>

      {/* Info Mekanisme Kemunculan & Penyimpanan */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
        <div className="p-3 rounded-2xl bg-[#E1E8F0] border border-[#C4D2E1]">
          <span className="text-[10px] font-extrabold text-emerald-800 uppercase block">
            Streak Benar
          </span>
          <span className="font-bold text-[#0A1B2E] mt-0.5 block">
            Setiap 3 Soal
          </span>
          <span className="text-[11px] text-[#34506D]">
            Jika jawaban terus benar
          </span>
        </div>

        <div className="p-3 rounded-2xl bg-[#E1E8F0] border border-[#C4D2E1]">
          <span className="text-[10px] font-extrabold text-amber-800 uppercase block">
            Banyak Salah
          </span>
          <span className="font-bold text-[#0A1B2E] mt-0.5 block">
            Setiap 5 Soal
          </span>
          <span className="text-[11px] text-[#34506D]">
            Interval melambat otomatis
          </span>
        </div>

        <div className="p-3 rounded-2xl bg-[#E1E8F0] border border-[#C4D2E1]">
          <span className="text-[10px] font-extrabold text-[#112A46] uppercase flex items-center gap-1">
            <PackageCheck className="w-3 h-3" /> Inventory
          </span>
          <span className="font-bold text-[#0A1B2E] mt-0.5 block">
            Acak & Disimpan
          </span>
          <span className="text-[11px] text-[#34506D]">
            Bisa dipakai kapan saja
          </span>
        </div>
      </div>

      {/* Daftar 12 Power-Ups & Kontrol BAN */}
      {enabled ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#34506D] font-bold">
              Pool Aktif:{' '}
              <strong className="text-[#0A1B2E]">{activeCount}</strong> /{' '}
              {ALL_POWERUPS.length} Power-Ups
              {bannedIds.length > 0 && (
                <span className="ml-2 text-rose-700 font-semibold">
                  ({bannedIds.length} di-BAN)
                </span>
              )}
            </span>

            {bannedIds.length > 0 && (
              <button
                type="button"
                onClick={onResetAll}
                className="text-[11px] font-bold text-[#112A46] hover:underline cursor-pointer"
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
                      ? 'bg-rose-50 border-rose-300 opacity-75'
                      : 'bg-[#E1E8F0] border-[#C4D2E1] hover:border-[#557392]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`text-xs font-extrabold ${
                          isBanned
                            ? 'line-through text-[#7A8CA6]'
                            : 'text-[#0A1B2E]'
                        }`}
                      >
                        {pu.name}
                      </span>

                      <span
                        className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          pu.category === 'buff'
                            ? 'bg-white border-[#C4D2E1] text-[#34506D]'
                            : 'bg-[#112A46] border-[#112A46] text-[#F2F6FB]'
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

                    <p className="text-[11px] text-[#34506D] mt-1.5 leading-relaxed">
                      {pu.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-end pt-1 border-t border-[#C4D2E1]">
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
                          ? 'bg-rose-100 border-rose-300 text-rose-800 hover:bg-rose-200'
                          : 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-800'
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
        <div className="p-4 rounded-2xl bg-[#E1E8F0] border border-dashed border-[#C4D2E1] flex items-center gap-3 text-xs text-[#34506D]">
          <ShieldAlert className="w-5 h-5 text-rose-700 shrink-0" />
          <span>
            Semua Power-Ups dinonaktifkan untuk Quiz Latihan ini. Aktifkan
            sakelar di atas jika ingin memilih atau mem-BAN Power-Ups tertentu.
          </span>
        </div>
      )}
    </div>
  );
}