// Lantern Clash — keyboard + mouse input, one job: report what each
// player is holding and what they just pressed, edge-triggered.
// P1: A/D move, W jump, S block, F jab, G kick, H lantern-fireball.
// P2: arrows move/jump/block, comma jab, period kick, slash fireball.

export const P1_KEYS = {
  left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS',
  jab: 'KeyF', kick: 'KeyG', special: 'KeyH',
};
export const P2_KEYS = {
  left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown',
  jab: 'Comma', kick: 'Period', special: 'Slash',
};

const held = new Set();
const pressed = new Set();
let anyKeyCallback = null;

export function initInput(onAnyKey) {
  anyKeyCallback = onAnyKey || null;
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    if (!e.repeat) pressed.add(e.code);
    held.add(e.code);
    if (anyKeyCallback) anyKeyCallback(e.code);
  });
  window.addEventListener('keyup', (e) => held.delete(e.code));
  window.addEventListener('blur', () => { held.clear(); pressed.clear(); });
}

// Read the held direction for one player's key map: -1, 0 or 1.
export function moveDir(keys) {
  const l = held.has(keys.left) ? 1 : 0;
  const r = held.has(keys.right) ? 1 : 0;
  return r - l;
}
export function isHeld(keys, action) { return held.has(keys[action]); }

// True once for a key pressed since the last frame; consumed by the game.
export function wasPressed(keys, action) { return pressed.has(keys[action]); }
export function consumePressed() { pressed.clear(); }

// Mouse: callers register rectangular buttons; clicks are hit-tested here.
const buttons = [];
export function registerButton(id, x, y, w, h, onClick) {
  buttons.push({ id, x, y, w, h, onClick });
}
export function clearButtons() { buttons.length = 0; }
export function initMouse(canvas) {
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    for (const b of buttons) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        b.onClick();
        return;
      }
    }
  });
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    canvas.style.cursor = buttons.some(
      (b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h,
    ) ? 'pointer' : 'default';
  });
}
