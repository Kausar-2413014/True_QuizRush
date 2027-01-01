'use client';

import React, { useEffect, useRef, useState } from 'react';
import { safeDuration } from '@/app/lib/safe-motion';

export default function RollingCounter({
  from,
  to,
  suffix = '',
  duration = 700,
}: {
  from?: number;
  to: number;
  suffix?: string;
  duration?: number;
}) {
  const prevRef = useRef<number>(from !== undefined ? from : to);
  const [displayValue, setDisplayValue] = useState<number>(
    from !== undefined ? from : to
  );

  useEffect(() => {
    const startVal = from !== undefined ? from : prevRef.current;
    const endVal = to;

    if (startVal === endVal) {
      const t = setTimeout(() => {
        setDisplayValue(endVal);
        prevRef.current = endVal;
      }, 0);
      return () => clearTimeout(t);
    }

    const startTime = performance.now();
    const safeDurationMs = Math.max(1, safeDuration(duration, 700));
    let frameId = 0;
    const hasDecimals =
      !Number.isInteger(startVal) || !Number.isInteger(endVal);

    const animate = (now: number) => {
      const elapsed = Math.max(0, now - startTime);
      const progress = Math.min(1, elapsed / safeDurationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const rawCurrent = startVal + (endVal - startVal) * eased;
      const current = hasDecimals
        ? Math.round(rawCurrent * 100) / 100
        : Math.round(rawCurrent);
      setDisplayValue(current);

      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      } else {
        prevRef.current = endVal;
      }
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [from, to, duration]);

  return (
    <span>
      {displayValue}
      {suffix}
    </span>
  );
}
