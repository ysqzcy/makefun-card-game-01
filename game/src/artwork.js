// Emberline artwork, all drawn in code: kind icons, suit art windows, the two
// duelist portraits and the end-screen emblem. No image files, no network.

const ICON_PATHS = {
  strike: '<path d="M5 19 L16.5 7.5 M14 4 l6 6 -2.6 1.4 -4.8 -4.8 Z M4 15 l5 5 M7.5 13.5 l3 3" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',
  pierce: '<path d="M12 2.5 L15 12 L12 21.5 L9 12 Z M4 12 h4 M16 12 h4" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
  guard: '<path d="M12 2.8 L20 5.6 V12 c0 5 -3.4 7.8 -8 9.4 C7.4 19.8 4 17 4 12 V5.6 Z" fill="currentColor" opacity=".92"/><path d="M12 5.4 L17.2 7.2 V12 c0 3.7 -2.3 5.9 -5.2 7.2 C9.1 17.9 6.8 15.7 6.8 12 V7.2 Z" fill="#fff" opacity=".28"/>',
  ward: '<path d="M12 2.8 L20 5.6 V12 c0 5 -3.4 7.8 -8 9.4 C7.4 19.8 4 17 4 12 V5.6 Z" fill="currentColor" opacity=".9"/><path d="M8 16.5 c2.6 -1.2 3.4 -3.4 3.2 -6 M16 16.5 c-2.6 -1.2 -3.4 -3.4 -3.2 -6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>',
  mend: '<path d="M12 20.4 C6.2 15.8 3.4 12.4 3.4 9.1 C3.4 6.2 5.6 4.2 8.1 4.2 c1.7 0 3.1.9 3.9 2.3.8-1.4 2.2-2.3 3.9-2.3 2.5 0 4.7 2 4.7 4.9 0 3.3-2.8 6.7-8.6 11.3 Z" fill="currentColor"/>',
  leech: '<path d="M12 2.8 C12 2.8 5.4 10.4 5.4 14.6 a6.6 6.6 0 0 0 13.2 0 C18.6 10.4 12 2.8 12 2.8 Z" fill="currentColor"/><path d="M9 14.8 a3.2 3.2 0 0 0 3 3.4" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/>',
  kindle: '<path d="M12 2.4 c1.2 4.4 6.4 6.8 6.4 11.4 a6.4 6.4 0 0 1 -12.8 0 C5.6 9.6 10.6 7 12 2.4 Z" fill="currentColor"/><path d="M12 21.4 a3.4 3.4 0 0 1 -3.4 -3.4 c0-2.4 2.2-3.6 3.4-5.8 1.2 2.2 3.4 3.4 3.4 5.8 A3.4 3.4 0 0 1 12 21.4 Z" fill="#fff" opacity=".55"/>',
  snuff: '<path d="M3 8.5 h9.5 a3 3 0 1 0 -3 -3 M2.5 12.5 H15 a3.2 3.2 0 1 1 -3.2 3.2 M4 16.8 h6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  spark: '<path d="M12 2 L14.2 9.8 L22 12 L14.2 14.2 L12 22 L9.8 14.2 L2 12 L9.8 9.8 Z" fill="currentColor"/>',
  sound: '<path d="M4 9.5 v5 h3.5 L13 19 V5 L7.5 9.5 Z" fill="currentColor"/><path d="M16 9 a4.4 4.4 0 0 1 0 6 M18.4 6.6 a8 8 0 0 1 0 10.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  muted: '<path d="M4 9.5 v5 h3.5 L13 19 V5 L7.5 9.5 Z" fill="currentColor"/><path d="M16.5 9.5 l5 5 M21.5 9.5 l-5 5" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>',
};

export function kindIcon(kind) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON_PATHS[kind] ?? ICON_PATHS.spark}</svg>`;
}

export function uiIcon(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON_PATHS[name] ?? ''}</svg>`;
}

/** The painted window on each card: a big suit shape over rays and rings. */
export function suitArt(suitKey) {
  const scenes = {
    ember: `<circle cx="50" cy="34" r="26" fill="none" stroke="rgba(255,220,160,.4)" stroke-width="2" stroke-dasharray="4 5"/>
      <path d="M50 8 L76 54 H24 Z" fill="rgba(255,214,150,.92)"/>
      <path d="M50 24 L64 54 H36 Z" fill="#c25e12"/>
      <path d="M14 58 q9 -7 18 0 t18 0 t18 0 t18 0" fill="none" stroke="rgba(255,190,110,.75)" stroke-width="3" stroke-linecap="round"/>`,
    tide: `<circle cx="50" cy="30" r="17" fill="rgba(214,242,255,.94)"/>
      <circle cx="57" cy="25" r="14" fill="rgba(15,93,140,.88)"/>
      <path d="M6 52 q11 -9 22 0 t22 0 t22 0 t22 0" fill="none" stroke="rgba(180,230,255,.9)" stroke-width="4" stroke-linecap="round"/>
      <path d="M6 62 q11 -9 22 0 t22 0 t22 0 t22 0" fill="none" stroke="rgba(120,200,240,.65)" stroke-width="4" stroke-linecap="round"/>`,
    gale: `<path d="M50 8 L78 36 L50 64 L22 36 Z" fill="rgba(205,255,240,.9)"/>
      <path d="M50 20 L66 36 L50 52 L34 36 Z" fill="#0c6b57"/>
      <path d="M8 16 h26 M66 58 h26 M12 58 h18" stroke="rgba(190,255,235,.8)" stroke-width="3.4" stroke-linecap="round"/>`,
    stone: `<rect x="28" y="12" width="44" height="44" rx="5" fill="rgba(255,236,190,.92)"/>
      <rect x="38" y="22" width="24" height="24" rx="3" fill="#7a5a14"/>
      <path d="M10 62 h80 M18 12 l-6 10 M82 12 l6 10" stroke="rgba(255,226,160,.7)" stroke-width="3.4" stroke-linecap="round"/>`,
  };
  return `<svg viewBox="0 0 100 68" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${scenes[suitKey]}</svg>`;
}

/** The Keeper: a hooded mask with lantern eyes. You: a lanternbearer. */
export function portraitSvg(who) {
  if (who === 'keeper') {
    return `<svg viewBox="0 0 100 100" aria-hidden="true">
      <rect width="100" height="100" fill="#1b1440"/>
      <circle cx="50" cy="44" r="34" fill="rgba(150,100,240,.28)"/>
      <path d="M50 6 C72 14 82 34 80 58 L88 100 H12 L20 58 C18 34 28 14 50 6 Z" fill="#3a2a72"/>
      <path d="M50 16 C65 22 71 36 70 52 C69 68 60 80 50 80 C40 80 31 68 30 52 C29 36 35 22 50 16 Z" fill="#e9ddc8"/>
      <ellipse cx="40" cy="48" rx="5.5" ry="7.5" fill="#241a3d"/>
      <ellipse cx="60" cy="48" rx="5.5" ry="7.5" fill="#241a3d"/>
      <circle cx="40" cy="49" r="2.4" fill="#ffb84d"/><circle cx="60" cy="49" r="2.4" fill="#ffb84d"/>
      <path d="M41 66 q9 6 18 0" fill="none" stroke="#8a6a4a" stroke-width="3" stroke-linecap="round"/>
      <path d="M50 16 v10 M34 26 l6 7 M66 26 l-6 7" stroke="#b07fe8" stroke-width="3" stroke-linecap="round"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <rect width="100" height="100" fill="#0d2b33"/>
    <circle cx="50" cy="42" r="34" fill="rgba(255,176,84,.26)"/>
    <path d="M50 8 C68 14 76 30 75 50 L84 100 H16 L25 50 C24 30 32 14 50 8 Z" fill="#14605c"/>
    <circle cx="50" cy="44" r="19" fill="#f2c99a"/>
    <path d="M31 42 a19 19 0 0 1 38 0 l-4 -13 a17 15 0 0 0 -30 0 Z" fill="#5a3a20"/>
    <circle cx="43" cy="45" r="2.4" fill="#2b1d0c"/><circle cx="57" cy="45" r="2.4" fill="#2b1d0c"/>
    <path d="M44 54 q6 4 12 0" fill="none" stroke="#9a6238" stroke-width="2.6" stroke-linecap="round"/>
    <rect x="66" y="62" width="17" height="22" rx="5" fill="#ffb84d" stroke="#8a5410" stroke-width="2.4"/>
    <circle cx="74.5" cy="73" r="5" fill="#fff3c4"/>
    <path d="M70 62 q4.5 -7 9 0" fill="none" stroke="#8a5410" stroke-width="2.4"/>
  </svg>`;
}

/** A lit (victory) or snuffed (defeat) lantern for the end screen. */
export function lanternEmblem(lit) {
  const glow = lit ? '#ffb84d' : '#5a5470';
  const core = lit ? '#fff3c4' : '#8d86a8';
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="52" r="42" fill="${glow}" opacity="${lit ? .28 : .14}"/>
    <path d="M50 4 v12 M38 16 h24" stroke="#c9a45c" stroke-width="4" stroke-linecap="round"/>
    <path d="M32 22 h36 l5 52 a8 8 0 0 1 -8 9 H35 a8 8 0 0 1 -8 -9 Z" fill="${glow}" stroke="#8a5410" stroke-width="3"/>
    <ellipse cx="50" cy="52" rx="13" ry="19" fill="${core}"/>
    <path d="M36 30 v44 M64 30 v44" stroke="rgba(120,66,12,.55)" stroke-width="3"/>
    ${lit ? '<path d="M50 40 c3 5 6 7 6 11 a6 6 0 0 1 -12 0 c0-4 3-6 6-11Z" fill="#f08c2e"/>' : '<path d="M44 44 q6 -8 12 0 M45 56 q5 5 10 0" stroke="#4a4460" stroke-width="3.4" fill="none" stroke-linecap="round"/>'}
  </svg>`;
}
