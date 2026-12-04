import React from 'react';
import {
  Clock,
  CloudFog,
  Coins,
  Dices,
  Filter,
  Flame,
  Gauge,
  Heart,
  Hourglass,
  KeyRound,
  Lightbulb,
  Rocket,
  RotateCcw,
  Scissors,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Shuffle,
  SkipForward,
  Snowflake,
  SpellCheck2,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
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
    border:
      'border-cyan-500/35 hover:border-cyan-400 hover:shadow-[0_0_24px_rgba(34,211,238,0.22)]',
    iconGlow: 'drop-shadow-[0_0_12px_rgba(34,211,238,0.75)]',
    iconColor: 'text-cyan-300',
    iconHalo: 'bg-cyan-500/15 border-cyan-400/40',
    headingColor: 'text-cyan-400',
  },
  purple: {
    border:
      'border-purple-500/35 hover:border-purple-400 hover:shadow-[0_0_24px_rgba(168,85,247,0.25)]',
    iconGlow: 'drop-shadow-[0_0_12px_rgba(192,132,252,0.8)]',
    iconColor: 'text-purple-300',
    iconHalo: 'bg-purple-500/15 border-purple-400/40',
    headingColor: 'text-purple-300',
  },
};

export function renderPowerUpIcon(
  iconKey: ShopIconKey,
  className = 'w-9 h-9'
) {
  switch (iconKey) {
    case 'scissors':
      return <Scissors className={className} />;
    case 'lightbulb':
      return <Lightbulb className={className} />;
    case 'filter':
      return <Filter className={className} />;
    case 'key':
      return <KeyRound className={className} />;
    case 'users':
      return <Users className={className} />;
    case 'spellcheck':
      return <SpellCheck2 className={className} />;
    case 'clock_plus':
      return <Clock className={className} />;
    case 'snowflake':
      return <Snowflake className={className} />;
    case 'skip_forward':
      return <SkipForward className={className} />;
    case 'shuffle':
      return <Shuffle className={className} />;
    case 'hourglass':
      return <Hourglass className={className} />;
    case 'coins':
      return <Coins className={className} />;
    case 'zap':
      return <Zap className={className} />;
    case 'trending_up':
      return <TrendingUp className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'rocket':
      return <Rocket className={className} />;
    case 'gauge':
      return <Gauge className={className} />;
    case 'shield':
      return <Shield className={className} />;
    case 'rotate_ccw':
      return <RotateCcw className={className} />;
    case 'shield_check':
      return <ShieldCheck className={className} />;
    case 'heart':
      return <Heart className={className} />;
    case 'cloud_fog':
      return <CloudFog className={className} />;
    case 'dices':
      return <Dices className={className} />;
    case 'shield_alert':
      return <ShieldAlert className={className} />;
    default:
      return <Zap className={className} />;
  }
}
