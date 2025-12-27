
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import { create } from 'zustand';
import { GameStatus, RUN_SPEED_BASE } from './types';

interface PlayerState {
  score: number;
  lives: number;
  maxLives: number;
  gemsCollected: number;
  hasDoubleJump: boolean;
  hasImmortality: boolean;
  isImmortalityActive: boolean;
}

interface GameState {
  status: GameStatus;
  p1: PlayerState;
  p2: PlayerState;
  speed: number;
  collectedLetters: number[]; 
  level: number;
  laneCount: number;
  distance: number;
  winner: 1 | 2 | null;

  // Actions
  startGame: () => void;
  restartGame: () => void;
  takeDamage: (playerId: 1 | 2) => void;
  collectGem: (playerId: 1 | 2, value: number) => void;
  collectLetter: (playerId: 1 | 2, index: number) => void;
  setDistance: (dist: number) => void;
  buyItem: (playerId: 1 | 2, type: string, cost: number) => boolean;
  advanceLevel: () => void;
  openShop: () => void;
  closeShop: () => void;
  activateImmortality: (playerId: 1 | 2) => void;
}

const initialPlayer = (): PlayerState => ({
  score: 0,
  lives: 3,
  maxLives: 3,
  gemsCollected: 0,
  hasDoubleJump: false,
  hasImmortality: false,
  isImmortalityActive: false,
});

const GEMINI_TARGET = ['G', 'E', 'M', 'I', 'N', 'I'];

export const useStore = create<GameState>((set, get) => ({
  status: GameStatus.MENU,
  p1: initialPlayer(),
  p2: initialPlayer(),
  speed: 0,
  collectedLetters: [],
  level: 1,
  laneCount: 5, // 2인용을 위해 기본 레인 확장
  distance: 0,
  winner: null,

  startGame: () => set({ 
    status: GameStatus.PLAYING, 
    p1: initialPlayer(),
    p2: initialPlayer(),
    speed: RUN_SPEED_BASE,
    collectedLetters: [],
    level: 1,
    laneCount: 5,
    distance: 0,
    winner: null
  }),

  restartGame: () => get().startGame(),

  takeDamage: (playerId) => {
    const state = get();
    const player = playerId === 1 ? state.p1 : state.p2;
    if (player.isImmortalityActive) return;

    if (player.lives > 1) {
      set({ 
        [playerId === 1 ? 'p1' : 'p2']: { ...player, lives: player.lives - 1 } 
      });
    } else {
      // 한 명이라도 죽으면 게임 종료 (경쟁 모드)
      set({ 
        [playerId === 1 ? 'p1' : 'p2']: { ...player, lives: 0 },
        status: GameStatus.GAME_OVER, 
        speed: 0,
        winner: playerId === 1 ? 2 : 1 
      });
    }
  },

  collectGem: (playerId, value) => {
    const player = playerId === 1 ? get().p1 : get().p2;
    set({
      [playerId === 1 ? 'p1' : 'p2']: { 
        ...player, 
        score: player.score + value, 
        gemsCollected: player.gemsCollected + 1 
      }
    });
  },

  collectLetter: (playerId, index) => {
    const { collectedLetters, level, speed, p1, p2 } = get();
    if (!collectedLetters.includes(index)) {
      const newLetters = [...collectedLetters, index];
      const speedIncrease = RUN_SPEED_BASE * 0.10;
      
      const player = playerId === 1 ? p1 : p2;
      set({ 
        collectedLetters: newLetters,
        speed: speed + speedIncrease,
        [playerId === 1 ? 'p1' : 'p2']: { ...player, score: player.score + 500 }
      });

      if (newLetters.length === GEMINI_TARGET.length) {
        if (level < 3) get().advanceLevel();
        else {
          const finalWinner = p1.score > p2.score ? 1 : 2;
          set({ status: GameStatus.VICTORY, winner: finalWinner });
        }
      }
    }
  },

  // Fix: Remaining definition of setDistance (duplicate removed from line 178)
  setDistance: (dist) => set({ distance: dist }),

  advanceLevel: () => {
    const { level, speed } = get();
    set({
      level: level + 1,
      laneCount: 7, // 레벨업 시 레인 더 확장
      speed: speed + RUN_SPEED_BASE * 0.40,
      collectedLetters: []
    });
  },

  openShop: () => set({ status: GameStatus.SHOP }),
  closeShop: () => set({ status: GameStatus.PLAYING }),

  buyItem: (playerId, type, cost) => {
    const player = playerId === 1 ? get().p1 : get().p2;
    if (player.score >= cost) {
      const updated = { ...player, score: player.score - cost };
      switch (type) {
        case 'DOUBLE_JUMP': updated.hasDoubleJump = true; break;
        case 'MAX_LIFE': updated.maxLives += 1; updated.lives += 1; break;
        case 'HEAL': updated.lives = Math.min(updated.lives + 1, updated.maxLives); break;
        case 'IMMORTAL': updated.hasImmortality = true; break;
      }
      set({ [playerId === 1 ? 'p1' : 'p2']: updated });
      return true;
    }
    return false;
  },

  activateImmortality: (playerId) => {
    const player = playerId === 1 ? get().p1 : get().p2;
    if (player.hasImmortality && !player.isImmortalityActive) {
      set({ [playerId === 1 ? 'p1' : 'p2']: { ...player, isImmortalityActive: true } });
      setTimeout(() => {
        const currentPlayer = playerId === 1 ? get().p1 : get().p2;
        set({ [playerId === 1 ? 'p1' : 'p2']: { ...currentPlayer, isImmortalityActive: false } });
      }, 5000);
    }
  },
}));
