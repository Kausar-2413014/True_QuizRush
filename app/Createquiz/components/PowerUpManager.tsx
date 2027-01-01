'use client';

import React, { useState } from 'react';
import {
  ShieldAlert,
  Clock,
  Sparkles,
  CheckCircle2,
  Ban,
  PackageCheck,
} from 'lucide-react';
import { ALL_POWERUPS, QuizQuestion } from '../types';
import AppIcon from '@/app/components/AppIcon';
import PowerUpSvgIcon from '@/app/components/PowerUpSvgIcon';
import PowerUpSandboxModal from './PowerUpSandboxModal';

interface PowerUpManagerProps {
  enabled: boolean;
  bannedIds: string[];
  draftQuestions?: QuizQuestion[];
  onToggleEnabled: (enabled: boolean) => void;
  onToggleBan: (powerUpId: string) => void;
  onResetAll: () => void;
}

export default function PowerUpManager({
  enabled,
  bannedIds,
  draftQuestions = [],
  onToggleEnabled,
  onToggleBan,
  onResetAll,
}: PowerUpManagerProps) {
  const [sandboxPowerUpId, setSandboxPowerUpId] = useState<string | null>(null);
  const [lastSandboxPowerUpId, setLastSandboxPowerUpId] = useState<string>(
    ALL_POWERUPS[0].id,
  );

  const activeCount = ALL_POWERUPS.length - bannedIds.length;

  const openSandbox = (id: string) => {
    setLastSandboxPowerUpId(id);
    setSandboxPowerUpId(id);
  };

  return (
    <>
      <div className="space-y-4">
        {/* Header & Sakelar Utama */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-reward-soft border border-reward/35 text-reward-text flex items-center justify-center shrink-0">
              <AppIcon name="solar:stars-bold-duotone" size={20} />
            </div>
            <div className="min-w-0">
              <h3 className="font-heading text-sm font-bold text-text-primary">
                Sistem Power-Ups (12 Jenis)
              </h3>
              <p className="text-[11px] text-text-secondary">
                Atur Spinning Wheel, uji efek, &amp; daftar BAN
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleEnabled(!enabled)}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border-2 transition-all cursor-pointer ${
              enabled
                ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-400/70 dark:border-emerald-500/45 text-success-text'
                : 'bg-danger-soft border-danger/40 text-danger-text'
            }`}
          >
            {enabled ? 'AKTIF' : 'NONAKTIF'}
          </button>
        </div>

        {/* Ringkasan Mekanisme */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="p-2.5 rounded-xl bg-inset border border-slate-300 dark:border-border-subtle">
            <span className="text-[10px] font-bold text-success-text uppercase block">
              Streak
            </span>
            <span className="font-heading text-xs font-bold text-text-primary tabular-nums mt-0.5 block">
              Tiap 3 Benar
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-inset border border-slate-300 dark:border-border-subtle">
            <span className="text-[10px] font-bold text-reward-text uppercase block">
              Fallback
            </span>
            <span className="font-heading text-xs font-bold text-text-primary tabular-nums mt-0.5 block">
              Tiap 5 Soal
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-inset border border-slate-300 dark:border-border-subtle">
            <span className="text-[10px] font-bold text-accent-text uppercase inline-flex items-center justify-center gap-0.5">
              <PackageCheck className="w-3 h-3" /> Slot
            </span>
            <span className="font-heading text-xs font-bold text-text-primary tabular-nums mt-0.5 block">
              3 Inventory
            </span>
          </div>
        </div>

        {/* Daftar 12 Power-Ups + Tombol Uji Coba */}
        {enabled ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs tabular-nums">
              <span className="text-text-secondary font-semibold">
                Aktif:{' '}
                <strong className="text-accent-text">{activeCount}</strong> /{' '}
                {ALL_POWERUPS.length}
                {bannedIds.length > 0 && (
                  <span className="ml-1.5 text-danger-text font-bold">
                    ({bannedIds.length} BAN)
                  </span>
                )}
              </span>

              {bannedIds.length > 0 && (
                <button
                  type="button"
                  onClick={onResetAll}
                  className="text-[11px] font-bold text-accent-text hover:underline cursor-pointer"
                >
                  Aktifkan Semua
                </button>
              )}
            </div>

            <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
              {ALL_POWERUPS.map((pu) => {
                const isBanned = bannedIds.includes(pu.id);
                const isLastRemaining = !isBanned && activeCount <= 1;

                return (
                  <div
                    key={pu.id}
                    className={`p-3 rounded-xl border-[1.5px] transition-all space-y-2.5 ${
                      isBanned
                        ? 'bg-danger-soft/50 border-danger/35 opacity-75'
                        : 'bg-inset border-slate-300 dark:border-border-subtle hover:border-amber-400/70'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-surface border border-slate-300 dark:border-border-subtle flex items-center justify-center shrink-0 mt-0.5">
                        <PowerUpSvgIcon id={pu.id} name={pu.name} size={32} />
                      </div>
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span
                            className={`text-xs font-bold ${
                              isBanned
                                ? 'line-through text-text-muted'
                                : 'text-text-primary'
                            }`}
                          >
                            {pu.name}
                          </span>

                          <span
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold border ${
                              pu.category === 'buff'
                                ? 'bg-violet-soft border-violet/30 text-violet-text'
                                : 'bg-accent-soft border-accent/30 text-accent-text'
                            }`}
                          >
                            {pu.category === 'buff' ? (
                              <Clock className="w-2.5 h-2.5" />
                            ) : (
                              <Sparkles className="w-2.5 h-2.5" />
                            )}
                            {pu.category === 'buff' ? 'Buff' : 'Instan'}
                          </span>
                        </div>

                        <p className="text-[11px] text-text-secondary leading-snug">
                          {pu.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/80 dark:border-border-subtle">
                      <button
                        type="button"
                        onClick={() => openSandbox(pu.id)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-reward-soft hover:bg-reward hover:text-[#0F131F] border border-amber-300 dark:border-reward/35 text-reward-text text-[11px] font-bold transition-all cursor-pointer"
                      >
                        <AppIcon name="solar:play-bold-duotone" size={13} />
                        <span>Uji Coba</span>
                      </button>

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
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                          isBanned
                            ? 'bg-danger-soft border-danger/45 text-danger-text hover:bg-danger/20'
                            : 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-400/60 dark:border-emerald-500/40 text-success-text hover:bg-danger-soft hover:border-danger/40 hover:text-danger-text'
                        }`}
                      >
                        {isBanned ? (
                          <>
                            <Ban className="w-3.5 h-3.5" />
                            <span>BAN</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Aktif</span>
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
          <div className="p-3.5 rounded-xl bg-inset border border-dashed border-danger/35 flex items-center gap-3 text-xs text-text-secondary">
            <ShieldAlert className="w-4 h-4 text-danger-text shrink-0" />
            <span>
              Semua Power-Ups dinonaktifkan untuk Quiz Latihan ini. Aktifkan
              sakelar di atas untuk mengatur pool Power-Up.
            </span>
          </div>
        )}
      </div>

      {/* Modal Sandbox Preview 12 Power-Ups */}
      <PowerUpSandboxModal
        isOpen={Boolean(sandboxPowerUpId)}
        powerUpId={sandboxPowerUpId ?? lastSandboxPowerUpId}
        draftQuestions={draftQuestions}
        onClose={() => setSandboxPowerUpId(null)}
        onSelectPowerUp={(id) => openSandbox(id)}
      />
    </>
  );
}
