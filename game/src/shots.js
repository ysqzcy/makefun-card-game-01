// Screenshot staging (?shot=title|table|victory|defeat): each scene is a
// state ordinary play reaches — a mid-duel table with a live intent and a
// half-built chain, the title, and the two end screens with real stats.

import { cardById } from './cards.js';
import { planKeeperTurn } from './keeper-ai.js';
import { pushLog } from './state.js';

function setHand(duelist, ids) {
  duelist.hand = ids.map((id) => cardById(id));
}

export function stageShot(name, state) {
  if (name === 'table') {
    state.round = 4;
    state.player.hp = 19;
    state.player.block = 6;
    state.player.ember = 4;
    state.player.maxEmber = 4;
    state.player.chainSuits = ['ember', 'gale'];
    state.player.lastSuit = 'ember';
    state.player.chainRun = 2;
    setHand(state.player, ['flame-arc', 'gust-cut', 'bulwark', 'riptide', 'kindle', 'crosswind']);
    state.keeper.hp = 17;
    state.keeper.block = 0;
    state.keeper.ember = 4;
    state.keeper.maxEmber = 4;
    setHand(state.keeper, ['cinder-jab', 'flame-arc', 'granite-wall', 'moonwell', 'gust-cut']);
    state.player.discard = ['gust-cut', 'bulwark', 'cinder-jab', 'moonwell', 'kindle', 'gust-cut']
      .map((id) => cardById(id));
    state.player.deck = state.player.deck.slice(0, 14);
    state.lastPlayed = { card: cardById('cinder-jab'), by: 'player', resonant: true };
    state.log = [];
    pushLog(state, 'Round 4 — ember refills to 4.');
    pushLog(state, 'The Keeper telegraphs its plan in violet.');
    pushLog(state, 'You play ▲ Cinder Jab — Resonance!');
    pushLog(state, "The Keeper's block absorbs 3.");
    planKeeperTurn(state);
    return 'table';
  }
  if (name === 'victory' || name === 'defeat') {
    const won = name === 'victory';
    state.round = won ? 7 : 6;
    state.player.hp = won ? 9 : 0;
    state.keeper.hp = won ? 0 : 11;
    state.phase = 'over';
    state.winner = won ? 'player' : 'keeper';
    state.stats = {
      damageDealt: won ? 41 : 23, damageTaken: won ? 17 : 26,
      cardsPlayed: won ? 19 : 15, bestChain: 3, weaves: won ? 4 : 2, snuffs: 2,
    };
    return name;
  }
  return 'title';
}
