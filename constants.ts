
import { Character } from './types';

export const INITIAL_CHARACTERS: Character[] = [
  {
    id: 1,
    name: "Enes Efe",
    hp: 120,
    maxHp: 120,
    attackPower: 25,
    specialAbility: {
      name: "Cesur Vuruş",
      description: "Deals massive damage to a single target.",
      cooldown: 3,
      currentCooldown: 0,
    },
    imageUrl: "https://picsum.photos/seed/enes/200/300",
  },
  {
    id: 2,
    name: "Karya",
    hp: 90,
    maxHp: 90,
    attackPower: 15,
    specialAbility: {
      name: "İlahi Işık",
      description: "Heals all allies for a moderate amount.",
      cooldown: 4,
      currentCooldown: 0,
    },
    imageUrl: "https://picsum.photos/seed/karya/200/300",
  },
  {
    id: 3,
    name: "Uygar",
    hp: 100,
    maxHp: 100,
    attackPower: 20,
    specialAbility: {
      name: "Sarsılmaz Savunma",
      description: "Reduces incoming damage for all allies for 2 turns.",
      cooldown: 5,
      currentCooldown: 0,
    },
    imageUrl: "https://picsum.photos/seed/uygar/200/300",
  },
  {
    id: 4,
    name: "Temple Guardian",
    hp: 150,
    maxHp: 150,
    attackPower: 18,
    specialAbility: {
      name: "Kadim Mühür",
      description: "A powerful blow that can stun the enemy for one turn.",
      cooldown: 4,
      currentCooldown: 0,
    },
    imageUrl: "https://picsum.photos/seed/guardian/200/300",
  },
];

export const TOTAL_BOSSES = 10;
