// Emberline — a lantern duel of suits & combos. Boot, screens, and the turn
// flow: read the Keeper's glowing intent, chain your suits to counter it,
// then watch it play the plan you did not tear apart.

import { cardById } from './cards.js';
import { lanternEmblem, portraitSvg, uiIcon } from './artwork.js';
import { planKeeperTurn } from './keeper-ai.js';
import { playCard } from './rules.js';
import { beginRound, createMatch, pushLog } from './state.js';
import { cardElement, renderAll } from './render.js';
import {
  flyCardToCentre, floatNumber, shakePanel, showBanner, showToast,
  sleep, sparkBurst, stagePoint, victoryEmbers,
} from './animation.js';
import { SoundSynth } from './sound.js';
import { bindKeyboard } from './input.js';
import { mulberry32, seedFromUrl } from './random.js';
import { stageShot } from './shots.js';

const $ = (id) => document.getElementById(id);
const refs = {
  stage: $('stage'), keeperHand: $('keeper-hand'), playerHand: $('player-hand'),
  keeperHpFill: $('keeper-hp-fill'), keeperHpText: $('keeper-hp-text'), keeperChips: $('keeper-chips'),
  playerHpFill: $('player-hp-fill'), playerHpText: $('player-hp-text'), playerChips: $('player-chips'),
  emberRow: $('ember-row'), intentIcons: $('intent-icons'), intentText: $('intent-text'),
  comboPips: $('combo-pips'), comboNote: $('combo-note'), logList: $('log-list'),
  centreSlot: $('center-slot'), deckCount: $('deck-count'), discardCount: $('discard-count'),
  discardTop: $('discard-top'), roundLabel: $('round-label'), endTurn: $('end-turn'),
  banner: $('round-banner'), toast: $('toast'), fx: $('fx-layer'), status: $('status'),
  keeperPanel: $('keeper-panel'), playerPanel: $('player-panel'),
  titleScreen: $('title-screen'), endScreen: $('end-screen'),
};

const sound = new SoundSynth();
const params = new URLSearchParams(location.search);
let difficulty = 'duel';
let state = null;
let busy = false;
let focusedIndex = 0;
let screen = 'title';

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  refs.stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

$('keeper-portrait').innerHTML = portraitSvg('keeper');
$('player-portrait').innerHTML = portraitSvg('player');
$('mute-button').innerHTML = uiIcon('sound');

// Title dressing: rising embers and a fan of one card per suit.
{
  const layer = $('title-lanterns');
  for (let i = 0; i < 42; i++) {
    const ember = document.createElement('i');
    const size = 3 + Math.random() * 7;
    ember.style.left = `${Math.random() * 100}%`;
    ember.style.bottom = `${-20 - Math.random() * 120}px`;
    ember.style.width = `${size}px`;
    ember.style.height = `${size}px`;
    ember.style.animationDuration = `${6 + Math.random() * 8}s`;
    ember.style.animationDelay = `${-Math.random() * 10}s`;
    layer.appendChild(ember);
  }
  const fan = $('title-fan');
  ['pyre-heart', 'mirror-mist', 'sky-dancer', 'quake-fist'].forEach((id, i) => {
    const el = cardElement(cardById(id));
    el.style.transform = `rotate(${(i - 1.5) * 7}deg) translateY(${Math.abs(i - 1.5) * 9}px)`;
    fan.appendChild(el);
  });
}

function render() {
  if (!state) return;
  focusedIndex = Math.max(0, Math.min(focusedIndex, state.player.hand.length - 1));
  renderAll(refs, state, { onPlayCard: (uid, el) => playPlayerCard(uid, el), focusedIndex });
}

function panelPoint(who) {
  return stagePoint(refs.stage, who === 'keeper' ? refs.keeperPanel : refs.playerPanel);
}

function presentEvents(events, actorKey) {
  for (const event of events) {
    const at = panelPoint(event.target);
    if (event.type === 'damage') {
      if (event.amount > 0) {
        floatNumber(refs.fx, at.x, at.y - 26, `-${event.amount}`, event.target === 'keeper' ? '#ffb84d' : '#ff8a7a');
        sparkBurst(refs.fx, at.x, at.y, '#ffb84d', 14);
        shakePanel(event.target === 'keeper' ? refs.keeperPanel : refs.playerPanel);
        sound.play('hit');
      } else if (event.blocked > 0) {
        floatNumber(refs.fx, at.x, at.y - 26, 'BLOCKED', '#a8d8ff');
        sound.play('blocked');
      }
    } else if (event.type === 'block') {
      floatNumber(refs.fx, at.x, at.y - 26, `+${event.amount} BLOCK`, '#a8d8ff');
      sound.play('guard');
    } else if (event.type === 'heal' && event.amount > 0) {
      floatNumber(refs.fx, at.x, at.y - 26, `+${event.amount} ♥`, '#9df0b8');
      sparkBurst(refs.fx, at.x, at.y, '#9df0b8', 10);
      sound.play('heal');
    } else if (event.type === 'thorns') {
      floatNumber(refs.fx, at.x, at.y - 26, `THORNS -${event.amount}`, '#ffd2a8');
      sound.play('hit');
    } else if (event.type === 'ember') {
      floatNumber(refs.fx, at.x, at.y - 26, `+${event.amount} EMBER`, '#ffd97a');
    } else if (event.type === 'snuff') {
      floatNumber(refs.fx, at.x, at.y - 30, `TORN: ${event.card.name}`, '#7fe8d8');
      sound.play('snuff');
    } else if (event.type === 'block-strip') {
      floatNumber(refs.fx, at.x, at.y - 26, `-${event.amount} BLOCK`, '#7fe8d8');
    }
  }
  void actorKey;
}

async function animatePlay(actor, cardUid, sourceEl) {
  const card = actor.hand.find((c) => c.uid === cardUid);
  if (!card) return null;
  const handEl = actor.key === 'player' ? refs.playerHand : refs.keeperHand;
  const el = sourceEl ?? handEl.querySelector(`[data-uid="${cardUid}"]`);
  sound.play('play');
  if (el) {
    const cloneSource = cardElement(card);
    cloneSource.className = el.className;
    await flyCardToCentre(refs.stage, el, cloneSource, refs.centreSlot);
  }
  const result = playCard(state, actor, cardUid);
  if (result.ok) {
    if (result.resonant) {
      showToast(refs.toast, '▲●◆■ RESONANCE +3');
      sound.play('resonance');
    }
    if (result.weave) {
      showToast(refs.toast, '✦ THREE-SUIT WEAVE — DRAW 1, +1 EMBER');
      sound.play('weave');
    }
    presentEvents(result.events, actor.key);
  }
  render();
  return result;
}

async function playPlayerCard(cardUid, sourceEl) {
  sound.wake();
  if (busy || screen !== 'duel' || !state || state.phase !== 'player') return;
  const card = state.player.hand.find((c) => c.uid === cardUid);
  if (!card) return;
  if (card.cost > state.player.ember) {
    sound.play('denied');
    if (sourceEl) {
      sourceEl.classList.add('denied');
      setTimeout(() => sourceEl.classList.remove('denied'), 360);
    }
    showToast(refs.toast, `NEEDS ${card.cost} EMBER — YOU HAVE ${state.player.ember}`);
    return;
  }
  busy = true;
  await animatePlay(state.player, cardUid, sourceEl);
  busy = false;
  if (state.winner) showEnd();
}

async function endPlayerTurn() {
  sound.wake();
  if (busy || screen !== 'duel' || !state || state.phase !== 'player') return;
  busy = true;
  state.phase = 'keeper';
  pushLog(state, 'You lower your hand. The Keeper moves.');
  render();
  showBanner(refs.banner, "KEEPER'S TURN");
  sound.play('turn');
  await sleep(780);

  // The Keeper executes the exact plan it telegraphed, minus torn cards.
  for (const uid of [...state.plan]) {
    if (state.winner) break;
    if (!state.keeper.hand.some((card) => card.uid === uid)) continue;
    await animatePlay(state.keeper, uid, null);
    await sleep(560);
  }
  state.plan = [];
  if (state.winner) {
    busy = false;
    showEnd();
    return;
  }

  state.round += 1;
  beginRound(state);
  planKeeperTurn(state);
  pushLog(state, `Round ${state.round} — ember refills to ${state.player.maxEmber}. Read the intent.`);
  render();
  showBanner(refs.banner, `ROUND ${state.round}`);
  sound.play('deal');
  busy = false;
}

function startDuel() {
  sound.wake();
  state = createMatch(difficulty, mulberry32(seedFromUrl()));
  planKeeperTurn(state);
  pushLog(state, 'The Keeper plays open-handed. Its glowing cards are its plan.');
  screen = 'duel';
  busy = false;
  focusedIndex = 0;
  refs.titleScreen.classList.add('hidden');
  refs.endScreen.classList.add('hidden');
  render();
  showBanner(refs.banner, 'ROUND 1');
  sound.play('deal');
}

function showEnd() {
  screen = 'end';
  const won = state.winner === 'player';
  refs.endScreen.classList.toggle('defeat', !won);
  $('end-emblem').innerHTML = lanternEmblem(won);
  $('end-title').textContent = won ? 'LANTERN LIT' : 'LANTERN DARK';
  $('end-line').textContent = won
    ? 'The Keeper bows, and its mask reflects your flame.'
    : 'The Keeper snuffs your lantern — but embers remember. Duel again.';
  const stats = [
    [state.round, 'ROUNDS'],
    [state.stats.damageDealt, 'DAMAGE DEALT'],
    [state.stats.bestChain, 'BEST CHAIN'],
    [state.stats.weaves, 'WEAVES'],
    [state.stats.snuffs, 'CARDS TORN'],
  ];
  $('end-stats').innerHTML = stats
    .map(([value, label]) => `<div class="stat-box"><b>${value}</b><span>${label}</span></div>`)
    .join('');
  refs.endScreen.classList.remove('hidden');
  sound.play(won ? 'win' : 'lose');
  if (won) victoryEmbers(refs.stage);
}

function backToTitle() {
  screen = 'title';
  refs.endScreen.classList.add('hidden');
  refs.titleScreen.classList.remove('hidden');
}

document.querySelectorAll('#difficulty-row button').forEach((button) => {
  button.addEventListener('click', () => {
    sound.wake();
    difficulty = button.dataset.difficulty;
    document.querySelectorAll('#difficulty-row button')
      .forEach((b) => b.classList.toggle('chosen', b === button));
    sound.play('turn');
  });
});
$('start-button').addEventListener('click', startDuel);
$('again-button').addEventListener('click', startDuel);
$('title-button').addEventListener('click', backToTitle);
refs.endTurn.addEventListener('click', endPlayerTurn);
$('mute-button').addEventListener('click', () => {
  sound.wake();
  $('mute-button').innerHTML = uiIcon(sound.toggleMute() ? 'muted' : 'sound');
});

bindKeyboard({
  playIndex(index) {
    if (screen !== 'duel' || !state) return;
    const card = state.player.hand[index];
    if (card) {
      const el = refs.playerHand.children[index];
      playPlayerCard(card.uid, el);
    }
  },
  confirm(key) {
    // Space ends the turn; Enter starts a duel (in a duel, Enter below
    // plays the focused card instead).
    if (screen === 'title' || screen === 'end') startDuel();
    else if (screen === 'duel' && key === ' ') endPlayerTurn();
  },
  moveFocus(delta) {
    if (screen !== 'duel' || !state) return;
    focusedIndex = Math.max(0, Math.min(state.player.hand.length - 1, focusedIndex + delta));
    render();
  },
  toggleMute() {
    sound.wake();
    $('mute-button').innerHTML = uiIcon(sound.toggleMute() ? 'muted' : 'sound');
  },
  restart() {
    if (screen === 'duel' || screen === 'end') startDuel();
  },
});

// Enter plays the focused card; Space (above) ends the turn.
window.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && screen === 'duel' && state && !busy) {
    const card = state.player.hand[focusedIndex];
    if (card) playPlayerCard(card.uid, refs.playerHand.children[focusedIndex]);
  }
});

// A staged scene for screenshots, or a quiet table behind the title.
state = createMatch(difficulty, mulberry32(seedFromUrl()));
planKeeperTurn(state);
const shot = params.get('shot');
if (shot) {
  const staged = stageShot(shot, state);
  if (staged === 'table') {
    screen = 'duel';
    refs.titleScreen.classList.add('hidden');
  } else if (staged === 'victory' || staged === 'defeat') {
    refs.titleScreen.classList.add('hidden');
    render();
    showEnd();
  }
}
render();

// Small handle for automated play-testing: the same actions a player takes.
window.__emberline = {
  snapshot: () => ({
    screen,
    phase: state?.phase,
    round: state?.round,
    winner: state?.winner,
    playerHp: state?.player.hp,
    keeperHp: state?.keeper.hp,
    playerEmber: state?.player.ember,
    playerHand: state?.player.hand.map((c) => ({ id: c.id, cost: c.cost, suit: c.suit })),
    keeperHand: state?.keeper.hand.map((c) => c.id),
    plan: state?.plan.length,
    busy,
  }),
  start: () => startDuel(),
  playIndex: (index) => {
    const card = state?.player.hand[index];
    if (card) return playPlayerCard(card.uid, refs.playerHand.children[index]);
    return null;
  },
  endTurn: () => endPlayerTurn(),
};
