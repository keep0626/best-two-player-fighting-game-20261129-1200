// Lantern Clash — entry point: canvas setup, the 60fps loop, menus,
// and wiring keyboard + mouse into the match. One job: run the game.

import { VIEW_H, VIEW_W } from './config.js';
import { makeMatch, startMatch, stepMatch } from './game.js';
import { drawMatch } from './render.js';
import {
  P1_KEYS, P2_KEYS, clearButtons, consumePressed, initInput, initMouse,
  isHeld, moveDir, registerButton, wasPressed,
} from './input.js';
import { buildShot } from './shots.js';
import { ensureAudio, sfx, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
let match;
let frozen = false;

if (shotName) {
  // Screenshot mode: a frozen real render, no loop needed beyond one paint.
  match = buildShot(shotName);
  frozen = true;
  drawMatch(ctx, match, 0);
} else {
  match = makeMatch();
  setupMenuButtons();
  initInput((code) => {
    ensureAudio();
    if (code === 'Enter') advanceFromMenu();
    if (code === 'KeyM') toggleMute();
  });
  initMouse(canvas);
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    acc += Math.min(100, now - last);
    last = now;
    while (acc >= 1000 / 60) {
      acc -= 1000 / 60;
      tick();
    }
    drawMatch(ctx, match, now);
  }
  requestAnimationFrame(frame);
}

function setupMenuButtons() {
  clearButtons();
  registerButton('fight', VIEW_W / 2 - 130, 552, 260, 62, () => {
    if (match.phase !== 'title') return;
    ensureAudio(); sfx.select(); advanceFromMenu();
  });
  registerButton('rematch', VIEW_W / 2 - 130, 420, 260, 62, () => {
    if (match.phase !== 'matchEnd') return;
    ensureAudio(); sfx.select(); advanceFromMenu();
  });
}

function advanceFromMenu() {
  if (match.phase === 'title') {
    startMatch(match);
    announce('Round 1. Ember versus Tide. Fight!');
  } else if (match.phase === 'matchEnd') {
    startMatch(match);
    announce('Rematch. Round 1. Fight!');
  }
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function readInput(keys) {
  return {
    dir: moveDir(keys),
    jump: wasPressed(keys, 'up'),
    block: isHeld(keys, 'down'),
    jab: wasPressed(keys, 'jab'),
    kick: wasPressed(keys, 'kick'),
    special: wasPressed(keys, 'special'),
  };
}

function tick() {
  if (match.phase === 'title' || match.phase === 'matchEnd') {
    if (wasPressed(P1_KEYS, 'jab') || wasPressed(P2_KEYS, 'jab')) advanceFromMenu();
    consumePressed();
    return;
  }
  const p1 = readInput(P1_KEYS);
  const p2 = readInput(P2_KEYS);
  stepMatch(match, [p1, p2]);
  if (match.phase === 'roundEnd' && match.phaseT === 1) {
    announce(match.bannerSub || match.banner);
  }
  consumePressed();
}
