'use client';

import React from 'react';
import { motion, useReducedMotion, type HTMLMotionProps } from 'motion/react';
import { cn } from '@/lib/utils';
import { safeDuration, safeTransformTemplate } from '@/app/lib/safe-motion';

export interface ShinyButtonProps extends HTMLMotionProps<'button'> {
  children: React.ReactNode;
  className?: string;
}

export function ShinyButton({
  children,
  className,
  disabled,
  ...props
}: ShinyButtonProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.button
      disabled={disabled}
      transformTemplate={safeTransformTemplate}
      whileTap={disabled || prefersReducedMotion ? undefined : { scale: 0.985 }}
      className={cn(
        'relative overflow-hidden transition-all cursor-pointer',
        className,
      )}
      {...props}
    >
      {!disabled && !prefersReducedMotion && (
        <motion.span
          aria-hidden="true"
          transformTemplate={safeTransformTemplate}
          className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/35 to-transparent skew-x-[-20deg]"
          animate={{ x: ['-120%', '220%'] }}
          transition={{
            repeat: Infinity,
            repeatDelay: 2.6,
            duration: safeDuration(1.15, 1.15),
            ease: 'easeInOut',
          }}
        />
      )}
      <span className="relative z-10 inline-flex items-center justify-center gap-1.5">
        {children}
      </span>
    </motion.button>
  );
}
