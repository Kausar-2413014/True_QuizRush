import React from 'react';
import AppIcon, { AppIconName } from '@/app/components/AppIcon';
import { ShopIconKey } from '../catalog';

export const CARD_ACCENT_STYLES: Record<
  'cyan' | 'purple',
  {
    border: string;
    iconGlow: string;
    iconColor: string;
    iconHalo: string;
    headingColor: string;
  }
> = {
  cyan: {
    border: 'border-[#C4D2E1] hover:border-[#557392]',
    iconGlow: '',
    iconColor: 'text-[#112A46]',
    iconHalo: 'bg-[#E1E8F0] border-[#C4D2E1]',
    headingColor: 'text-[#F2F6FB]',
  },
  purple: {
    border: 'border-[#C4D2E1] hover:border-[#34506D]',
    iconGlow: '',
    iconColor: 'text-[#34506D]',
    iconHalo: 'bg-[#E1E8F0] border-[#C4D2E1]',
    headingColor: 'text-[#C4D2E1]',
  },
};

const POWERUP_ICON_MAP: Record<ShopIconKey, AppIconName> = {
  scissors: 'fluent-emoji-flat:scissors',
  lightbulb: 'fluent-color:lightbulb-24',
  filter: 'fluent-emoji-flat:magnifying-glass-tilted-right',
  key: 'fluent-emoji-flat:old-key',
  users: 'fluent-color:person-starburst-24',
  spellcheck: 'fluent-color:lightbulb-checkmark-24',
  clock_plus: 'fluent-color:clock-24',
  snowflake: 'fluent-emoji-flat:snowflake',
  skip_forward: 'fluent-emoji-flat:fast-forward-button',
  shuffle: 'fluent-emoji-flat:shuffle-tracks-button',
  hourglass: 'fluent-emoji-flat:hourglass-done',
  coins: 'fluent-color:coin-multiple-24',
  zap: 'fluent-emoji-flat:high-voltage',
  trending_up: 'fluent-emoji-flat:chart-increasing',
  flame: 'fluent-emoji-flat:fire',
  rocket: 'fluent-emoji-flat:rocket',
  gauge: 'fluent-emoji-flat:stopwatch',
  shield: 'fluent-color:shield-24',
  rotate_ccw: 'fluent-emoji-flat:counterclockwise-arrows-button',
  shield_check: 'fluent-color:shield-checkmark-24',
  heart: 'fluent-color:heart-24',
  gamepad: 'fluent-emoji-flat:video-game',
  sparkles: 'fluent-emoji-flat:sparkles',
  crown: 'fluent-emoji-flat:crown',
};

export function renderPowerUpIcon(
  iconKey: ShopIconKey,
  className = 'w-9 h-9'
) {
  const iconName = POWERUP_ICON_MAP[iconKey] || 'fluent-emoji-flat:high-voltage';
  return <AppIcon name={iconName} className={className} />;
}
