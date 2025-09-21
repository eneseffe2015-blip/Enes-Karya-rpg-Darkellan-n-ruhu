
export interface Character {
  id: number;
  name: string;
  hp: number;
  maxHp: number;
  attackPower: number;
  specialAbility: {
    name: string;
    description: string;
    cooldown: number;
    currentCooldown: number;
  };
  imageUrl: string;
}

export interface Boss {
  name: string;
  description: string;
  hp: number;
  maxHp: number;
  attackPower: number;
  imageUrl: string;
}

export enum GameState {
  LOADING,
  START_SCREEN,
  DIALOGUE,
  COMBAT,
  BOSS_DEFEATED,
  CHAPTER_COMPLETE,
  GAME_OVER,
  VICTORY,
}

export enum Turn {
  PLAYER,
  BOSS,
}

export interface DialogueLine {
  speaker: string;
  text: string;
}
