// Sunny Patch — bootstrap: the game loop, the ?shot= staging for screenshots, and
// the status line screen readers announce.
import { VIEW } from './config.js';
import { newWorld } from './world.js';
import { draw } from './render.js';
import { attachInput, createUi } from './input.js';
import { freshWorldForShot } from './shots.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? '1') || 1;

let world;
let ui = createUi();
if (shot) {
  const staged = freshWorldForShot(shot, seed);
  world = staged.world;
  ui.showTitle = staged.overlay === 'title';
  ui.dismissedWin = staged.overlay !== 'win';
  ui.tool = 'can';
  // Stage the mouse over a bed with the can in hand, as a player would hold it.
  ui.mouse = { x: 560, y: 300 };
  ui.mouseInside = true;
  ui.hoverPlot = 1;
  ui.waterFx = 0.5;
} else {
  world = newWorld(Date.now() % 100000);
  ui.tool = 'can';
}

attachInput(canvas, world, ui);

let last = performance.now();
function frame(now) {
  const t = now;
  if (ui.waterFx > 0) ui.waterFx = Math.max(0, ui.waterFx - (now - last) / 1000);
  last = now;
  draw(ctx, world, ui, t);
  if (statusEl) {
    statusEl.textContent = `Day ${world.day}, ${world.coins} coins, ${world.sold} crops sold.`;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
