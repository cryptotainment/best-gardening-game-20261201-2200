// Sunny Patch — every pixel the player sees: sky, beds, crops at each stage, the
// watering can in hand, the seed shop, the harvest shelf, and the season calendar.
// Layout helpers are exported so input.js hit-tests the exact same rectangles.
import { CROPS, CROP_ORDER, DAYS_PER_YEAR, GARDEN, PANEL, SEASONS, SHOP, TOOLBAR, TOPBAR, VIEW, WEATHER_LABEL, WIN_COINS, WIN_DAY } from './config.js';
import { isMature, seasonIndexOf, seasonOf, sellPrice, stageOf, STAGE_NAMES } from './world.js';

export function plotRect(i) {
  const col = i % GARDEN.cols;
  const row = Math.floor(i / GARDEN.cols);
  return {
    x: GARDEN.x + col * (GARDEN.plotW + GARDEN.gapX),
    y: GARDEN.y + row * (GARDEN.plotH + GARDEN.gapY),
    w: GARDEN.plotW,
    h: GARDEN.plotH,
  };
}

export function shopPacketRect(i) {
  return { x: SHOP.x + 8, y: SHOP.y + 34 + i * 96, w: SHOP.w - 16, h: 88 };
}

export function toolRect(name) {
  const order = ['can', 'hand', 'shovel'];
  const i = order.indexOf(name);
  return { x: TOOLBAR.x + 12 + i * 108, y: TOOLBAR.y + 10, w: 96, h: 46 };
}

export function endDayRect() {
  return { x: TOOLBAR.x + TOOLBAR.w - 190, y: TOOLBAR.y + 8, w: 178, h: 50 };
}

export function muteRect() {
  return { x: TOOLBAR.x + TOOLBAR.w - 238, y: TOOLBAR.y + 14, w: 40, h: 38 };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = 'left', weight = '600') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function drawCan(ctx, x, y, s, tilt = -0.15) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(s, s);
  ctx.fillStyle = '#3f8fbf';
  rr(ctx, -22, -14, 44, 30, 8); ctx.fill();
  ctx.fillStyle = '#2f6f9e';
  ctx.fillRect(-22, -14, 44, 8);
  ctx.strokeStyle = '#2f6f9e'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-22, -6); ctx.quadraticCurveTo(-34, -8, -34, 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(22, -4); ctx.lineTo(38, -14); ctx.stroke();
  ctx.fillStyle = '#7ec8ef';
  ctx.beginPath(); ctx.arc(40, -15, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawDrops(ctx, x, y, t) {
  ctx.fillStyle = 'rgba(90,170,230,0.9)';
  for (let i = 0; i < 5; i += 1) {
    const dx = x - 18 + i * 9;
    const dy = y + ((t * 60 + i * 23) % 46);
    ctx.beginPath();
    ctx.ellipse(dx, dy, 2.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// One crop, drawn from its shape and growth stage so every plant is recognisable
// at a glance: sprout, leaves, then its fruit.
function drawCrop(ctx, cx, baseY, cropKey, stage, growth, t) {
  const crop = CROPS[cropKey];
  const s = stage === 0 ? 0.45 : stage === 1 ? 0.7 : stage === 2 ? 0.9 : 1.08;
  const sway = Math.sin(t / 500 + cx) * 2;
  ctx.save();
  ctx.translate(cx + sway, baseY);
  ctx.scale(s, s);
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  if (crop.shape === 'flower') {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -52); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(-12, -26, 12, 5, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(12, -34, 12, 5, 0.5, 0, Math.PI * 2); ctx.fill();
    if (stage >= 2) {
      ctx.fillStyle = '#f7c948';
      for (let p = 0; p < 8; p += 1) {
        const a = (p / 8) * Math.PI * 2;
        ctx.beginPath(); ctx.ellipse(Math.cos(a) * 16, -52 + Math.sin(a) * 16, 8, 4, a, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#6b4423';
      ctx.beginPath(); ctx.arc(0, -52, 11, 0, Math.PI * 2); ctx.fill();
    }
  } else if (crop.shape === 'vine') {
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(-14, -14, 16, 9, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(14, -18, 16, 9, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -28, 17, 10, 0, 0, Math.PI * 2); ctx.fill();
    if (stage >= 2) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.arc(-10, -10, stage === 3 ? 9 : 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(12, -14, stage === 3 ? 9 : 6, 0, Math.PI * 2); ctx.fill();
      if (stage === 3) { ctx.beginPath(); ctx.arc(0, -6, 9, 0, Math.PI * 2); ctx.fill(); }
    }
  } else if (crop.shape === 'pumpkin') {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(6, -30, 0, -34); ctx.stroke();
    if (stage >= 1) {
      ctx.fillStyle = crop.leaf;
      ctx.beginPath(); ctx.ellipse(-16, -16, 15, 7, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(16, -20, 15, 7, 0.5, 0, Math.PI * 2); ctx.fill();
    }
    if (stage >= 2) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.ellipse(0, -10, stage === 3 ? 26 : 17, stage === 3 ? 19 : 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c96a10'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, -10, 12, stage === 3 ? 19 : 12, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(0, -34); ctx.stroke();
    }
  } else if (crop.shape === 'root') {
    ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-14, -30); ctx.moveTo(0, 0); ctx.lineTo(0, -36); ctx.moveTo(8, 0); ctx.lineTo(14, -30); ctx.stroke();
    if (stage >= 2) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(9, 0); ctx.lineTo(0, stage === 3 ? 16 : 9); ctx.closePath(); ctx.fill();
    }
  } else if (crop.shape === 'leafy') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.ellipse(0, -12, stage === 3 ? 24 : 15, stage === 3 ? 15 : 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(-12, -18, 13, 7, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(12, -18, 13, 7, 0.5, 0, Math.PI * 2); ctx.fill();
  } else { // bulb (radish)
    ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-10, -26); ctx.moveTo(0, 0); ctx.lineTo(0, -30); ctx.moveTo(6, 0); ctx.lineTo(10, -26); ctx.stroke();
    if (stage >= 2) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.arc(0, -4, stage === 3 ? 13 : 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-4, -8, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (stage === 0) {
    ctx.fillStyle = '#58b368';
    ctx.beginPath(); ctx.ellipse(-5, -8, 6, 3, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(5, -8, 6, 3, 0.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  if (stage === 3) {
    ctx.fillStyle = '#1d7a2e';
    rr(ctx, cx - 34, baseY - 78, 68, 20, 10); ctx.fill();
    text(ctx, 'READY!', cx, baseY - 63, 12, '#ffffff', 'center', '800');
  } else if (growth > 0 && stage >= 0) {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    rr(ctx, cx - 26, baseY - 74, 52, 6, 3); ctx.fill();
    ctx.fillStyle = '#8be28b';
    rr(ctx, cx - 26, baseY - 74, 52 * Math.min(1, growth), 6, 3); ctx.fill();
  }
}

function drawPlot(ctx, world, i, t, hover) {
  const r = plotRect(i);
  const plot = world.plots[i];
  const season = seasonOf(world.day);
  ctx.fillStyle = plot.moisture > 0.6 ? '#5d3d24' : '#7a5233';
  rr(ctx, r.x, r.y, r.w, r.h, 14); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let row = 0; row < 3; row += 1) {
    rr(ctx, r.x + 12, r.y + 26 + row * 44, r.w - 24, 26, 8); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 2;
  rr(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 14); ctx.stroke();
  if (hover) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    rr(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 16); ctx.stroke();
  }
  text(ctx, `Bed ${i + 1}`, r.x + 12, r.y + 20, 12, 'rgba(255,255,255,0.75)');
  if (plot.crop) {
    drawCrop(ctx, r.x + r.w / 2, r.y + r.h - 42, plot.crop.type, stageOf(plot), plot.crop.growth, t);
    text(ctx, CROPS[plot.crop.type].name, r.x + r.w / 2, r.y + r.h - 12, 13, '#fff', 'center');
  } else if (plot.weed) {
    ctx.strokeStyle = '#4c8a3f'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let b = 0; b < 3; b += 1) {
      const bx = r.x + 60 + b * 36;
      ctx.beginPath(); ctx.moveTo(bx, r.y + 130); ctx.lineTo(bx - 8, r.y + 96); ctx.moveTo(bx, r.y + 130); ctx.lineTo(bx, r.y + 92); ctx.moveTo(bx, r.y + 130); ctx.lineTo(bx + 8, r.y + 96); ctx.stroke();
    }
    text(ctx, 'Weeds! Click to pull', r.x + r.w / 2, r.y + r.h - 12, 12, '#d8f5c0', 'center');
  } else {
    text(ctx, 'Empty bed', r.x + r.w / 2, r.y + 96, 13, 'rgba(255,255,255,0.55)', 'center');
    text(ctx, 'plant a seed', r.x + r.w / 2, r.y + 116, 12, 'rgba(255,255,255,0.4)', 'center');
  }
  if (plot.pest) {
    ctx.fillStyle = '#222';
    for (let b = 0; b < 4; b += 1) {
      ctx.beginPath(); ctx.arc(r.x + 40 + b * 36, r.y + 44 + (b % 2) * 14, 5, 0, Math.PI * 2); ctx.fill();
    }
    text(ctx, 'APHIDS! Click to squash', r.x + r.w / 2, r.y + r.h - 48, 12, '#ffd23e', 'center', '800');
  }
  // Soil moisture bar.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  rr(ctx, r.x + 12, r.y + r.h - 30, r.w - 24, 6, 3); ctx.fill();
  ctx.fillStyle = plot.moisture > 0.6 ? '#4db2ff' : plot.moisture > 0.25 ? '#7cc4ff' : '#c98a4b';
  rr(ctx, r.x + 12, r.y + r.h - 30, (r.w - 24) * plot.moisture, 6, 3); ctx.fill();
  if (season.name === 'Winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    rr(ctx, r.x, r.y, r.w, 26, 14); ctx.fill();
  }
}

function drawCalendar(ctx, world) {
  const x0 = 330;
  const y0 = 8;
  const cw = 21;
  const ch = 24;
  text(ctx, 'SEASON', x0 - 8, y0 + 17, 11, '#5a4632', 'right', '800');
  for (let d = 1; d <= DAYS_PER_YEAR; d += 1) {
    const s = seasonIndexOf(d);
    const x = x0 + (d - 1) * (cw + 2);
    ctx.fillStyle = SEASONS[s].color;
    rr(ctx, x, y0, cw, ch, 5); ctx.fill();
    if (d === world.day) {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
      rr(ctx, x - 2, y0 - 2, cw + 4, ch + 4, 7); ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.moveTo(x + cw / 2, y0 + ch + 2); ctx.lineTo(x + cw / 2 - 5, y0 + ch + 9); ctx.lineTo(x + cw / 2 + 5, y0 + ch + 9); ctx.closePath(); ctx.fill();
    }
    text(ctx, String(d), x + cw / 2, y0 + 17, 11, '#fff', 'center', '700');
  }
  for (let s = 0; s < 4; s += 1) {
    text(ctx, SEASONS[s].short, x0 + s * 7 * (cw + 2) + 3.5 * (cw + 2), y0 + 40, 11, SEASONS[s].color, 'center', '800');
  }
  const season = seasonOf(world.day);
  text(ctx, `${season.name} · Day ${world.day} of ${DAYS_PER_YEAR} · Year ${world.year}`, x0, y0 + 58, 13, '#5a4632', 'left', '700');
}

function drawShop(ctx, world, ui) {
  rr(ctx, SHOP.x, SHOP.y, SHOP.w, SHOP.h, 14);
  ctx.fillStyle = '#fff8e7'; ctx.fill();
  ctx.strokeStyle = '#d9c49a'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'SEED SHOP', SHOP.x + 14, SHOP.y + 24, 15, '#5a4632', 'left', '800');
  text(ctx, 'click to buy', SHOP.x + SHOP.w - 14, SHOP.y + 24, 11, '#a08a68', 'right');
  CROP_ORDER.forEach((key, i) => {
    const crop = CROPS[key];
    const r = shopPacketRect(i);
    const owned = world.seeds[key] ?? 0;
    const afford = world.coins >= crop.cost;
    const selected = ui.selectedSeed === key;
    ctx.fillStyle = selected ? '#ffe9a8' : '#ffffff';
    rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
    ctx.strokeStyle = selected ? '#e9a820' : '#e0d3b3';
    ctx.lineWidth = selected ? 3 : 1.5; ctx.stroke();
    ctx.fillStyle = crop.fruit;
    rr(ctx, r.x + 10, r.y + 10, 34, 34, 7); ctx.fill();
    // A small packet icon: the crop's fruit with a leaf, never a full plant
    // (a full plant's READY! badge would spill out of the packet).
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(r.x + 27, r.y + 20, 9, 4, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(r.x + 27, r.y + 20, 9, 4, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(r.x + 27, r.y + 30, 8, 0, Math.PI * 2); ctx.fill();
    text(ctx, crop.name, r.x + 54, r.y + 22, 14, '#3d2f1e', 'left', '700');
    text(ctx, `${crop.cost} coins · ${crop.days}d · sells ${sellPrice(key, world.day)}`, r.x + 54, r.y + 40, 11, '#7a6a4d');
    text(ctx, crop.blurb, r.x + 54, r.y + 57, 11, '#a08a68', 'left', '400');
    text(ctx, `x${owned}`, r.x + r.w - 12, r.y + 24, 16, owned > 0 ? '#1d7a2e' : '#c0392b', 'right', '800');
    if (!afford) text(ctx, 'too pricey', r.x + r.w - 12, r.y + 57, 11, '#c0392b', 'right');
    const inSeason = crop.seasons.includes(seasonOf(world.day).name);
    text(ctx, inSeason ? 'in season ✓' : 'off season', r.x + r.w - 12, r.y + 74, 11, inSeason ? '#1d7a2e' : '#b07a3a', 'right');
  });
  text(ctx, 'Seeds carry between days.', SHOP.x + 14, SHOP.y + SHOP.h - 12, 11, '#a08a68');
}

function drawPanel(ctx, world) {
  rr(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 14);
  ctx.fillStyle = '#fff8e7'; ctx.fill();
  ctx.strokeStyle = '#d9c49a'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'HARVEST', PANEL.x + 14, PANEL.y + 24, 15, '#5a4632', 'left', '800');
  let y = PANEL.y + 52;
  let any = false;
  for (const key of CROP_ORDER) {
    const n = world.harvested[key] ?? 0;
    if (n === 0) continue;
    any = true;
    ctx.fillStyle = CROPS[key].fruit;
    ctx.beginPath(); ctx.arc(PANEL.x + 26, y - 4, 8, 0, Math.PI * 2); ctx.fill();
    text(ctx, `${CROPS[key].name}`, PANEL.x + 42, y, 13, '#3d2f1e');
    text(ctx, `x${n}`, PANEL.x + PANEL.w - 14, y, 13, '#1d7a2e', 'right', '800');
    y += 26;
  }
  if (!any) text(ctx, 'Nothing harvested yet.', PANEL.x + 14, y, 12, '#a08a68');
  y += 14;
  ctx.strokeStyle = '#e0d3b3'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(PANEL.x + 14, y); ctx.lineTo(PANEL.x + PANEL.w - 14, y); ctx.stroke();
  y += 26;
  text(ctx, `Sold: ${world.sold} crops`, PANEL.x + 14, y, 13, '#3d2f1e');
  y += 22;
  text(ctx, `Earned: ${world.earned} coins`, PANEL.x + 14, y, 13, '#3d2f1e');
  y += 34;
  text(ctx, 'GOAL', PANEL.x + 14, y, 13, '#b3541e', 'left', '800');
  y += 22;
  text(ctx, `Earn ${WIN_COINS} coins`, PANEL.x + 14, y, 13, '#3d2f1e');
  text(ctx, `before day ${WIN_DAY + 1}`, PANEL.x + 14, y + 18, 12, '#7a6a4d');
  const prog = Math.min(1, world.earned / WIN_COINS);
  ctx.fillStyle = '#e8dcc0';
  rr(ctx, PANEL.x + 14, y + 28, PANEL.w - 28, 12, 6); ctx.fill();
  ctx.fillStyle = '#e9a820';
  rr(ctx, PANEL.x + 14, y + 28, (PANEL.w - 28) * prog, 12, 6); ctx.fill();
  y += 66;
  text(ctx, 'GARDEN LOG', PANEL.x + 14, y, 13, '#5a4632', 'left', '800');
  y += 20;
  for (const line of world.log) {
    text(ctx, line.length > 30 ? line.slice(0, 30) + '…' : line, PANEL.x + 14, y, 11, '#7a6a4d');
    y += 17;
  }
}

function drawToolbar(ctx, world, ui, t) {
  rr(ctx, TOOLBAR.x, TOOLBAR.y, TOOLBAR.w, TOOLBAR.h, 14);
  ctx.fillStyle = '#fff8e7'; ctx.fill();
  ctx.strokeStyle = '#d9c49a'; ctx.lineWidth = 2; ctx.stroke();
  const tools = [
    { name: 'can', label: 'Water (7)' },
    { name: 'hand', label: 'Harvest (8)' },
    { name: 'shovel', label: 'Shovel (9)' },
  ];
  for (const tool of tools) {
    const r = toolRect(tool.name);
    const selected = ui.tool === tool.name;
    ctx.fillStyle = selected ? '#ffe9a8' : '#ffffff';
    rr(ctx, r.x, r.y, r.w, r.h, 9); ctx.fill();
    ctx.strokeStyle = selected ? '#e9a820' : '#e0d3b3';
    ctx.lineWidth = selected ? 3 : 1.5; ctx.stroke();
    if (tool.name === 'can') drawCan(ctx, r.x + 22, r.y + 24, 0.62);
    else if (tool.name === 'hand') { ctx.fillStyle = '#e9a820'; ctx.beginPath(); ctx.arc(r.x + 22, r.y + 24, 10, 0, Math.PI * 2); ctx.fill(); text(ctx, '✋', r.x + 22, r.y + 29, 13, '#fff', 'center'); }
    else { ctx.strokeStyle = '#8a6a45'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(r.x + 14, r.y + 36); ctx.lineTo(r.x + 28, r.y + 12); ctx.stroke(); ctx.fillStyle = '#b9c4cc'; ctx.beginPath(); ctx.moveTo(r.x + 28, r.y + 12); ctx.lineTo(r.x + 36, r.y + 20); ctx.lineTo(r.x + 30, r.y + 26); ctx.lineTo(r.x + 22, r.y + 18); ctx.closePath(); ctx.fill(); }
    text(ctx, tool.label, r.x + 42, r.y + 29, 12, '#3d2f1e', 'left', '700');
  }
  const sel = ui.selectedSeed;
  text(ctx, sel ? `Planting: ${CROPS[sel].name} (click a bed)` : 'Pick a seed packet to plant', TOOLBAR.x + 350, TOOLBAR.y + 32, 13, '#5a4632');
  const mr = muteRect();
  ctx.fillStyle = '#ffffff';
  rr(ctx, mr.x, mr.y, mr.w, mr.h, 8); ctx.fill();
  ctx.strokeStyle = '#e0d3b3'; ctx.lineWidth = 1.5; ctx.stroke();
  text(ctx, world.muted ? '🔇' : '🔊', mr.x + mr.w / 2, mr.y + 26, 16, '#3d2f1e', 'center');
  const er = endDayRect();
  ctx.fillStyle = '#1d7a2e';
  rr(ctx, er.x, er.y, er.w, er.h, 10); ctx.fill();
  text(ctx, 'End Day  →', er.x + er.w / 2, er.y + 32, 16, '#ffffff', 'center', '800');
  text(ctx, '(Space)', er.x + er.w / 2, er.y + 46, 10, 'rgba(255,255,255,0.8)', 'center');
  void t;
}

function drawTopbar(ctx, world) {
  const season = seasonOf(world.day);
  const grad = ctx.createLinearGradient(0, 0, 0, TOPBAR.h);
  grad.addColorStop(0, season.skyTop);
  grad.addColorStop(1, season.skyBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, TOPBAR.w, TOPBAR.h);
  text(ctx, '🌻 Sunny Patch', 16, 32, 26, '#3d2f1e', 'left', '800');
  text(ctx, 'a season garden', 16, 52, 12, '#5a4632');
  drawCalendar(ctx, world);
  const wx = 1010;
  text(ctx, WEATHER_LABEL[world.weather], wx, 30, 15, '#3d2f1e', 'left', '700');
  text(ctx, world.weather === 'rainy' ? '🌧 beds soaked' : world.weather === 'sunny' ? '☀️ soil dries fast' : '☁️ mild day', wx, 50, 11, '#5a4632');
  ctx.fillStyle = '#fff8e7';
  rr(ctx, 1140, 12, 124, 46, 12); ctx.fill();
  ctx.strokeStyle = '#d9c49a'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, '🪙', 1152, 42, 20, '#3d2f1e');
  text(ctx, `${world.coins}`, 1180, 43, 22, '#3d2f1e', 'left', '800');
}

function drawStatusStrip(ctx, world) {
  const y = 662;
  ctx.fillStyle = 'rgba(255,248,231,0.9)';
  rr(ctx, GARDEN.x, y, 838, 52, 12); ctx.fill();
  ctx.strokeStyle = '#d9c49a'; ctx.lineWidth = 1.5; ctx.stroke();
  const season = seasonOf(world.day);
  const tip = season.name === 'Winter'
    ? 'Winter: only hardy Carrots grow. Harvest what is ripe and plan for Spring!'
    : season.name === 'Autumn'
      ? 'Autumn: Pumpkins sell for 45 coins now — plant them while you can!'
      : season.name === 'Summer'
        ? 'Summer: Tomatoes and Sunflowers thrive. Keep the beds watered!'
        : 'Spring: everything grows. Radishes pay back in just 2 days.';
  text(ctx, tip, GARDEN.x + 16, y + 32, 14, '#5a4632');
}

function drawOverlay(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(30,25,15,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#fff8e7';
  rr(ctx, 340, 190, 600, 380, 20); ctx.fill();
  ctx.strokeStyle = accent; ctx.lineWidth = 4; ctx.stroke();
  text(ctx, title, 640, 260, 34, '#3d2f1e', 'center', '800');
  let y = 310;
  for (const line of lines) {
    text(ctx, line, 640, y, 16, '#5a4632', 'center');
    y += 30;
  }
  text(ctx, 'Click anywhere to play', 640, 530, 15, '#b3541e', 'center', '800');
}

export function draw(ctx, world, ui, t) {
  const season = seasonOf(world.day);
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, season.skyTop);
  grad.addColorStop(1, '#f3ead2');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawTopbar(ctx, world);
  drawShop(ctx, world, ui);
  drawPanel(ctx, world);
  for (let i = 0; i < 12; i += 1) drawPlot(ctx, world, i, t, ui.hoverPlot === i);
  drawStatusStrip(ctx, world);
  drawToolbar(ctx, world, ui, t);
  if (world.won && !ui.dismissedWin) {
    drawOverlay(ctx, '🎉 Harvest Festival!', [
      `You earned ${WIN_COINS} coins before the end of Autumn!`,
      `${world.sold} crops sold · ${world.earned} coins earned in all.`,
      'The village feasts on your pumpkins tonight.',
      'Keep playing — Year ' + (world.year + 1) + ' brings a fresh Spring.',
    ], '#e9a820');
  } else if (ui.showTitle) {
    drawOverlay(ctx, '🌻 Sunny Patch', [
      'A garden game in four seasons.',
      'Buy seeds, plant them in the beds,',
      'water them every day, harvest when ripe.',
      'Earn 200 coins before Autumn ends!',
    ], '#69b455');
  }
  // The watering can in hand follows the mouse.
  if (ui.tool === 'can' && ui.mouseInside && !ui.showTitle && !(world.won && !ui.dismissedWin)) {
    drawCan(ctx, ui.mouse.x, ui.mouse.y - 8, 1);
    if (ui.waterFx > 0) drawDrops(ctx, ui.mouse.x - 10, ui.mouse.y + 6, ui.waterFx);
  }
}
