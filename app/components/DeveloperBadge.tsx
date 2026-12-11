'use client';

import React from 'react';

interface DeveloperBadgeProps {
  compact?: boolean;
  className?: string;
}

/**
 * Logo khusus Developer (Hexagon Code Shield) yang tampil di samping nama Admin Developer.
 */
export default function DeveloperBadge({
  compact = false,
  className = '',
}: DeveloperBadgeProps) {
  return (
    <span
      title="Admin Developer QuizRush"
      className={`inline-flex items-center gap-1 rounded-full bg-linear-to-r from-cyan-500/20 via-blue-500/20 to-purple-500/25 border border-cyan-400/60 text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.35)] align-middle select-none ${
        compact ? 'px-1.5 py-0.5 text-[9px]' : 'px-2.5 py-0.5 text-[10px]'
      } font-black tracking-wider uppercase ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        className={compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'}
        fill="none"
      >
        <path
          d="M12 2L20 6.5V17.5L12 22L4 17.5V6.5L12 2Z"
          fill="#0B1026"
          stroke="#22D3EE"
          strokeWidth="2"
        />
        <path
          d="M9.5 9L6.8 12L9.5 15M14.5 9L17.2 12L14.5 15M12.8 8.2L11.2 15.8"
          stroke="#38BDF8"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>{compact ? 'DEV' : 'Developer'}</span>
    </span>
  );
}
