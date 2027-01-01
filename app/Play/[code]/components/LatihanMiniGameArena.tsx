'use client';

import React from 'react';
import {
  AlchemistPotionPg,
  BridgeBuilderEsai,
  CutWireBomPg,
  CyberGateCatcherPg,
  CyberSafeDialPg,
  CyberWordForgeEsai,
  LatihanMiniGameArenaProps,
  MazeRunnerPg,
  MemoryFlipPg,
  NeonArcheryPg,
  PuzzleTilePg,
  RocketLaunchEsai,
  SpaceShootPg,
  VaultCrackerEsai,
} from './minigames';

export type { LatihanMiniGameArenaProps } from './minigames';

// ============================================================================
// ROUTER UTAMA 13 MINI-GAME (9 PG + 4 ESAI)
// Dipakai bersama oleh /Play/[code] (LatihanArenaView) & /Createquiz (MiniGameSandboxModal)
// ============================================================================
export default function LatihanMiniGameArena(props: LatihanMiniGameArenaProps) {
  const qKey = props.question.id;
  switch (props.miniGameId) {
    case 'maze_pg':
      return <MazeRunnerPg key={qKey} {...props} />;
    case 'cut_wire_pg':
      return <CutWireBomPg key={qKey} {...props} />;
    case 'puzzle_pg':
      return <PuzzleTilePg key={qKey} {...props} />;
    case 'meteor_shoot_pg':
      return <SpaceShootPg key={qKey} {...props} />;
    case 'card_flip_pg':
      return <MemoryFlipPg key={qKey} {...props} />;
    case 'safe_dial_pg':
      return <CyberSafeDialPg key={qKey} {...props} />;
    case 'potion_mix_pg':
      return <AlchemistPotionPg key={qKey} {...props} />;
    case 'rhythm_catch_pg':
      return <CyberGateCatcherPg key={qKey} {...props} />;
    case 'archery_target_pg':
      return <NeonArcheryPg key={qKey} {...props} />;
    case 'cipher_lock_esai':
      return <VaultCrackerEsai key={qKey} {...props} />;
    case 'bridge_builder_esai':
      return <BridgeBuilderEsai key={qKey} {...props} />;
    case 'word_forge_esai':
      return <CyberWordForgeEsai key={qKey} {...props} />;
    case 'rocket_launch_esai':
      return <RocketLaunchEsai key={qKey} {...props} />;
    default:
      return null;
  }
}
