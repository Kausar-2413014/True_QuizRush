'use client';

import React from 'react';
import { motion, useReducedMotion, type Transition } from 'motion/react';
import { cn } from '@/lib/utils';

export interface BorderBeamProps {
  size?: number;
  duration?: number;
  delay?: number;
  colorFrom?: string;
  colorTo?: string;
  transition?: Transition;
  className?: string;
  style?: React.CSSProperties;
  reverse?: boolean;
  initialOffset?: number;
  borderRadius?: number;
}

export function BorderBeam({
  className,
  size = 84,
  delay = 0,
  duration = 7,
  colorFrom = '#F59E0B',
  colorTo = '#F97316',
  transition,
  style,
  reverse = false,
  initialOffset = 0,
  borderRadius = 16,
}: BorderBeamProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit]"
    >
      <motion.div
        className={cn('absolute aspect-square rounded-full', className)}
        style={{
          width: size,
          offsetPath: `rect(0 auto auto 0 round ${borderRadius}px)`,
          background: `radial-gradient(circle, ${colorFrom} 0%, ${colorTo} 48%, transparent 72%)`,
          ...style,
        }}
        initial={{ offsetDistance: `${initialOffset}%` }}
        animate={{
          offsetDistance: reverse
            ? [`${100 - initialOffset}%`, `${-initialOffset}%`]
            : [`${initialOffset}%`, `${100 + initialOffset}%`],
        }}
        transition={{
          repeat: Infinity,
          ease: 'linear',
          duration,
          delay: -delay,
          ...transition,
        }}
      />
    </div>
  );
}
