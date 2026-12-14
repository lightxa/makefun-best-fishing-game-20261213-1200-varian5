// Summit Current renderer: a bright mountain river at noon, drawn entirely on canvas.
// One frame carries the whole loop: angler, bent rod, line, fly, fish, log and shop strip.

import { BAITS, CATCHES_PER_SEASON, DAY_GOAL, LIES, TAGLINE, TITLE } from './config.js';
import { baitOf, hasGear, seasonOf, shopItems } from './world.js';
import { drawFish, drawFishShadow } from './fishArt.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
const WATER_Y = 432;

function panel(ctx, x, y, w, h, fill = 'rgba(10,38,48,0.82)') {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
}
function text(ctx, s, x, y, size = 20, color = '#ffffff', align = 'left', weight = '700') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

export function drawSkyAndPeaks(ctx, g) {
  const s = seasonOf(g);
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, s.sky); grad.addColorStop(1, '#eef9f4');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, VIEW_W, WATER_Y);
  // noon sun with a soft halo
  ctx.fillStyle = 'rgba(255,236,170,0.55)';
  ctx.beginPath(); ctx.arc(1120, 86, 62, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffdf6b';
  ctx.beginPath(); ctx.arc(1120, 86, 38, 0, Math.PI * 2); ctx.fill();
  // drifting clouds
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (const [cx, cy, sc] of [[240, 78, 1], [640, 56, 0.75], [900, 118, 0.6]]) {
    const x = ((cx + g.t * 6) % 1400) - 60;
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-36, 8, 24], [8, -14, 26]]) {
      ctx.beginPath(); ctx.arc(x + dx * sc, cy + dy * sc, r * sc, 0, Math.PI * 2); ctx.fill();
    }
  }
  // snow peaks
  const peaks = [[-40, 330, 300, 96], [230, 340, 560, 60], [520, 330, 820, 110], [800, 345, 1080, 70], [1040, 330, 1340, 120]];
  for (const [x0, y0, x1, top] of peaks) {
    const mid = (x0 + x1) / 2;
    ctx.fillStyle = '#7d9db3';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(mid, top); ctx.lineTo(x1, y0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = s.peak;
    ctx.beginPath();
    ctx.moveTo(mid - 58, top + 62); ctx.lineTo(mid, top); ctx.lineTo(mid + 58, top + 62);
    ctx.lineTo(mid + 26, top + 46); ctx.lineTo(mid, top + 66); ctx.lineTo(mid - 28, top + 44);
    ctx.closePath(); ctx.fill();
  }
  // forested foothills
  ctx.fillStyle = s.hill;
  ctx.beginPath(); ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= VIEW_W; x += 80) ctx.lineTo(x, 356 + Math.sin(x * 0.008 + 2) * 26);
  ctx.lineTo(VIEW_W, WATER_Y); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 46; i++) {
    const x = (i * 173) % VIEW_W;
    const y = 372 + ((i * 67) % 52);
    drawPine(ctx, x, y, 20 + (i % 4) * 6, s.pine);
  }
}

function drawPine(ctx, x, y, h, color) {
  ctx.fillStyle = '#5b4230'; ctx.fillRect(x - 2, y - 6, 4, 8);
  ctx.fillStyle = color;
  for (let i = 0; i < 3; i++) {
    const w = h * (0.62 - i * 0.15), ty = y - 4 - i * h * 0.30;
    ctx.beginPath(); ctx.moveTo(x - w / 2, ty); ctx.lineTo(x, ty - h * 0.42); ctx.lineTo(x + w / 2, ty); ctx.closePath(); ctx.fill();
  }
}

export function drawRiverAndLies(ctx, g) {
  const s = seasonOf(g);
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, VIEW_H);
  grad.addColorStop(0, s.water); grad.addColorStop(1, s.deep);
  ctx.fillStyle = grad; ctx.fillRect(0, WATER_Y, VIEW_W, VIEW_H - WATER_Y);
  // current streaks racing downstream, faster in spring runoff
  ctx.strokeStyle = s.foam; ctx.lineWidth = 3; ctx.globalAlpha = 0.5;
  for (let i = 0; i < 34; i++) {
    const speed = 60 * s.current;
    const x = ((i * 211 + g.t * speed * (1 + (i % 3) * 0.4)) % 1360) - 40;
    const y = WATER_Y + 18 + ((i * 53) % 230);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 26, y - 4, x + 56, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // the four named lies, labelled on the water
  const zones = [[286, 392, LIES[0]], [404, 644, LIES[1]], [664, 962, LIES[2]], [986, 1252, LIES[3]]];
  zones.forEach(([x0, x1, lie], i) => {
    const active = (g.phase === 'drift' || g.phase === 'bite' || g.phase === 'reel') && g.lie === i;
    ctx.fillStyle = active ? 'rgba(255,223,107,0.20)' : 'rgba(255,255,255,0.07)';
    ctx.beginPath(); ctx.roundRect(x0, WATER_Y + 96, x1 - x0, 128, 18); ctx.fill();
    if (active) { ctx.strokeStyle = '#ffdf6b'; ctx.lineWidth = 3; ctx.stroke(); }
    text(ctx, lie.name.toUpperCase(), (x0 + x1) / 2, WATER_Y + 118, 19, active ? '#ffdf6b' : 'rgba(255,255,255,0.85)', 'center');
  });
  // boulder splitting the current, grassy undercut bank on the right
  ctx.fillStyle = '#8b98a0';
  ctx.beginPath(); ctx.ellipse(520, WATER_Y + 66, 74, 40, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#aebac0';
  ctx.beginPath(); ctx.ellipse(498, WATER_Y + 44, 42, 22, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = s.foam; ctx.lineWidth = 4; ctx.globalAlpha = 0.8;
  ctx.beginPath(); ctx.ellipse(520, WATER_Y + 70, 94, 24, 0, 0.1, Math.PI - 0.1); ctx.stroke(); ctx.globalAlpha = 1;
  ctx.fillStyle = seasonOf(g).hill;
  ctx.beginPath(); ctx.moveTo(1020, WATER_Y + 30); ctx.quadraticCurveTo(1160, WATER_Y - 26, 1280, WATER_Y + 6);
  ctx.lineTo(1280, WATER_Y + 58); ctx.quadraticCurveTo(1140, WATER_Y + 44, 1020, WATER_Y + 30); ctx.fill();
  for (let i = 0; i < 22; i++) {
    const x = 1030 + i * 12, sway = Math.sin(g.t * 2 + i) * 3;
    ctx.strokeStyle = '#4e7a3a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, WATER_Y + 26); ctx.quadraticCurveTo(x + sway, WATER_Y - 6, x + sway * 2, WATER_Y - 22 - (i % 4) * 5); ctx.stroke();
  }
  // cruising fish shadows
  drawFishShadow(ctx, 300 + Math.sin(g.t * 0.4) * 40, WATER_Y + 150, 92, g.t);
  drawFishShadow(ctx, 820 + Math.cos(g.t * 0.3) * 56, WATER_Y + 196, 128, g.t + 2);
  drawFishShadow(ctx, 1120 + Math.sin(g.t * 0.5 + 4) * 34, WATER_Y + 140, 84, g.t + 5);
  // ripples and splash
  for (const r of g.ripples) {
    ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, r.a)})`; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(r.x * VIEW_W, r.y * VIEW_H, r.r, r.r * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#ffffff';
  for (const p of g.splash) { ctx.beginPath(); ctx.arc(p.x * VIEW_W, p.y * VIEW_H, 3, 0, Math.PI * 2); ctx.fill(); }
}

export function drawAnglerAndLine(ctx, g) {
  const flyX = g.fly.x * VIEW_W, flyY = g.fly.y * VIEW_H;
  const handX = 196, handY = 392;
  const bend = g.phase === 'reel' ? g.tension * 46 : g.phase === 'charge' ? g.charge * 30 : 8;
  const tipX = 318 - bend * 0.4, tipY = 252 + bend;
  // foreground rock and bank
  ctx.fillStyle = '#6f7d84';
  ctx.beginPath(); ctx.moveTo(0, VIEW_H); ctx.lineTo(0, 520); ctx.quadraticCurveTo(120, 452, 268, 500);
  ctx.quadraticCurveTo(330, 560, 300, VIEW_H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#93a3ab';
  ctx.beginPath(); ctx.ellipse(150, 500, 130, 34, -0.08, 0, Math.PI * 2); ctx.fill();
  drawPine(ctx, 52, 470, 92, seasonOf(g).pine);
  drawPine(ctx, 104, 486, 64, seasonOf(g).pine);
  // angler: waders, vest, cap, casting arm
  ctx.strokeStyle = '#2f4a3a'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(168, 452); ctx.lineTo(158, 502); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(182, 452); ctx.lineTo(198, 500); ctx.stroke();
  ctx.fillStyle = '#c65b33';
  ctx.beginPath(); ctx.roundRect(150, 372, 46, 86, 16); ctx.fill();
  ctx.fillStyle = '#8a6b3a';
  ctx.beginPath(); ctx.roundRect(146, 396, 54, 44, 10); ctx.fill();
  ctx.fillStyle = '#f0c297';
  ctx.beginPath(); ctx.arc(174, 348, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#256b45';
  ctx.beginPath(); ctx.arc(174, 340, 22, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(188, 334, 30, 7);
  ctx.strokeStyle = '#c65b33'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(190, 392); ctx.lineTo(handX, handY); ctx.stroke();
  // rod, bent under load
  ctx.strokeStyle = '#4a3520'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(handX - 14, handY + 16);
  ctx.quadraticCurveTo(268, 300 + bend * 0.4, tipX, tipY); ctx.stroke();
  // line to the fly, sagging when slack, bar tight when reeling
  if (!['aim', 'charge', 'shop', 'done'].includes(g.phase)) {
    const sag = g.phase === 'reel' ? 6 : 42;
    ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(tipX, tipY);
    ctx.quadraticCurveTo((tipX + flyX) / 2, Math.min(flyY, tipY) + sag + 60, flyX, flyY); ctx.stroke();
  }
  return { flyX, flyY, tipX, tipY };
}

export function drawFlyAndFish(ctx, g, flyX, flyY) {
  const bait = baitOf(g);
  if (g.phase === 'bite') {
    ctx.strokeStyle = '#ffdf6b'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(flyX, flyY, 44 + Math.sin(g.t * 18) * 6, 16, 0, 0, Math.PI * 2); ctx.stroke();
    text(ctx, 'BITE!', flyX, flyY - 64, 44, '#ffdf6b', 'center', '900');
  }
  if ((g.phase === 'reel' || g.phase === 'landed') && g.fish) {
    const leap = g.phase === 'reel' ? Math.max(0, Math.sin(g.t * 2.6)) * 54 : 26;
    drawFish(ctx, g.fish, flyX, flyY - 18 - leap, 118 + g.fishCm * 0.9, -0.35 + Math.sin(g.t * 7) * 0.16, -1);
    text(ctx, `${g.fish.name} · ${g.fishCm} cm`, flyX, flyY + 58, 23, '#ffffff', 'center', '900');
  } else if (!['aim', 'charge', 'shop', 'done'].includes(g.phase)) {
    // the fly itself, coloured by bait, with a wing flash
    ctx.fillStyle = bait.color;
    ctx.beginPath(); ctx.ellipse(flyX, flyY, 11, 6, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(flyX, flyY); ctx.lineTo(flyX - 10, flyY - 14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(flyX, flyY); ctx.lineTo(flyX + 8, flyY - 15); ctx.stroke();
    text(ctx, bait.name, flyX, flyY - 34, 17, '#ffffff', 'center');
  }
}

export function drawHud(ctx, g) {
  panel(ctx, 18, 16, 700, 64);
  text(ctx, TITLE, 38, 38, 30, '#ffdf6b', 'left', '900');
  text(ctx, TAGLINE, 38, 64, 16, '#cfe8ef');
  text(ctx, seasonOf(g).name, 452, 38, 23, '#ffffff', 'center', '900');
  text(ctx, `hatch: ${seasonOf(g).hatch}`, 452, 64, 15, '#cfe8ef', 'center');
  text(ctx, `🎣 ${g.catches}/${DAY_GOAL}`, 622, 38, 26, '#ffffff', 'center', '900');
  text(ctx, `${g.coins} coins`, 622, 64, 16, '#ffdf6b', 'center');
  // season progress pips
  for (let i = 0; i < CATCHES_PER_SEASON; i++) {
    ctx.fillStyle = i < g.seasonCatches ? '#ffdf6b' : 'rgba(255,255,255,0.3)';
    ctx.beginPath(); ctx.arc(510 + i * 20, 64, 6, 0, Math.PI * 2); ctx.fill();
  }
  drawCatchLog(ctx, g);
  drawBaitBar(ctx, g);
  // message ribbon
  panel(ctx, 18, VIEW_H - 58, 900, 44, 'rgba(10,38,48,0.88)');
  text(ctx, g.message, 36, VIEW_H - 36, 19, '#ffffff');
  if (g.bannerT > 0 && g.banner) {
    panel(ctx, 170, 100, 620, 54, 'rgba(37,107,69,0.92)');
    text(ctx, `✓ ${g.banner}`, 480, 127, 25, '#ffffff', 'center', '900');
  }
  if (g.phase === 'charge' || g.phase === 'aim') drawCastMeter(ctx, g);
  if (g.phase === 'reel') drawTensionMeter(ctx, g);
  if (g.phase === 'shop') drawShop(ctx, g);
  if (g.phase === 'done') drawDayEnd(ctx, g);
}

function drawCatchLog(ctx, g) {
  panel(ctx, 946, 16, 316, 248);
  text(ctx, 'CATCH LOG', 966, 42, 21, '#ffdf6b', 'left', '900');
  text(ctx, `best ${g.bestCm} cm`, 1242, 42, 16, '#cfe8ef', 'right');
  if (g.log.length === 0) text(ctx, 'No fish yet. The river is waiting.', 966, 84, 17, '#cfe8ef');
  g.log.slice(0, 5).forEach((row, i) => {
    const y = 80 + i * 36;
    text(ctx, row.name, 966, y, 17, '#ffffff');
    text(ctx, `${row.cm} cm`, 1188, y, 17, '#cfe8ef', 'right');
    text(ctx, `+${row.coins}`, 1242, y, 18, '#ffdf6b', 'right', '900');
  });
  text(ctx, 'B — bait & gear shop', 966, 244, 17, '#ffdf6b');
}

function drawBaitBar(ctx, g) {
  panel(ctx, 946, VIEW_H - 58, 316, 44, 'rgba(10,38,48,0.88)');
  BAITS.forEach((bait, i) => {
    const x = 962 + i * 78;
    const owned = g.ownedBaits.includes(bait.id);
    const active = g.baitIndex === i;
    ctx.fillStyle = active ? '#ffdf6b' : owned ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.06)';
    ctx.beginPath(); ctx.roundRect(x, VIEW_H - 50, 68, 28, 8); ctx.fill();
    text(ctx, owned ? `${bait.key} ${['Mayfly', 'Caddis', 'Stone', 'Hopper'][i]}` : `🔒 ${bait.price}`, x + 34, VIEW_H - 36, 14,
      active ? '#17301f' : '#ffffff', 'center', '900');
  });
}

function drawCastMeter(ctx, g) {
  panel(ctx, 330, 256, 620, 92);
  text(ctx, g.phase === 'charge' ? 'CAST TIMING — release in the green!' : 'Hold SPACE, release in the green · A/D aim the seam',
    640, 282, 21, '#ffffff', 'center', '900');
  const x0 = 370, w = 540, y = 318;
  ctx.fillStyle = '#274b5c'; ctx.beginPath(); ctx.roundRect(x0, y, w, 20, 10); ctx.fill();
  const sweet = hasGear(g, 'rod2') ? 0.16 : 0.11;
  ctx.fillStyle = '#57c785';
  ctx.fillRect(x0 + (0.68 - sweet) * w, y, sweet * 2 * w, 20);
  ctx.fillStyle = '#ffdf6b';
  ctx.fillRect(x0 + 0.68 * w - 3, y - 4, 6, 28);
  text(ctx, 'RIFFLE', x0 + 60, y + 36, 14, '#cfe8ef', 'center');
  text(ctx, 'EDDY', x0 + 250, y + 36, 14, '#cfe8ef', 'center');
  text(ctx, 'DEEP POOL', x0 + 430, y + 36, 14, '#cfe8ef', 'center');
  if (g.phase === 'charge') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(x0 + g.charge * w, y + 10, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c64545';
    ctx.beginPath(); ctx.arc(x0 + g.charge * w, y + 10, 7, 0, Math.PI * 2); ctx.fill();
  }
  // aim marker over the water
  ctx.strokeStyle = '#ffdf6b'; ctx.lineWidth = 3;
  const ax = 260 + g.aim * 900;
  ctx.beginPath(); ctx.moveTo(ax, WATER_Y + 30); ctx.lineTo(ax, WATER_Y + 78); ctx.stroke();
  text(ctx, 'aim', ax, WATER_Y + 16, 15, '#ffdf6b', 'center', '900');
}

function drawTensionMeter(ctx, g) {
  panel(ctx, 330, 248, 620, 100);
  text(ctx, `REELING — ${g.fish.name} · hold SPACE, ease off in the red`, 640, 274, 21, '#ffffff', 'center', '900');
  const x0 = 370, w = 540, y = 300;
  ctx.fillStyle = '#274b5c'; ctx.beginPath(); ctx.roundRect(x0, y, w, 22, 11); ctx.fill();
  ctx.fillStyle = '#57c785'; ctx.fillRect(x0, y, w * 0.62, 22);
  ctx.fillStyle = '#e9b44c'; ctx.fillRect(x0 + w * 0.62, y, w * 0.22, 22);
  ctx.fillStyle = '#c64545'; ctx.fillRect(x0 + w * 0.84, y, w * 0.16, 22);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x0 + Math.min(1, g.tension) * w, y + 11, 14, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'LINE TENSION', x0, y + 42, 14, '#cfe8ef');
  text(ctx, `distance ${Math.max(0, Math.round(g.distance * 18))} m`, x0 + w, y + 42, 16, '#ffffff', 'right', '900');
}

function drawShop(ctx, g) {
  ctx.fillStyle = 'rgba(6,26,34,0.55)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 290, 120, 700, 470, 'rgba(12,44,56,0.96)');
  text(ctx, '🏪 RIVERSIDE BAIT & GEAR SHOP', 640, 162, 30, '#ffdf6b', 'center', '900');
  text(ctx, `${g.coins} coins · ${g.catches} fish today · best ${g.bestCm} cm`, 640, 198, 19, '#cfe8ef', 'center');
  const items = shopItems(g);
  if (items.length === 0) text(ctx, 'Sold out — you own everything on the shelf.', 640, 300, 22, '#ffffff', 'center');
  items.forEach((item, i) => {
    const y = 242 + i * 52;
    const selected = g.shopCursor === i;
    ctx.fillStyle = selected ? 'rgba(255,223,107,0.22)' : 'rgba(255,255,255,0.07)';
    ctx.beginPath(); ctx.roundRect(330, y - 24, 620, 48, 10); ctx.fill();
    if (selected) { ctx.strokeStyle = '#ffdf6b'; ctx.lineWidth = 2.5; ctx.stroke(); }
    text(ctx, item.name, 356, y - 6, 21, '#ffffff', 'left', '900');
    text(ctx, item.blurb, 356, y + 15, 15, '#cfe8ef');
    text(ctx, `${item.price} coins`, 924, y, 20, g.coins >= item.price ? '#ffdf6b' : '#e88a7a', 'right', '900');
  });
  text(ctx, '↑↓ choose · ENTER buy · B back to the river', 640, 568, 18, '#ffffff', 'center');
}

function drawDayEnd(ctx, g) {
  ctx.fillStyle = 'rgba(6,26,34,0.45)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 330, 190, 620, 320, 'rgba(12,44,56,0.96)');
  text(ctx, '🏆 FOUR SEASONS, ONE RIVER', 640, 246, 32, '#ffdf6b', 'center', '900');
  text(ctx, `${g.catches} fish caught · best ${g.bestCm} cm · ${g.coins} coins`, 640, 300, 23, '#ffffff', 'center');
  text(ctx, `${g.escaped} got away. The mountain keeps its secrets.`, 640, 342, 19, '#cfe8ef', 'center');
  g.log.slice(0, 3).forEach((row, i) =>
    text(ctx, `${row.name} — ${row.cm} cm — ${row.season}`, 640, 392 + i * 32, 19, '#ffffff', 'center'));
  text(ctx, 'Press R to fish the year again', 640, 478, 19, '#ffdf6b', 'center', '900');
}

export function renderGame(ctx, g) {
  drawSkyAndPeaks(ctx, g);
  drawRiverAndLies(ctx, g);
  const { flyX, flyY } = drawAnglerAndLine(ctx, g);
  drawFlyAndFish(ctx, g, flyX, flyY);
  drawHud(ctx, g);
}
