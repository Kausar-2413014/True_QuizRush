'use client';

import React from 'react';
import { Icon } from '@iconify/react';
import { APP_ICONS, AppIconName } from './app-icon-data';

export type { AppIconName };

interface AppIconProps {
  name: AppIconName;
  className?: string;
  title?: string;
}

export default function AppIcon({
  name,
  className = 'w-4 h-4',
  title,
}: AppIconProps) {
  return (
    <Icon
      icon={APP_ICONS[name]}
      className={`shrink-0 ${className}`}
      aria-hidden="true"
      {...(title ? { title } : {})}
    />
  );
}
