// Emberline card pool: four suits told apart by colour AND shape, and the
// fourteen original cards both duelists draw from. Every card can be a combo
// opener, a Resonance follow-up, or one leg of a three-suit Weave.

export const SUITS = {
  ember: { name: 'Ember', glyph: '▲', color: '#ff8a3d', deep: '#b34a12',
    art: 'linear-gradient(160deg, #5c1d08, #a83c10 55%, #e06a1e)' },
  tide: { name: 'Tide', glyph: '●', color: '#4db8e8', deep: '#1668a0',
    art: 'linear-gradient(160deg, #082f4d, #0f5d8c 55%, #2b93c4)' },
  gale: { name: 'Gale', glyph: '◆', color: '#3fd8b8', deep: '#0f7a63',
    art: 'linear-gradient(160deg, #06382e, #0c6b57 55%, #1fae8c)' },
  stone: { name: 'Stone', glyph: '■', color: '#e8b84d', deep: '#96690f',
    art: 'linear-gradient(160deg, #3d2c08, #7a5a14 55%, #b8892b)' },
};

export const KIND_LABEL = {
  strike: 'STRIKE', guard: 'GUARD', mend: 'MEND', leech: 'LEECH',
  kindle: 'KINDLE', snuff: 'SNUFF', pierce: 'PIERCE', ward: 'WARD',
};

// kind meanings (rules.js resolves them):
//  strike  deal `power` damage        guard   gain `power` block
//  mend    heal `power`               leech   deal `power`, heal half dealt
//  kindle  gain 2 ember, draw 1       snuff   tear a random card from foe's hand
//  pierce  deal `power`, ignores block
//  ward    gain `power` block and 3 thorns (attackers take 3 per hit)
// `draw` on a card means it also draws that many cards when played.
export const CARD_POOL = [
  { id: 'cinder-jab',   name: 'Cinder Jab',   suit: 'ember', cost: 1, kind: 'strike', power: 4,
    text: 'Deal 4 damage.' },
  { id: 'flame-arc',    name: 'Flame Arc',    suit: 'ember', cost: 2, kind: 'strike', power: 7,
    text: 'Deal 7 damage.' },
  { id: 'pyre-heart',   name: 'Pyre Heart',   suit: 'ember', cost: 3, kind: 'strike', power: 11,
    text: 'Deal 11 damage.' },
  { id: 'kindle',       name: 'Kindle',       suit: 'ember', cost: 1, kind: 'kindle', power: 0,
    text: 'Gain 2 ember. Draw 1.' },
  { id: 'riptide',      name: 'Riptide',      suit: 'tide', cost: 2, kind: 'leech', power: 6,
    text: 'Deal 6. Heal half dealt.' },
  { id: 'moonwell',     name: 'Moonwell',     suit: 'tide', cost: 2, kind: 'mend', power: 7,
    text: 'Heal 7.' },
  { id: 'mirror-mist',  name: 'Mirror Mist',  suit: 'tide', cost: 2, kind: 'ward', power: 7,
    text: 'Gain 7 block, 3 thorns.' },
  { id: 'gust-cut',     name: 'Gust Cut',     suit: 'gale', cost: 1, kind: 'strike', power: 3, draw: 1,
    text: 'Deal 3. Draw 1.' },
  { id: 'crosswind',    name: 'Crosswind',    suit: 'gale', cost: 2, kind: 'snuff', power: 0,
    text: "Tear a random card from foe's hand." },
  { id: 'sky-dancer',   name: 'Sky Dancer',   suit: 'gale', cost: 3, kind: 'strike', power: 9, draw: 1,
    text: 'Deal 9. Draw 1.' },
  { id: 'bulwark',      name: 'Bulwark',      suit: 'stone', cost: 1, kind: 'guard', power: 6,
    text: 'Gain 6 block.' },
  { id: 'granite-wall', name: 'Granite Wall', suit: 'stone', cost: 2, kind: 'guard', power: 11,
    text: 'Gain 11 block.' },
  { id: 'quake-fist',   name: 'Quake Fist',   suit: 'stone', cost: 3, kind: 'pierce', power: 10,
    text: 'Deal 10, ignoring block.' },
  { id: 'hearthstone',  name: 'Hearthstone',  suit: 'stone', cost: 2, kind: 'guard', power: 6, heal: 4,
    text: 'Gain 6 block. Heal 4.' },
];

const DECK_RECIPE = [
  ['cinder-jab', 3], ['flame-arc', 2], ['pyre-heart', 1], ['kindle', 2],
  ['riptide', 2], ['moonwell', 2], ['mirror-mist', 1],
  ['gust-cut', 3], ['crosswind', 2], ['sky-dancer', 1],
  ['bulwark', 3], ['granite-wall', 2], ['quake-fist', 1], ['hearthstone', 1],
];

let instanceSeq = 0;

/** A fresh shuffled 26-card deck of card instances for one duelist. */
export function buildDeck(rng) {
  const byId = new Map(CARD_POOL.map((card) => [card.id, card]));
  const deck = [];
  for (const [id, copies] of DECK_RECIPE) {
    for (let i = 0; i < copies; i++) deck.push({ ...byId.get(id), uid: ++instanceSeq });
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function cardById(id) {
  const found = CARD_POOL.find((card) => card.id === id);
  return { ...found, uid: ++instanceSeq };
}

/** True when the card's numeric power grows under Resonance. */
export function resonates(card) {
  return ['strike', 'guard', 'mend', 'leech', 'pierce', 'ward'].includes(card.kind);
}
