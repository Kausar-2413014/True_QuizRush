'use client';

import React from 'react';
import { Lock, User as UserIcon } from 'lucide-react';
import { formatSchoolLevel } from '@/app/lib/school-level';
import { resolveQuizBannerUrl } from '@/app/lib/quiz-banners';
import { MagicCard } from '@/app/components/magicui/magic-card';
import AppIcon, { type AppIconName } from '@/app/components/AppIcon';

interface QuizCardProps {
  title: string;
  subject?: string;
  questionCount: number;
  schoolLevel?: string;
  mode?: string;
  authorName?: string;
  authorRole?: string;
  gameCode?: string;
  banner?: string | null;
  visibility?: 'PUBLIC' | 'PRIVATE';
  previewMode?: boolean;
  imageColor?: string;
  onClick?: () => void;
}

interface CardVisualTheme {
  cardBorder: string;
  headerBg: string;
  headerBorder: string;
  footerTint: string;
  patternColor: string;
  badgeClass: string;
  badgeLabel: string;
  iconTileClass: string;
  playBtnClass: string;
  spotlightColor: string;
  headerIconName: AppIconName;
}

function resolveCardTheme(
  mode: string,
  authorRole?: string,
  schoolLevel?: string,
): CardVisualTheme {
  if (mode === 'Ulangan') {
    return {
      cardBorder:
        'border-rose-300/90 dark:border-rose-500/35 border-b-rose-400/90 dark:border-b-rose-950 hover:border-rose-400 dark:hover:border-rose-400/60',
      headerBg: 'bg-rose-500/14 dark:bg-rose-500/20',
      headerBorder: 'border-rose-200 dark:border-rose-500/25',
      footerTint:
        'bg-rose-50/75 dark:bg-rose-500/[0.06] border-rose-200/80 dark:border-rose-500/15',
      patternColor: 'rgba(244, 63, 94, 0.25)',
      badgeClass: 'bg-rose-500 text-white',
      badgeLabel: 'Ulangan',
      iconTileClass:
        'bg-surface/95 border-rose-300 dark:border-rose-500/40 text-danger-text',
      playBtnClass:
        'bg-rose-500 hover:bg-rose-600 text-white border-b-[3px] border-rose-700 active:border-b-0 active:translate-y-[2px]',
      spotlightColor: '#F43F5E',
      headerIconName: 'solar:clipboard-check-bold-duotone',
    };
  }

  if (authorRole === 'Teacher') {
    return {
      cardBorder:
        'border-violet-300/90 dark:border-violet-500/35 border-b-violet-400/90 dark:border-b-violet-950 hover:border-violet-400 dark:hover:border-violet-400/60',
      headerBg: 'bg-violet-500/14 dark:bg-violet-500/20',
      headerBorder: 'border-violet-200 dark:border-violet-500/25',
      footerTint:
        'bg-violet-50/75 dark:bg-violet-500/[0.06] border-violet-200/80 dark:border-violet-500/15',
      patternColor: 'rgba(139, 92, 246, 0.25)',
      badgeClass: 'bg-violet-600 text-white',
      badgeLabel: 'Quiz Guru',
      iconTileClass:
        'bg-surface/95 border-violet-300 dark:border-violet-500/40 text-violet-text',
      playBtnClass:
        'bg-violet-600 hover:bg-violet-700 text-white border-b-[3px] border-violet-800 active:border-b-0 active:translate-y-[2px]',
      spotlightColor: '#8B5CF6',
      headerIconName: 'solar:square-academic-cap-bold-duotone',
    };
  }

  switch (String(schoolLevel || '').toUpperCase()) {
    case 'SD':
      return {
        cardBorder:
          'border-amber-300/90 dark:border-amber-500/35 border-b-amber-400/90 dark:border-b-amber-950 hover:border-amber-400 dark:hover:border-amber-400/60',
        headerBg: 'bg-amber-500/14 dark:bg-amber-500/20',
        headerBorder: 'border-amber-200 dark:border-amber-500/25',
        footerTint:
          'bg-amber-50/75 dark:bg-amber-500/[0.06] border-amber-200/80 dark:border-amber-500/15',
        patternColor: 'rgba(245, 158, 11, 0.26)',
        badgeClass: 'bg-amber-500 text-[#0F131F]',
        badgeLabel: 'Latihan',
        iconTileClass:
          'bg-surface/95 border-amber-300 dark:border-amber-500/40 text-reward-text',
        playBtnClass:
          'bg-amber-500 hover:bg-amber-600 text-[#0F131F] border-b-[3px] border-amber-700 active:border-b-0 active:translate-y-[2px]',
        spotlightColor: '#F59E0B',
        headerIconName: 'solar:star-shine-bold-duotone',
      };
    case 'SMA':
      return {
        cardBorder:
          'border-emerald-300/90 dark:border-emerald-500/35 border-b-emerald-400/90 dark:border-b-emerald-950 hover:border-emerald-400 dark:hover:border-emerald-400/60',
        headerBg: 'bg-emerald-500/14 dark:bg-emerald-500/20',
        headerBorder: 'border-emerald-200 dark:border-emerald-500/25',
        footerTint:
          'bg-emerald-50/75 dark:bg-emerald-500/[0.06] border-emerald-200/80 dark:border-emerald-500/15',
        patternColor: 'rgba(16, 185, 129, 0.25)',
        badgeClass: 'bg-emerald-500 text-[#0F131F]',
        badgeLabel: 'Latihan',
        iconTileClass:
          'bg-surface/95 border-emerald-300 dark:border-emerald-500/40 text-success-text',
        playBtnClass:
          'bg-emerald-500 hover:bg-emerald-600 text-[#0F131F] border-b-[3px] border-emerald-700 active:border-b-0 active:translate-y-[2px]',
        spotlightColor: '#10B981',
        headerIconName: 'solar:test-tube-bold-duotone',
      };
    case 'PUBLIC':
      return {
        cardBorder:
          'border-orange-300/90 dark:border-orange-500/35 border-b-orange-400/90 dark:border-b-orange-950 hover:border-orange-400 dark:hover:border-orange-400/60',
        headerBg: 'bg-orange-500/14 dark:bg-orange-500/20',
        headerBorder: 'border-orange-200 dark:border-orange-500/25',
        footerTint:
          'bg-orange-50/75 dark:bg-orange-500/[0.06] border-orange-200/80 dark:border-orange-500/15',
        patternColor: 'rgba(249, 115, 22, 0.25)',
        badgeClass: 'bg-orange-500 text-white',
        badgeLabel: 'Public',
        iconTileClass:
          'bg-surface/95 border-orange-300 dark:border-orange-500/40 text-coral-text',
        playBtnClass:
          'bg-orange-500 hover:bg-orange-600 text-white border-b-[3px] border-orange-700 active:border-b-0 active:translate-y-[2px]',
        spotlightColor: '#F97316',
        headerIconName: 'solar:gamepad-bold-duotone',
      };
    default:
      return {
        cardBorder:
          'border-blue-300/90 dark:border-blue-500/35 border-b-blue-400/90 dark:border-b-blue-950 hover:border-blue-400 dark:hover:border-blue-400/60',
        headerBg: 'bg-blue-500/14 dark:bg-blue-500/20',
        headerBorder: 'border-blue-200 dark:border-blue-500/25',
        footerTint:
          'bg-blue-50/75 dark:bg-blue-500/[0.06] border-blue-200/80 dark:border-blue-500/15',
        patternColor: 'rgba(59, 130, 246, 0.25)',
        badgeClass: 'bg-blue-600 text-white',
        badgeLabel: 'Latihan',
        iconTileClass:
          'bg-surface/95 border-blue-300 dark:border-blue-500/40 text-accent-text',
        playBtnClass:
          'bg-blue-600 hover:bg-blue-700 text-white border-b-[3px] border-blue-800 active:border-b-0 active:translate-y-[2px]',
        spotlightColor: '#3B82F6',
        headerIconName: 'solar:book-2-bold-duotone',
      };
  }
}

export default function QuizCard({
  title,
  subject,
  questionCount,
  schoolLevel,
  mode = 'Latihan',
  authorName,
  authorRole,
  gameCode,
  banner,
  visibility,
  previewMode = false,
  onClick,
}: QuizCardProps) {
  const theme = resolveCardTheme(mode, authorRole, schoolLevel);
  const resolvedBannerUrl = resolveQuizBannerUrl(banner);
  const hasBanner = Boolean(resolvedBannerUrl);

  const metaParts = [
    schoolLevel ? formatSchoolLevel(schoolLevel) : null,
    `${questionCount} Soal`,
  ].filter(Boolean);

  const content = (
    <>
      {/* Visual Game-Card Header */}
      <div
        className={`relative h-28 w-full p-3.5 border-b flex flex-col justify-between overflow-hidden ${
          hasBanner ? 'bg-slate-900 border-slate-900/20 dark:border-white/10' : `${theme.headerBg} ${theme.headerBorder}`
        }`}
        style={
          hasBanner
            ? undefined
            : {
                backgroundImage: `radial-gradient(${theme.patternColor} 1.25px, transparent 1.25px)`,
                backgroundSize: '14px 14px',
              }
        }
      >
        {/* Banner Image + Scrim Halus agar Badge & Tag Tetap Sangat Jelas */}
        {hasBanner && resolvedBannerUrl && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={resolvedBannerUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-slate-950/50"
            />
          </>
        )}

        {/* Top Row: Mode Badge (+ Private Badge saat preview) + Game Code */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold tracking-wide shadow-xs ${theme.badgeClass}`}
            >
              {theme.badgeLabel}
            </span>

            {visibility === 'PRIVATE' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-900/85 text-amber-300 border border-amber-400/40 text-[10px] font-bold shadow-xs">
                <Lock className="w-2.5 h-2.5" />
                Private
              </span>
            )}
          </div>

          {gameCode && (
            <span
              className={`px-2 py-0.5 rounded-lg font-mono text-[11px] font-bold tabular-nums shadow-2xs shrink-0 ${
                hasBanner
                  ? 'bg-slate-950/75 text-white border border-white/20 backdrop-blur-xs'
                  : 'bg-surface/95 border border-border-subtle text-text-primary'
              }`}
            >
              #{gameCode}
            </span>
          )}
        </div>

        {/* Bottom Row: Icon Tile (hanya tanpa banner, atau compact pill saat ada banner) + Subject */}
        <div className="relative z-10 flex items-end justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {!hasBanner && (
              <div
                className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform duration-200 ease-out ${theme.iconTileClass}`}
              >
                <AppIcon name={theme.headerIconName} size={28} />
              </div>
            )}
            <p
              className={`text-xs font-bold truncate px-2.5 py-1 rounded-lg shadow-2xs ${
                hasBanner
                  ? 'bg-slate-950/75 text-white border border-white/20 backdrop-blur-xs'
                  : 'bg-surface/90 text-text-primary border border-border-subtle'
              }`}
            >
              {subject || 'Umum'}
            </p>
          </div>
        </div>
      </div>

      {/* Body: Expressive Title + Compact Metadata */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-2 w-full">
        <div className="space-y-1.5">
          <h3 className="font-heading text-[16px] font-bold text-text-primary line-clamp-2 leading-snug group-hover:text-accent-text transition-colors duration-200">
            {title}
          </h3>
          <p className="text-xs font-semibold text-text-secondary tabular-nums">
            {metaParts.join(' · ')}
          </p>
        </div>
      </div>

      {/* Tinted Footer: Author + Responsive Tactile Play Button */}
      <div
        className={`px-4 py-3 border-t flex items-center justify-between gap-2 w-full transition-colors duration-200 ${theme.footerTint}`}
      >
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary truncate min-w-0">
          <UserIcon className="w-3.5 h-3.5 text-text-muted shrink-0" />
          <span className="truncate">{authorName || 'QuizRush'}</span>
        </span>

        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all duration-200 ease-out group-hover:scale-105 ${theme.playBtnClass}`}
        >
          <AppIcon name="solar:play-bold-duotone" size={14} />
          <span>Main</span>
        </span>
      </div>
    </>
  );

  return (
    <MagicCard
      gradientColor={theme.spotlightColor}
      gradientSize={220}
      gradientOpacity={0.14}
      className={`h-full rounded-2xl bg-surface border-[1.5px] border-b-4 shadow-sm dark:shadow-none transition-all duration-200 ease-out ${
        previewMode ? '' : 'hover:-translate-y-1 active:translate-y-[2px]'
      } ${theme.cardBorder}`}
    >
      {previewMode ? (
        <div className="group w-full h-full text-left flex flex-col justify-between select-none">
          {content}
        </div>
      ) : (
        <button
          type="button"
          onClick={onClick}
          className="group w-full h-full text-left cursor-pointer flex flex-col justify-between"
        >
          {content}
        </button>
      )}
    </MagicCard>
  );
}
