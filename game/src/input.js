// Emberline input: mouse clicks land in render.js; this wires the keyboard —
// number keys play cards, arrows move the focus ring, Space ends the turn.

export function bindKeyboard(handlers) {
  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (key >= '1' && key <= '8') {
      handlers.playIndex(Number(key) - 1);
    } else if (key === ' ' || key === 'Enter') {
      event.preventDefault();
      handlers.confirm(key);
    } else if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
      handlers.moveFocus(-1);
    } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
      handlers.moveFocus(1);
    } else if (key === 'm' || key === 'M') {
      handlers.toggleMute();
    } else if (key === 'r' || key === 'R') {
      handlers.restart();
    }
  });
}
