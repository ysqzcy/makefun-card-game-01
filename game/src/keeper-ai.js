// The Keeper's brain: it plans its whole turn in the open at the start of
// yours (that plan is the glowing intent you counter), searching every
// affordable sequence for the line that hurts, guards and mends best.

import { SUITS } from './cards.js';
import { effectivePower } from './rules.js';

/** Rough damage the player could deal next turn, for valuing Keeper block. */
function playerThreat(state) {
  const strikes = state.player.hand
    .filter((card) => ['strike', 'leech', 'pierce'].includes(card.kind))
    .sort((a, b) => b.power - a.power);
  let ember = state.player.maxEmber + 1;
  let total = 0;
  for (const card of strikes) {
    if (card.cost <= ember) { ember -= card.cost; total += card.power; }
  }
  return total;
}

function simulateValue(state, sequence) {
  const keeper = state.keeper;
  const player = state.player;
  let ember = keeper.ember;
  let lastSuit = null;
  const suits = new Set();
  let weaveUsed = false;
  let damage = 0; let block = 0; let healed = 0; let tricks = 0; let thorns = 0;
  let playerBlock = player.block;
  const keeperHp = keeper.hp;

  for (const card of sequence) {
    if (card.cost > ember) return -Infinity;
    ember -= card.cost;
    const resonant = lastSuit === card.suit;
    const power = effectivePower(card, resonant);
    switch (card.kind) {
      case 'strike': case 'leech': {
        const through = Math.max(0, power - playerBlock);
        playerBlock = Math.max(0, playerBlock - power);
        damage += through;
        if (card.kind === 'leech') healed += Math.min(Math.ceil(through / 2), keeper.maxHp - keeperHp);
        break;
      }
      case 'pierce': damage += power; break;
      case 'guard':
        block += power;
        if (card.heal) healed += Math.min(card.heal, keeper.maxHp - keeperHp);
        break;
      case 'ward': block += power; thorns = 3; break;
      case 'mend': healed += Math.min(power, keeper.maxHp - keeperHp); break;
      case 'kindle': ember += 2 + (resonant ? 1 : 0); tricks += 1.4; break;
      case 'snuff': tricks += 2.7; break;
      default: break;
    }
    if (card.draw) tricks += 1.5 * card.draw;
    lastSuit = card.suit;
    suits.add(card.suit);
    if (!weaveUsed && suits.size >= 3) { weaveUsed = true; ember += 1; tricks += 1.8; }
  }

  const lethal = damage >= player.hp ? 120 : 0;
  const usefulBlock = Math.min(block, playerThreat(state) + 5);
  const wastedBlock = Math.max(0, block - usefulBlock);
  const noise = state.difficulty.keeperNoise;
  const jitter = noise > 0 ? (state.rng() - 0.5) * 2 * noise : 0;
  return lethal
    + damage * 1.05
    + healed * 0.9
    + usefulBlock * 0.58
    + wastedBlock * 0.12
    + tricks
    + thorns * 0.9
    - ember * 0.22
    + jitter;
}

/** Search every play sequence (hands are small) for the Keeper's best line. */
export function planKeeperTurn(state) {
  const hand = state.keeper.hand;
  let best = [];
  let bestValue = simulateValue(state, []);
  const search = (chosen, remaining) => {
    const value = simulateValue(state, chosen);
    if (value > bestValue) { bestValue = value; best = [...chosen]; }
    for (let i = 0; i < remaining.length; i++) {
      const card = remaining[i];
      const spent = chosen.reduce((sum, c) => sum + c.cost, 0);
      const kindleGain = chosen.filter((c) => c.kind === 'kindle').length * 2;
      if (spent + card.cost > state.keeper.ember + kindleGain + 1) continue;
      chosen.push(card);
      search(chosen, remaining.filter((_, j) => j !== i));
      chosen.pop();
    }
  };
  search([], hand);
  state.plan = best.map((card) => card.uid);
  return state.plan;
}

/** Totals behind the intent panel, in the exact order the Keeper will play. */
export function intentSummary(state) {
  const byUid = new Map(state.keeper.hand.map((card) => [card.uid, card]));
  const planned = state.plan.map((uid) => byUid.get(uid)).filter(Boolean);
  let damage = 0; let block = 0; let heal = 0; let tricks = 0;
  let lastSuit = null;
  const suits = new Set();
  for (const card of planned) {
    const power = effectivePower(card, lastSuit === card.suit);
    if (['strike', 'leech', 'pierce'].includes(card.kind)) damage += power;
    else if (card.kind === 'guard' || card.kind === 'ward') { block += power; if (card.heal) heal += card.heal; }
    else if (card.kind === 'mend') heal += power;
    else tricks += 1;
    lastSuit = card.suit;
    suits.add(card.suit);
  }
  const snuffPlanned = planned.some((card) => card.kind === 'snuff');
  let text;
  if (planned.length === 0) {
    text = 'It watches, and waits. Strike freely this turn.';
  } else if (damage >= state.player.hp + state.player.block) {
    text = `Lethal is coming — ${damage} damage against your ${state.player.hp} ♥. Guard, mend, or end it first!`;
  } else if (damage > 0 && state.player.block >= damage) {
    text = `Your ${state.player.block} block swallows its ${damage} damage whole.`;
  } else if (damage > 0) {
    const through = damage - state.player.block;
    text = state.player.block > 0
      ? `${damage} damage is coming; your block leaves ${through} through. Add guard or snuff a glowing card.`
      : `It will strike for ${damage}. Guard up, or tear a glowing card from its hand.`;
  } else if (block > 0 && heal > 0) {
    text = `No attack — it guards ${block} and mends ${heal}. Pierce it or build a bigger chain.`;
  } else if (block > 0) {
    text = `No attack — it raises ${block} block. Quake Fist ignores block entirely.`;
  } else {
    text = 'It is up to tricks, not damage. Press your advantage.';
  }
  if (snuffPlanned && planned.length > 0) {
    text += ' A Crosswind will tear a card from your hand!';
  }
  return { planned, damage, block, heal, tricks, text, suits: [...suits] };
}

export function plannedSuitGlyphs(state) {
  return intentSummary(state).planned.map((card) => SUITS[card.suit].glyph).join(' ');
}
