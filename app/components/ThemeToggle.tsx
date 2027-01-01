'use client';

import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from './ThemeProvider';
import { cn } from '@/lib/utils';
import { safeDuration, safeTransformTemplate } from '@/app/lib/safe-motion';

interface ThemeToggleProps {
  className?: string;
}

export default function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, mounted, toggleTheme } = useTheme();
  const prefersReducedMotion = useReducedMotion();

  const isDark = !mounted || theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      role="switch"
      aria-checked={!isDark}
      aria-label={isDark ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode'}
      title={isDark ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode'}
      className={cn(
        'relative inline-flex h-9 w-[64px] items-center rounded-full border-2 p-1 transition-all duration-200 ease-out cursor-pointer shrink-0',
        isDark
          ? 'bg-[#0F1525] border-indigo-500/35 hover:border-indigo-400/60'
          : 'bg-amber-100/90 border-amber-300 hover:border-amber-400',
        className,
      )}
    >
      {/* Track subtle icons */}
      <span
        aria-hidden="true"
        className="pointer-events-none flex w-full items-center justify-between px-1"
      >
        <Moon
          className={cn(
            'h-3.5 w-3.5 transition-colors duration-200',
            isDark ? 'text-indigo-300/70' : 'text-amber-700/45',
          )}
        />
        <Sun
          className={cn(
            'h-3.5 w-3.5 transition-colors duration-200',
            isDark ? 'text-slate-500' : 'text-amber-600',
          )}
        />
      </span>

      {/* Tactile Sliding Thumb */}
      <motion.span
        transformTemplate={safeTransformTemplate}
        animate={{ x: isDark ? 0 : 28 }}
        transition={
          prefersReducedMotion
            ? { duration: safeDuration(0.01, 0.01) }
            : { type: 'spring', stiffness: 460, damping: 30 }
        }
        className={cn(
          'absolute top-0.5 left-0.5 flex h-7 w-7 items-center justify-center rounded-full border shadow-sm transition-colors duration-200',
          isDark
            ? 'bg-indigo-600 border-indigo-400/60 text-white'
            : 'bg-amber-500 border-amber-600 text-white',
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          {isDark ? (
            <motion.span
              key="moon"
              transformTemplate={safeTransformTemplate}
              initial={
                prefersReducedMotion
                  ? false
                  : { rotate: -30, opacity: 0, scale: 0.75 }
              }
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={
                prefersReducedMotion
                  ? undefined
                  : { rotate: 30, opacity: 0, scale: 0.75 }
              }
              transition={{ duration: safeDuration(0.16, 0.16), ease: 'easeOut' }}
            >
              <Moon className="h-3.5 w-3.5 fill-current" />
            </motion.span>
          ) : (
            <motion.span
              key="sun"
              transformTemplate={safeTransformTemplate}
              initial={
                prefersReducedMotion
                  ? false
                  : { rotate: 30, opacity: 0, scale: 0.75 }
              }
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={
                prefersReducedMotion
                  ? undefined
                  : { rotate: -30, opacity: 0, scale: 0.75 }
              }
              transition={{ duration: safeDuration(0.16, 0.16), ease: 'easeOut' }}
            >
              <Sun className="h-3.5 w-3.5" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.span>
    </button>
  );
}
