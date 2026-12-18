// Emberline rules: playing a card, Resonance chains, three-suit Weaves,
// block, thorns, snuffing the foe's hand, and who wins when a lantern dies.

import { SUITS, resonates } from './cards.js';
import { drawCards, foeOf, pushLog } from './state.js';

export const RESONANCE_BONUS = 3;
export const THORNS_AMOUNT = 3;

/** A card's numeric power, grown by Resonance when it follows its own suit. */
export function effectivePower(card, resonant) {
  return card.power + (resonant && resonates(card) ? RESONANCE_BONUS : 0);
}

export function isResonant(duelist, card) {
  return duelist.lastSuit === card.suit;
}

/**
 * Play one card from a duelist's hand. Mutates the match and returns the
 * events the presentation layer should show (damage numbers, heals, tears).
 */
export function playCard(state, actor, cardUid) {
  const index = actor.hand.findIndex((card) => card.uid === cardUid);
  if (index === -1) return { ok: false, reason: 'not-in-hand', events: [] };
  const card = actor.hand[index];
  if (card.cost > actor.ember) return { ok: false, reason: 'ember', events: [] };

  const foe = foeOf(state, actor);
  const resonant = isResonant(actor, card);
  const power = effectivePower(card, resonant);
  const events = [];

  actor.hand.splice(index, 1);
  actor.ember -= card.cost;
  actor.discard.push(card);
  state.lastPlayed = { card, by: actor.key, resonant };
  if (actor.key === 'player') state.stats.cardsPlayed += 1;

  const glyph = SUITS[card.suit].glyph;
  pushLog(state, `${actor.name} plays ${glyph} ${card.name}${resonant ? ' — Resonance!' : ''}.`);

  switch (card.kind) {
    case 'strike':
    case 'pierce':
    case 'leech': {
      const dealt = dealDamage(state, actor, foe, power, card.kind === 'pierce', events);
      if (card.kind === 'leech' && dealt > 0) heal(state, actor, Math.ceil(dealt / 2), events);
      break;
    }
    case 'guard':
      gainBlock(actor, power, events);
      if (card.heal) heal(state, actor, card.heal + (resonant ? 2 : 0), events);
      break;
    case 'ward':
      gainBlock(actor, power, events);
      actor.thorns = Math.max(actor.thorns, THORNS_AMOUNT);
      events.push({ type: 'thorns-up', target: actor.key, amount: actor.thorns });
      break;
    case 'mend':
      heal(state, actor, power, events);
      break;
    case 'kindle': {
      const gained = 2 + (resonant ? 1 : 0);
      actor.ember += gained;
      events.push({ type: 'ember', target: actor.key, amount: gained });
      drawCards(state, actor, 1);
      break;
    }
    case 'snuff': {
      const torn = tearRandomCard(state, foe);
      if (torn) {
        events.push({ type: 'snuff', target: foe.key, card: torn });
        if (actor.key === 'player') state.stats.snuffs += 1;
      }
      if (resonant && foe.block > 0) {
        const stripped = Math.min(4, foe.block);
        foe.block -= stripped;
        events.push({ type: 'block-strip', target: foe.key, amount: stripped });
      }
      break;
    }
    default:
      break;
  }
  if (card.draw) drawCards(state, actor, card.draw);

  // Combo bookkeeping: same-suit runs feed Resonance, three suits Weave.
  actor.chainRun = resonant ? actor.chainRun + 1 : 1;
  actor.lastSuit = card.suit;
  if (!actor.chainSuits.includes(card.suit)) actor.chainSuits.push(card.suit);
  if (actor.key === 'player') {
    state.stats.bestChain = Math.max(state.stats.bestChain, actor.chainRun);
  }
  let weave = false;
  if (!actor.weaveUsed && actor.chainSuits.length >= 3) {
    actor.weaveUsed = true;
    weave = true;
    actor.ember += 1;
    drawCards(state, actor, 1);
    events.push({ type: 'weave', target: actor.key });
    pushLog(state, `${actor.name} weaves three suits — draws a card, gains an ember.`);
    if (actor.key === 'player') state.stats.weaves += 1;
  }

  checkWinner(state);
  return { ok: true, card, resonant, weave, events };
}

function dealDamage(state, attacker, defender, amount, pierce, events) {
  let remaining = amount;
  let blocked = 0;
  if (!pierce && defender.block > 0) {
    blocked = Math.min(defender.block, remaining);
    defender.block -= blocked;
    remaining -= blocked;
  }
  defender.hp = Math.max(0, defender.hp - remaining);
  events.push({ type: 'damage', target: defender.key, amount: remaining, blocked, pierce });
  if (attacker.key === 'player') state.stats.damageDealt += remaining;
  if (defender.key === 'player') state.stats.damageTaken += remaining;
  if (blocked > 0) pushLog(state, `${defender.name}'s block absorbs ${blocked}.`);
  if (remaining > 0) pushLog(state, `${defender.name} takes ${remaining} damage.`);

  // Thorns bite the attacker once per hit, through their own block as usual.
  if (defender.thorns > 0 && defender.hp > 0) {
    const bite = defender.thorns;
    const absorbed = Math.min(attacker.block, bite);
    attacker.block -= absorbed;
    const through = bite - absorbed;
    attacker.hp = Math.max(0, attacker.hp - through);
    events.push({ type: 'thorns', target: attacker.key, amount: through, blocked: absorbed });
    pushLog(state, `Thorns bite ${attacker.name} for ${through}.`);
    if (attacker.key === 'player') state.stats.damageTaken += through;
    if (defender.key === 'player') state.stats.damageDealt += through;
  }
  return remaining;
}

function gainBlock(actor, amount, events) {
  actor.block += amount;
  events.push({ type: 'block', target: actor.key, amount });
}

function heal(state, actor, amount, events) {
  const healed = Math.min(amount, actor.maxHp - actor.hp);
  actor.hp += healed;
  events.push({ type: 'heal', target: actor.key, amount: healed });
  if (healed > 0) pushLog(state, `${actor.name} mends ${healed}.`);
}

/** Tear a random card from a hand; a torn plan card shrinks the intent. */
export function tearRandomCard(state, victim) {
  if (victim.hand.length === 0) return null;
  const index = Math.floor(state.rng() * victim.hand.length);
  const [torn] = victim.hand.splice(index, 1);
  victim.discard.push(torn);
  if (victim.key === 'keeper') {
    state.plan = state.plan.filter((uid) => uid !== torn.uid);
  }
  pushLog(state, `${SUITS[torn.suit].glyph} ${torn.name} is torn from ${victim.name === 'You' ? 'your' : `${victim.name}'s`} hand!`);
  return torn;
}

export function checkWinner(state) {
  if (state.winner) return state.winner;
  if (state.keeper.hp <= 0) state.winner = 'player';
  else if (state.player.hp <= 0) state.winner = 'keeper';
  if (state.winner) state.phase = 'over';
  return state.winner;
}
