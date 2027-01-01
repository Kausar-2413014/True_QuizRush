'use client';

import React from 'react';
import { Icon, addIcon } from '@iconify/react';
import { APP_ICON_DATA, type AppIconName } from './app-icon-data';

// Daftarkan seluruh subset ikon ke registry lokal Iconify (100% offline, tanpa network fetch)
let iconsRegistered = false;
function ensureIconsRegistered() {
  if (iconsRegistered) return;
  for (const [name, data] of Object.entries(APP_ICON_DATA)) {
    addIcon(name, data);
  }
  iconsRegistered = true;
}

ensureIconsRegistered();

export type { AppIconName };

export interface AppIconProps {
  name: AppIconName;
  size?: number | string;
  className?: string;
  'aria-hidden'?: boolean;
  'aria-label'?: string;
}

export default function AppIcon({
  name,
  size = 20,
  className,
  'aria-hidden': ariaHidden = true,
  'aria-label': ariaLabel,
}: AppIconProps) {
  ensureIconsRegistered();

  return (
    <Icon
      icon={name}
      width={size}
      height={size}
      inline={false}
      aria-hidden={ariaLabel ? undefined : ariaHidden}
      aria-label={ariaLabel}
      className={className ? `shrink-0 ${className}` : 'shrink-0'}
    />
  );
}
