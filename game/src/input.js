// Sunny Patch — mouse and keyboard: pick seeds and tools, plant, water, harvest,
// clear, end the day. Hit-testing uses the exact rectangles render.js draws.
import { CROP_ORDER } from './config.js';
import { buySeed, clearPlot, endDay, harvestPlot, isMature, plantSeed, pullWeed, squashPest, waterPlot } from './world.js';
import { endDayRect, muteRect, plotRect, shopPacketRect, toolRect } from './render.js';
import { blip } from './sound.js';

function inside(r, x, y) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

export function createUi() {
  return {
    tool: 'can',
    selectedSeed: null,
    hoverPlot: -1,
    mouse: { x: 0, y: 0 },
    mouseInside: false,
    showTitle: true,
    dismissedWin: false,
    waterFx: 0,
  };
}

export function attachInput(canvas, world, ui) {
  function toLogical(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toLogical(e);
    ui.mouse = p;
    ui.mouseInside = true;
    ui.hoverPlot = -1;
    for (let i = 0; i < 12; i += 1) {
      if (inside(plotRect(i), p.x, p.y)) { ui.hoverPlot = i; break; }
    }
  });
  canvas.addEventListener('mouseleave', () => { ui.mouseInside = false; ui.hoverPlot = -1; });

  canvas.addEventListener('click', (e) => {
    const p = toLogical(e);
    if (ui.showTitle) { ui.showTitle = false; return; }
    if (world.won && !ui.dismissedWin) { ui.dismissedWin = true; return; }
    // Shop packets: buy one seed and select it for planting.
    for (let i = 0; i < CROP_ORDER.length; i += 1) {
      if (inside(shopPacketRect(i), p.x, p.y)) {
        const key = CROP_ORDER[i];
        if ((world.seeds[key] ?? 0) <= 0) {
          const err = buySeed(world, key);
          if (err) { world.log.unshift(err); return; }
        }
        ui.selectedSeed = key;
        ui.tool = 'seed';
        blip(world, 'buy');
        return;
      }
    }
    // Toolbar tools.
    for (const name of ['can', 'hand', 'shovel']) {
      if (inside(toolRect(name), p.x, p.y)) {
        ui.tool = name;
        ui.selectedSeed = null;
        blip(world, 'click');
        return;
      }
    }
    if (inside(muteRect(), p.x, p.y)) { world.muted = !world.muted; return; }
    if (inside(endDayRect(), p.x, p.y)) {
      endDay(world);
      blip(world, 'day');
      return;
    }
    // Garden beds.
    for (let i = 0; i < 12; i += 1) {
      if (!inside(plotRect(i), p.x, p.y)) continue;
      const plot = world.plots[i];
      if (plot.pest) { squashPest(world, i); blip(world, 'squash'); return; }
      if (plot.weed && ui.tool !== 'shovel') { pullWeed(world, i); blip(world, 'pull'); return; }
      if (ui.tool === 'seed' && ui.selectedSeed) {
        const err = plantSeed(world, i, ui.selectedSeed);
        if (err) world.log.unshift(err);
        else blip(world, 'plant');
        if ((world.seeds[ui.selectedSeed] ?? 0) <= 0) { ui.selectedSeed = null; ui.tool = 'can'; }
        return;
      }
      if (ui.tool === 'can') {
        waterPlot(world, i);
        ui.waterFx = 1;
        blip(world, 'water');
        return;
      }
      if (ui.tool === 'hand') {
        if (isMature(plot)) { harvestPlot(world, i); blip(world, 'harvest'); }
        else if (plot.crop) world.log.unshift('Not ripe yet — wait for the READY! sign.');
        return;
      }
      if (ui.tool === 'shovel') {
        clearPlot(world, i);
        blip(world, 'click');
        return;
      }
    }
  });

  window.addEventListener('keydown', (e) => {
    if (ui.showTitle) { ui.showTitle = false; return; }
    if (world.won && !ui.dismissedWin) { ui.dismissedWin = true; return; }
    const n = Number(e.key);
    if (n >= 1 && n <= 6) {
      const key = CROP_ORDER[n - 1];
      if ((world.seeds[key] ?? 0) > 0) { ui.selectedSeed = key; ui.tool = 'seed'; }
      else world.log.unshift(`No ${key} seeds — buy some first.`);
      return;
    }
    if (e.key === '7') { ui.tool = 'can'; ui.selectedSeed = null; }
    if (e.key === '8') { ui.tool = 'hand'; ui.selectedSeed = null; }
    if (e.key === '9') { ui.tool = 'shovel'; ui.selectedSeed = null; }
    if (e.key === ' ') { e.preventDefault(); endDay(world); blip(world, 'day'); }
    if (e.key === 'm' || e.key === 'M') world.muted = !world.muted;
  });
}
