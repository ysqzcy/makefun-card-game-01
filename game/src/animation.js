// Emberline feel: cards flying to the centre, floating numbers, spark
// bursts, panel shakes, round banners, combo toasts and victory embers.

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
export { sleep };

export function stageScale(stage) {
  const rect = stage.getBoundingClientRect();
  return rect.width / 1280;
}

/** Position of an element's centre in unscaled stage coordinates. */
export function stagePoint(stage, element) {
  const stageRect = stage.getBoundingClientRect();
  const rect = element.getBoundingClientRect();
  const scale = stageRect.width / 1280;
  return {
    x: (rect.left + rect.width / 2 - stageRect.left) / scale,
    y: (rect.top + rect.height / 2 - stageRect.top) / scale,
  };
}

export function floatNumber(fxLayer, x, y, text, colour) {
  const el = document.createElement('div');
  el.className = 'float-num';
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.style.color = colour;
  fxLayer.appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

export function sparkBurst(fxLayer, x, y, colour, count = 16) {
  for (let i = 0; i < count; i++) {
    const spark = document.createElement('div');
    spark.className = 'spark';
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
    const distance = 46 + Math.random() * 74;
    spark.style.left = `${x}px`;
    spark.style.top = `${y}px`;
    spark.style.background = colour;
    spark.style.boxShadow = `0 0 10px ${colour}`;
    spark.style.setProperty('--dx', `${Math.cos(angle) * distance}px`);
    spark.style.setProperty('--dy', `${Math.sin(angle) * distance - 26}px`);
    fxLayer.appendChild(spark);
    setTimeout(() => spark.remove(), 850);
  }
}

export function shakePanel(element) {
  element.classList.remove('shake');
  void element.offsetWidth;
  element.classList.add('shake');
  setTimeout(() => element.classList.remove('shake'), 460);
}

export function showBanner(banner, text) {
  banner.textContent = text;
  banner.classList.remove('show');
  void banner.offsetWidth;
  banner.classList.add('show');
}

export function showToast(toast, text) {
  toast.textContent = text;
  toast.classList.remove('show');
  void toast.offsetWidth;
  toast.classList.add('show');
}

/**
 * Fly a clone of a hand card into the centre slot. The real card is already
 * out of the hand in state; this is pure theatre over the felt.
 */
export async function flyCardToCentre(stage, sourceEl, cardEl, centreEl) {
  const scale = stageScale(stage);
  const stageRect = stage.getBoundingClientRect();
  const from = sourceEl.getBoundingClientRect();
  const to = centreEl.getBoundingClientRect();
  const clone = cardEl.cloneNode(true);
  clone.classList.add('flying-card');
  clone.style.left = `${(from.left - stageRect.left) / scale}px`;
  clone.style.top = `${(from.top - stageRect.top) / scale}px`;
  clone.style.width = `${from.width / scale}px`;
  clone.style.height = `${from.height / scale}px`;
  stage.appendChild(clone);
  await sleep(24);
  clone.style.left = `${(to.left + to.width / 2 - stageRect.left) / scale - 70}px`;
  clone.style.top = `${(to.top + to.height / 2 - stageRect.top) / scale - 99}px`;
  clone.style.width = '140px';
  clone.style.height = '198px';
  clone.style.transform = 'rotate(-2deg)';
  await sleep(400);
  clone.remove();
}

export function victoryEmbers(stage, count = 70) {
  const colours = ['#ffb84d', '#ffd97a', '#ff8a3d', '#3fd8b8', '#4db8e8'];
  for (let i = 0; i < count; i++) {
    const ember = document.createElement('div');
    ember.className = 'confetti-ember';
    const size = 6 + Math.random() * 9;
    ember.style.left = `${Math.random() * 1280}px`;
    ember.style.top = '-24px';
    ember.style.width = `${size}px`;
    ember.style.height = `${size}px`;
    ember.style.background = colours[i % colours.length];
    ember.style.boxShadow = `0 0 12px ${colours[i % colours.length]}`;
    ember.style.animationDuration = `${2.4 + Math.random() * 2.2}s`;
    ember.style.animationDelay = `${Math.random() * 0.9}s`;
    stage.appendChild(ember);
    setTimeout(() => ember.remove(), 5600);
  }
}
