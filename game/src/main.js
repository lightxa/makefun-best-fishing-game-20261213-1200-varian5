// Summit Current entry: wires input, world, renderer and sound into the fishing loop.
// SPACE charges and releases the cast, strikes on the bite, and reels under tension.

import { BAITS } from './config.js';
import { buyItem, chooseBait, newGame, releaseCast, shopItems, startCharge, strike, updateWorld } from './world.js';
import { renderGame, VIEW_H, VIEW_W } from './render.js';
import { attachInput, clearEdges, makeInput, takePress, takeRelease } from './input.js';
import { shotScene } from './shots.js';
import { ensureAudio, playBite, playCast, playCatch, playCoin, playPlip, playReelTick, playSnap } from './audio.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.width = VIEW_W; canvas.height = VIEW_H;
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let game = shot ? shotScene(shot) : newGame(Number(params.get('seed')) || 7);
const input = makeInput();
let lastPhase = game.phase;
let reelTickT = 0;

attachInput(input, canvas, (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width;
  game.aim = Math.max(0.1, Math.min(0.95, (x * VIEW_W - 260) / 900));
});

function handleKeys() {
  if (takePress(input, 'Space')) {
    ensureAudio();
    if (game.phase === 'aim' || game.phase === 'landed') { game.phase = 'aim'; startCharge(game); }
    else if (game.phase === 'bite' || game.phase === 'drift') strike(game);
  }
  if (takeRelease(input, 'Space') && game.phase === 'charge') {
    releaseCast(game);
    playCast();
  }
  for (let i = 0; i < BAITS.length; i++) {
    if (takePress(input, `Digit${i + 1}`) && game.phase !== 'shop') chooseBait(game, i);
  }
  if (takePress(input, 'KeyB')) {
    if (game.phase === 'shop') game.phase = 'aim';
    else if (['aim', 'landed'].includes(game.phase)) { game.phase = 'shop'; game.shopCursor = 0; }
  }
  if (game.phase === 'shop') {
    const items = shopItems(game);
    if (takePress(input, 'ArrowDown') || takePress(input, 'KeyS')) game.shopCursor = Math.min(items.length - 1, game.shopCursor + 1);
    if (takePress(input, 'ArrowUp') || takePress(input, 'KeyW')) game.shopCursor = Math.max(0, game.shopCursor - 1);
    if (takePress(input, 'Enter') && buyItem(game, items[game.shopCursor])) playCoin();
  }
  if (takePress(input, 'KeyR') && game.phase === 'done') game = newGame(7 + game.catches);
}

function phaseSounds() {
  if (game.phase === lastPhase) return;
  if (game.phase === 'drift') playPlip();
  if (game.phase === 'bite') playBite();
  if (game.phase === 'landed' || game.phase === 'done') playCatch();
  if (game.phase === 'aim' && lastPhase === 'reel') playSnap();
  lastPhase = game.phase;
  status.textContent = game.message;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    handleKeys();
    updateWorld(game, dt, input);
    if (game.phase === 'reel' && input.reel) {
      reelTickT -= dt;
      if (reelTickT <= 0) { playReelTick(); reelTickT = 0.09; }
    }
    phaseSounds();
    clearEdges(input);
  }
  renderGame(ctx, game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
