// Emberline match state: two duelists, their decks and hands, the round,
// the Keeper's telegraphed plan, the duel log and running stats.

import { buildDeck } from './cards.js';

export const DIFFICULTIES = {
  calm: { label: 'Calm', keeperHp: 24, keeperEmberBonus: 0, keeperNoise: 2.6 },
  duel: { label: 'Duel', keeperHp: 32, keeperEmberBonus: 0, keeperNoise: 0.4 },
  storm: { label: 'Storm', keeperHp: 38, keeperEmberBonus: 1, keeperNoise: 0 },
};

export const PLAYER_HP = 26;
export const HAND_LIMIT = 8;

function makeDuelist(key, name, maxHp, rng) {
  return {
    key, name, hp: maxHp, maxHp, block: 0, thorns: 0,
    ember: 0, maxEmber: 0,
    hand: [], deck: buildDeck(rng), discard: [],
    chainSuits: [], lastSuit: null, chainRun: 0, weaveUsed: false,
  };
}

/** Ember refills each round and grows as the duel heats up: 3, 3, 4, 4, 5… */
export function emberForRound(round, bonus = 0) {
  return Math.min(3 + Math.floor((round - 1) / 2), 6) + bonus;
}

export function createMatch(difficultyKey, rng) {
  const difficulty = DIFFICULTIES[difficultyKey] ?? DIFFICULTIES.duel;
  const state = {
    difficultyKey, difficulty, rng,
    round: 1, phase: 'player', winner: null,
    player: makeDuelist('player', 'You', PLAYER_HP, rng),
    keeper: makeDuelist('keeper', 'The Keeper', difficulty.keeperHp, rng),
    plan: [], log: [], lastPlayed: null,
    stats: { damageDealt: 0, damageTaken: 0, cardsPlayed: 0, bestChain: 1, weaves: 0, snuffs: 0 },
  };
  drawCards(state, state.player, 5);
  drawCards(state, state.keeper, 5);
  beginRound(state, true);
  return state;
}

/** Start-of-round upkeep: block and thorns fade, ember refills, hands top up. */
export function beginRound(state, opening = false) {
  for (const duelist of [state.player, state.keeper]) {
    duelist.block = 0;
    duelist.thorns = 0;
    duelist.chainSuits = [];
    duelist.lastSuit = null;
    duelist.chainRun = 0;
    duelist.weaveUsed = false;
  }
  state.player.maxEmber = emberForRound(state.round);
  state.player.ember = state.player.maxEmber;
  state.keeper.maxEmber = emberForRound(state.round, state.difficulty.keeperEmberBonus);
  state.keeper.ember = state.keeper.maxEmber;
  if (!opening) {
    drawCards(state, state.player, 2);
    drawCards(state, state.keeper, 2);
  }
  state.phase = 'player';
}

export function drawCards(state, duelist, count) {
  const drawn = [];
  for (let i = 0; i < count; i++) {
    if (duelist.hand.length >= HAND_LIMIT) break;
    if (duelist.deck.length === 0) {
      if (duelist.discard.length === 0) break;
      duelist.deck = shuffle(state.rng, duelist.discard.splice(0));
      pushLog(state, `${duelist.name} reshuffles the discard into a fresh deck.`);
    }
    const card = duelist.deck.pop();
    duelist.hand.push(card);
    drawn.push(card);
  }
  return drawn;
}

function shuffle(rng, cards) {
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

export function pushLog(state, line) {
  state.log.unshift(line);
  state.log = state.log.slice(0, 6);
}

export function foeOf(state, duelist) {
  return duelist.key === 'player' ? state.keeper : state.player;
}
