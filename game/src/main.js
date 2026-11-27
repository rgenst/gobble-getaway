// Boot: wire input, world and rendering into a fixed-step game loop.
import { createInput } from './input.js';
import { createWorld } from './world.js';
import { render } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const game = createWorld(20261128);

const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) game.poseForScreenshot(shot);

let previous = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - previous) / 1000);
  previous = now;
  if (!shot) game.update(dt, input.readIntent());
  render(ctx, game.world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
