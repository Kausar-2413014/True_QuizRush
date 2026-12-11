'use client';

import React, { useState } from 'react';
import { Flame } from 'lucide-react';
import { resolveAvatarUrl } from '@/app/lib/avatars';

interface UserAvatarProps {
  avatarUrl?: string | null;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<
  NonNullable<UserAvatarProps['size']>,
  { outer: string; radius: string; innerRadius: string; icon: string }
> = {
  xs: {
    outer: 'w-8 h-8',
    radius: 'rounded-lg',
    innerRadius: 'rounded-[6px]',
    icon: 'w-3.5 h-3.5',
  },
  sm: {
    outer: 'w-9 h-9',
    radius: 'rounded-xl',
    innerRadius: 'rounded-[10px]',
    icon: 'w-4 h-4',
  },
  md: {
    outer: 'w-12 h-12',
    radius: 'rounded-2xl',
    innerRadius: 'rounded-[14px]',
    icon: 'w-6 h-6',
  },
  lg: {
    outer: 'w-16 h-16',
    radius: 'rounded-2xl',
    innerRadius: 'rounded-[14px]',
    icon: 'w-8 h-8',
  },
  xl: {
    outer: 'w-24 h-24',
    radius: 'rounded-3xl',
    innerRadius: 'rounded-[22px]',
    icon: 'w-11 h-11',
  },
};

export default function UserAvatar({
  avatarUrl,
  name = 'User',
  size = 'md',
  className = '',
}: UserAvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const resolved = resolveAvatarUrl(avatarUrl);
  const s = SIZE_CLASSES[size];
  const showImage = Boolean(resolved && failedUrl !== resolved);

  return (
    <div
      className={`${s.outer} ${s.radius} shrink-0 bg-linear-to-tr from-cyan-400 to-purple-500 p-0.5 shadow-lg ${className}`}
    >
      <div
        className={`w-full h-full bg-[#0b1026] ${s.innerRadius} overflow-hidden flex items-center justify-center`}
      >
        {showImage && resolved ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={resolved}
            alt={`Foto profil ${name}`}
            onError={() => setFailedUrl(resolved)}
            className="w-full h-full object-cover"
          />
        ) : (
          <Flame className={`${s.icon} text-orange-400`} />
        )}
      </div>
    </div>
  );
}
