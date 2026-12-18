// Emberline rendering: card faces, both open hands, health and ember,
// the Keeper's intent panel, your combo chain, piles and the duel log.

import { SUITS, KIND_LABEL } from './cards.js';
import { kindIcon, suitArt, uiIcon } from './artwork.js';
import { intentSummary } from './keeper-ai.js';
import { effectivePower, isResonant } from './rules.js';

const seenUids = { player: new Set(), keeper: new Set() };

/** One card face. `powerOverride` shows the Resonance-grown number. */
export function cardElement(card, { keyHint = null, powerOverride = null } = {}) {
  const suit = SUITS[card.suit];
  const el = document.createElement('div');
  el.className = 'card';
  el.dataset.uid = String(card.uid);
  el.style.setProperty('--suit', suit.color);
  el.style.setProperty('--suit-deep', suit.deep);
  el.style.setProperty('--art', suit.art);
  const power = powerOverride ?? card.power;
  el.innerHTML = `
    <div class="cost-orb">${card.cost}</div>
    <div class="suit-glyph">${suit.glyph}</div>
    <div class="card-name">${card.name}</div>
    <div class="card-art">${suitArt(card.suit)}</div>
    <div class="card-kind">${kindIcon(card.kind)}${KIND_LABEL[card.kind]} · ${suit.name.toUpperCase()}</div>
    <div class="card-text">${card.text}</div>
    ${power > 0 ? `<div class="card-power">${kindIcon(card.kind)}${power}</div>` : ''}
    ${keyHint !== null ? `<div class="key-hint">${keyHint}</div>` : ''}`;
  el.title = `${card.name} — ${card.text}`;
  return el;
}

function fanTilt(index, count) {
  if (count <= 1) return 0;
  return (index - (count - 1) / 2) * 2.4;
}

export function renderHands(refs, state, { onPlayCard, focusedIndex }) {
  // Keeper hand: face-up, planned cards glowing with an intent marker.
  refs.keeperHand.innerHTML = '';
  state.keeper.hand.forEach((card, index) => {
    const el = cardElement(card);
    if (state.plan.includes(card.uid)) el.classList.add('planned');
    el.style.transform = `rotate(${fanTilt(index, state.keeper.hand.length)}deg)${state.plan.includes(card.uid) ? ' translateY(13px)' : ''}`;
    if (!seenUids.keeper.has(card.uid)) el.style.animationDelay = `${index * 70}ms`;
    else el.style.animation = 'none';
    refs.keeperHand.appendChild(el);
  });
  seenUids.keeper = new Set(state.keeper.hand.map((card) => card.uid));

  // Player hand: click or number keys; unaffordable cards dim, the next
  // Resonance card glows with its grown power already showing.
  refs.playerHand.innerHTML = '';
  state.player.hand.forEach((card, index) => {
    const resonant = state.phase === 'player' && isResonant(state.player, card);
    const el = cardElement(card, {
      keyHint: index + 1,
      powerOverride: resonant ? effectivePower(card, true) : null,
    });
    if (card.cost > state.player.ember || state.phase !== 'player') el.classList.add('unaffordable');
    if (resonant && card.cost <= state.player.ember) el.classList.add('resonant');
    if (index === focusedIndex) el.classList.add('focused');
    el.style.transform = `rotate(${fanTilt(index, state.player.hand.length)}deg) translateY(${Math.abs(index - (state.player.hand.length - 1) / 2) * 3}px)`;
    if (!seenUids.player.has(card.uid)) el.style.animationDelay = `${index * 70}ms`;
    else el.style.animation = 'none';
    el.addEventListener('click', () => onPlayCard(card.uid, el));
    refs.playerHand.appendChild(el);
  });
  seenUids.player = new Set(state.player.hand.map((card) => card.uid));
}

function chip(icon, text, className) {
  return `<span class="chip ${className}">${kindIcon(icon)}${text}</span>`;
}

export function renderPanels(refs, state) {
  for (const [duelist, fill, text, chips] of [
    [state.keeper, refs.keeperHpFill, refs.keeperHpText, refs.keeperChips],
    [state.player, refs.playerHpFill, refs.playerHpText, refs.playerChips],
  ]) {
    fill.style.width = `${Math.max(0, (duelist.hp / duelist.maxHp) * 100)}%`;
    text.textContent = `♥ ${duelist.hp} / ${duelist.maxHp}`;
    const parts = [];
    if (duelist.block > 0) parts.push(chip('guard', `${duelist.block} block`, 'block-chip'));
    if (duelist.thorns > 0) parts.push(chip('ward', `${duelist.thorns} thorns`, 'thorns-chip'));
    if (duelist.key === 'keeper') {
      parts.push(chip('kindle', `${state.plan.length} planned`, ''));
    }
    chips.innerHTML = parts.join('');
  }

  const pips = [];
  const shown = Math.max(state.player.maxEmber, state.player.ember);
  for (let i = 0; i < shown; i++) {
    pips.push(`<span class="ember-pip${i < state.player.ember ? '' : ' spent'}"></span>`);
  }
  refs.emberRow.innerHTML = `${pips.join('')}<span class="ember-label">${state.player.ember} EMBER</span>`;

  refs.deckCount.textContent = String(state.player.deck.length);
  refs.discardCount.textContent = String(state.player.discard.length);
  const top = state.player.discard[state.player.discard.length - 1];
  refs.discardTop.textContent = top ? SUITS[top.suit].glyph : '·';
  refs.discardTop.style.color = top ? SUITS[top.suit].color : '';
  refs.roundLabel.textContent = state.phase === 'keeper'
    ? `ROUND ${state.round} · KEEPER'S TURN`
    : `ROUND ${state.round} · YOUR TURN`;
  refs.endTurn.disabled = state.phase !== 'player';
  refs.endTurn.firstChild.textContent = state.phase === 'keeper' ? 'KEEPER PLAYS…' : 'END TURN';
}

export function renderIntent(refs, state) {
  const intent = intentSummary(state);
  const badges = [];
  if (intent.damage > 0) badges.push(`<span class="intent-badge hurt">${kindIcon('strike')}${intent.damage}</span>`);
  if (intent.block > 0) badges.push(`<span class="intent-badge guard">${kindIcon('guard')}${intent.block}</span>`);
  if (intent.heal > 0) badges.push(`<span class="intent-badge mend">${kindIcon('mend')}${intent.heal}</span>`);
  if (intent.tricks > 0) badges.push(`<span class="intent-badge trick">${uiIcon('spark')}${intent.tricks}</span>`);
  if (badges.length === 0) badges.push(`<span class="intent-badge trick">${uiIcon('spark')}—</span>`);
  refs.intentIcons.innerHTML = badges.join('');
  refs.intentText.textContent = state.phase === 'keeper'
    ? 'The Keeper is playing its plan…'
    : intent.text;
}

export function renderCombo(refs, state) {
  const suits = state.player.chainSuits;
  const pips = suits.map((suitKey) => {
    const suit = SUITS[suitKey];
    return `<span class="combo-pip" style="background:${suit.color}" title="${suit.name}">${suit.glyph}</span>`;
  });
  while (pips.length < 3) pips.push('<span class="combo-pip empty">?</span>');
  refs.comboPips.innerHTML = pips.join('');
  const last = state.player.lastSuit;
  if (state.player.weaveUsed) {
    refs.comboNote.innerHTML = '<b>Weave complete!</b> Three suits woven this turn.<br>Same suit again still resonates +3.';
  } else if (last) {
    const suit = SUITS[last];
    refs.comboNote.innerHTML = `Play another <b style="color:${suit.color}">${suit.glyph} ${suit.name}</b> for <b>Resonance +3</b>,<br>or a third suit to <b>Weave</b> (draw 1, +1 ember).`;
  } else {
    refs.comboNote.innerHTML = 'Same suit twice: <b>Resonance +3</b><br>Three suits in a turn: <b>Weave</b> — draw 1, +1 ember';
  }
}

export function renderLog(refs, state) {
  refs.logList.innerHTML = state.log.slice(0, 5).map((line) => `<li>${line}</li>`).join('');
}

export function renderCentre(refs, state) {
  refs.centreSlot.innerHTML = '';
  if (!state.lastPlayed) return;
  const { card, resonant } = state.lastPlayed;
  const el = cardElement(card, { powerOverride: resonant ? effectivePower(card, true) : null });
  el.classList.add('center-card');
  refs.centreSlot.appendChild(el);
}

export function renderAll(refs, state, handlers) {
  renderHands(refs, state, handlers);
  renderPanels(refs, state);
  renderIntent(refs, state);
  renderCombo(refs, state);
  renderLog(refs, state);
  renderCentre(refs, state);
  refs.status.textContent = `Round ${state.round}. You ${state.player.hp} health, Keeper ${state.keeper.hp} health.`;
}
