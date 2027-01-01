'use client';

import React, { useState } from 'react';
import {
  Shuffle,
  SlidersHorizontal,
  CheckCircle2,
  XCircle,
  ListChecks,
  FileText,
  ShieldAlert,
} from 'lucide-react';
import { ALL_MINIGAMES, LatihanMiniGameMode, QuizQuestion } from '../types';
import AppIcon from '@/app/components/AppIcon';
import MiniGameSandboxModal from './MiniGameSandboxModal';

interface MiniGameManagerProps {
  enabled: boolean;
  mode: LatihanMiniGameMode;
  disabledIds: string[];
  draftQuestions?: QuizQuestion[];
  onToggleEnabled: (enabled: boolean) => void;
  onChangeMode: (mode: LatihanMiniGameMode) => void;
  onToggleGame: (miniGameId: string) => void;
  onEnableAll: () => void;
}

export default function MiniGameManager({
  enabled,
  mode,
  disabledIds,
  draftQuestions = [],
  onToggleEnabled,
  onChangeMode,
  onToggleGame,
  onEnableAll,
}: MiniGameManagerProps) {
  const [sandboxMiniGameId, setSandboxMiniGameId] = useState<string | null>(
    null,
  );
  const [lastSandboxMiniGameId, setLastSandboxMiniGameId] = useState<string>(
    ALL_MINIGAMES[0].id,
  );

  const activeCount = ALL_MINIGAMES.length - disabledIds.length;

  const openSandbox = (id: string) => {
    setLastSandboxMiniGameId(id);
    setSandboxMiniGameId(id);
  };

  const handleOpenRandomSandbox = () => {
    const activePool = ALL_MINIGAMES.filter(
      (mg) => !disabledIds.includes(mg.id),
    );
    const pool = activePool.length > 0 ? activePool : ALL_MINIGAMES;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    if (picked) {
      openSandbox(picked.id);
    }
  };

  return (
    <>
      <div className="space-y-4">
        {/* Header & Sakelar Utama + Uji Coba Acak */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-violet-soft border border-violet/30 text-violet-text flex items-center justify-center shrink-0">
              <AppIcon name="solar:gamepad-bold-duotone" size={20} />
            </div>
            <div className="min-w-0">
              <h3 className="font-heading text-sm font-bold text-text-primary">
                13 Mini-Game Interaktif
              </h3>
              <p className="text-[11px] text-text-secondary">
                Ubah soal PG &amp; Esai menjadi tantangan seru
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleOpenRandomSandbox}
              title="Coba 1 Mini-Game secara acak di mode Sandbox"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-violet-soft hover:bg-violet/20 border border-violet/35 text-violet-text text-[11px] font-bold transition-all cursor-pointer"
            >
              <AppIcon name="solar:play-bold-duotone" size={13} />
              <span>Uji Coba Acak</span>
            </button>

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
        </div>

        {enabled ? (
          <div className="space-y-3.5">
            {/* Pilihan Mode Kemunculan */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChangeMode('random_pool')}
                className={`p-3 rounded-xl border-[1.5px] border-b-[3px] text-left transition-all cursor-pointer ${
                  mode === 'random_pool'
                    ? 'bg-violet-50/90 dark:bg-violet-500/15 border-violet-500 border-b-violet-700 dark:border-b-violet-900 text-text-primary'
                    : 'bg-inset border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-border-tactile text-text-secondary hover:text-text-primary'
                }`}
              >
                <span className="flex items-center gap-1.5 text-xs font-bold">
                  <Shuffle className="w-3.5 h-3.5 text-violet-text shrink-0" />
                  Acak Otomatis
                </span>
                <span className="text-[10px] text-text-secondary block mt-0.5">
                  Sistem mengacak dari pool aktif
                </span>
              </button>

              <button
                type="button"
                onClick={() => onChangeMode('per_question')}
                className={`p-3 rounded-xl border-[1.5px] border-b-[3px] text-left transition-all cursor-pointer ${
                  mode === 'per_question'
                    ? 'bg-violet-50/90 dark:bg-violet-500/15 border-violet-500 border-b-violet-700 dark:border-b-violet-900 text-text-primary'
                    : 'bg-inset border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-border-tactile text-text-secondary hover:text-text-primary'
                }`}
              >
                <span className="flex items-center gap-1.5 text-xs font-bold">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-accent-text shrink-0" />
                  Atur Per Soal
                </span>
                <span className="text-[10px] text-text-secondary block mt-0.5">
                  Pilih spesifik di tiap kartu soal
                </span>
              </button>
            </div>

            {/* Status Pool */}
            <div className="flex items-center justify-between text-xs tabular-nums">
              <span className="text-text-secondary font-semibold">
                Aktif:{' '}
                <strong className="text-violet-text">{activeCount}</strong> /{' '}
                {ALL_MINIGAMES.length} Mini-Game
              </span>

              {disabledIds.length > 0 && (
                <button
                  type="button"
                  onClick={onEnableAll}
                  className="text-[11px] font-bold text-accent-text hover:underline cursor-pointer"
                >
                  Aktifkan Semua
                </button>
              )}
            </div>

            {/* Daftar 13 Mini-Game + Tombol Uji Coba */}
            <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
              {ALL_MINIGAMES.map((mg) => {
                const isDisabled = disabledIds.includes(mg.id);
                const isPG = mg.targetType === 'PG';

                return (
                  <div
                    key={mg.id}
                    className={`p-3 rounded-xl border-[1.5px] transition-all space-y-2.5 ${
                      isDisabled
                        ? 'bg-inset/60 border-slate-300/70 dark:border-border-subtle opacity-65'
                        : 'bg-inset border-slate-300 dark:border-border-subtle hover:border-violet-400/70'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span
                          className={`text-xs font-bold ${
                            isDisabled
                              ? 'text-text-muted line-through'
                              : 'text-text-primary'
                          }`}
                        >
                          {mg.name}
                        </span>

                        <span
                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold border ${
                            isPG
                              ? 'bg-accent-soft border-accent/30 text-accent-text'
                              : 'bg-reward-soft border-reward/30 text-reward-text'
                          }`}
                        >
                          {isPG ? (
                            <ListChecks className="w-2.5 h-2.5" />
                          ) : (
                            <FileText className="w-2.5 h-2.5" />
                          )}
                          {mg.targetType}
                        </span>
                      </div>

                      <p className="text-[11px] text-text-secondary leading-snug">
                        {mg.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/80 dark:border-border-subtle">
                      <button
                        type="button"
                        onClick={() => openSandbox(mg.id)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-accent-soft hover:bg-accent hover:text-white border border-accent/35 text-accent-text text-[11px] font-bold transition-all cursor-pointer"
                      >
                        <AppIcon name="solar:play-bold-duotone" size={13} />
                        <span>Uji Coba</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleGame(mg.id)}
                        title={
                          isDisabled
                            ? 'Aktifkan mini-game ini'
                            : 'Nonaktifkan mini-game ini'
                        }
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                          isDisabled
                            ? 'bg-surface border-slate-300 dark:border-border-subtle text-text-secondary hover:border-success/50 hover:text-success-text'
                            : 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-400/60 dark:border-emerald-500/40 text-success-text hover:bg-danger-soft hover:border-danger/40 hover:text-danger-text'
                        }`}
                      >
                        {isDisabled ? (
                          <>
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Mati</span>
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
          <div className="p-3.5 rounded-xl bg-inset border border-dashed border-slate-300 dark:border-border-subtle flex items-center gap-3 text-xs text-text-secondary">
            <ShieldAlert className="w-4 h-4 text-violet-text shrink-0" />
            <span>
              Mode Mini-Game nonaktif. Seluruh soal PG dan Esai tampil dalam
              mode kartu standar.
            </span>
          </div>
        )}
      </div>

      {/* Modal Sandbox Preview 13 Mini-Games */}
      <MiniGameSandboxModal
        isOpen={Boolean(sandboxMiniGameId)}
        miniGameId={sandboxMiniGameId ?? lastSandboxMiniGameId}
        draftQuestions={draftQuestions}
        onClose={() => setSandboxMiniGameId(null)}
        onSelectMiniGame={(id) => openSandbox(id)}
      />
    </>
  );
}
