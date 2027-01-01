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
      className={`inline-flex items-center gap-1 rounded-full bg-[#112A46] border border-[#557392] text-[#F2F6FB] align-middle select-none ${
        compact ? 'px-1.5 py-0.5 text-[9px]' : 'px-2.5 py-0.5 text-[10px]'
      } font-bold tracking-wider uppercase ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        className={compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'}
        fill="none"
      >
        <path
          d="M12 2L20 6.5V17.5L12 22L4 17.5V6.5L12 2Z"
          fill="#112A46"
          stroke="#C4D2E1"
          strokeWidth="2"
        />
        <path
          d="M9.5 9L6.8 12L9.5 15M14.5 9L17.2 12L14.5 15M12.8 8.2L11.2 15.8"
          stroke="#F2F6FB"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>{compact ? 'DEV' : 'Developer'}</span>
    </span>
  );
}
