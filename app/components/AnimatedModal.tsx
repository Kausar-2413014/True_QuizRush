'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { safeDuration, safeTransformTemplate } from '@/app/lib/safe-motion';

export type ModalAccent =
  | 'blue'
  | 'emerald'
  | 'coral'
  | 'violet'
  | 'amber'
  | 'rose'
  | 'none';

export type ModalSize =
  | 'sm'
  | 'md'
  | 'lg'
  | 'xl'
  | '2xl'
  | '3xl'
  | '4xl'
  | '5xl'
  | 'wide';

export interface AnimatedModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  size?: ModalSize;
  maxWidthClass?: string;
  accent?: ModalAccent;
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
  disableClose?: boolean;
  zIndexClass?: string;
  panelClassName?: string;
  ariaLabel?: string;
  ariaLabelledBy?: string;
}

const SIZE_CLASSES: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '3xl': 'max-w-3xl',
  '4xl': 'max-w-4xl',
  '5xl': 'max-w-5xl',
  wide: 'w-[92vw] max-w-4xl',
};

const ACCENT_STRIP_CLASSES: Record<Exclude<ModalAccent, 'none'>, string> = {
  blue: 'bg-accent',
  emerald: 'bg-success',
  coral: 'bg-coral',
  violet: 'bg-violet',
  amber: 'bg-reward',
  rose: 'bg-danger',
};

// Ref-count body scroll lock so stacked modals never prematurely unlock scrolling
let activeScrollLocks = 0;
let previousBodyOverflow = '';

export default function AnimatedModal({
  isOpen,
  onClose,
  children,
  size = 'md',
  maxWidthClass,
  accent = 'blue',
  closeOnBackdrop = true,
  closeOnEscape = true,
  disableClose = false,
  zIndexClass = 'z-50',
  panelClassName,
  ariaLabel,
  ariaLabelledBy,
}: AnimatedModalProps) {
  const [mounted, setMounted] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Lock body scroll while modal is open
  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return;

    if (activeScrollLocks === 0) {
      previousBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    activeScrollLocks += 1;

    return () => {
      activeScrollLocks = Math.max(0, activeScrollLocks - 1);
      if (activeScrollLocks === 0) {
        document.body.style.overflow = previousBodyOverflow;
      }
    };
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen || !closeOnEscape || disableClose) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeOnEscape, disableClose, onClose]);

  if (!mounted || typeof document === 'undefined') return null;

  const handleBackdropClick = () => {
    if (disableClose || !closeOnBackdrop) return;
    onClose();
  };

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="animated-modal-backdrop"
          role="presentation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: safeDuration(prefersReducedMotion ? 0.01 : 0.2, 0.2) }}
          onClick={handleBackdropClick}
          className={cn(
            'fixed inset-0 flex items-center justify-center p-3 sm:p-4 bg-slate-950/65 backdrop-blur-sm',
            zIndexClass,
          )}
        >
          <motion.div
            key="animated-modal-panel"
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            transformTemplate={safeTransformTemplate}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.94, y: 16 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : {
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    transition: {
                      type: 'spring',
                      stiffness: 360,
                      damping: 28,
                    },
                  }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0, transition: { duration: 0.01 } }
                : {
                    opacity: 0,
                    scale: 0.95,
                    y: 12,
                    transition: {
                      duration: 0.2,
                      ease: [0.22, 1, 0.36, 1],
                    },
                  }
            }
            onClick={(e) => e.stopPropagation()}
            className={cn(
              'relative w-full overflow-hidden rounded-2xl bg-white dark:bg-[#151C2E] border-[1.5px] border-slate-300 dark:border-slate-700/80 border-b-4 border-b-slate-300/90 dark:border-b-slate-950 shadow-2xl dark:shadow-[0_24px_60px_rgba(0,0,0,0.65)] text-text-primary transition-colors duration-200',
              maxWidthClass ?? SIZE_CLASSES[size],
              panelClassName,
            )}
          >
            {accent !== 'none' && (
              <div
                aria-hidden="true"
                className={cn('h-1.5 w-full shrink-0', ACCENT_STRIP_CLASSES[accent])}
              />
            )}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
