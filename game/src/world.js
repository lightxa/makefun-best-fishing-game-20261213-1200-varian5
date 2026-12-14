// Summit Current world: the cast, drift, bite, hook and reel loop, plus shop and seasons.
// Deterministic seeded randomness keeps screenshot scenes and playtests reproducible.

import { BAITS, CATCHES_PER_SEASON, DAY_GOAL, GEAR, LIES, SEASONS, SPECIES } from './config.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function newGame(seed = 7) {
  return {
    rng: makeRng(seed), t: 0, phase: 'aim', // aim charge cast drift bite reel landed shop done
    season: 0, catches: 0, coins: 36, seasonCatches: 0, bestCm: 0,
    baitIndex: 0, ownedBaits: ['mayfly'], ownedGear: [],
    aim: 0.55, charge: 0, chargeDir: 1, castQuality: '', lie: 1,
    fly: { x: 0.3, y: 0.62, vx: 0, vy: 0 }, driftT: 0, biteAt: 2.4, biteWindow: 0,
    fish: null, fishCm: 0, tension: 0.35, distance: 1, stamina: 1, surge: 0, surgeAt: 1.2,
    log: [], message: 'Hold SPACE to charge the cast. Release in the green.',
    splash: [], ripples: [], banner: '', bannerT: 0, shopCursor: 0, escaped: 0,
  };
}

export const seasonOf = (g) => SEASONS[g.season];
export const baitOf = (g) => BAITS[g.baitIndex];
export const hasGear = (g, id) => g.ownedGear.includes(id);

// Which lie a cast of this power and aim lands in: power sets distance, aim sets the seam.
export function lieForCast(power, aim) {
  if (power < 0.34) return 0;              // short cast stays in the riffle
  if (aim > 0.78 && power > 0.55) return 3; // long and tight to the far bank
  if (power > 0.72) return 2;               // full cast reaches the deep pool
  return 1;                                  // the soft eddy behind the boulder
}

// Score a species for this exact presentation: right bait, right lie, right season.
export function speciesWeight(g, sp) {
  let w = 1;
  if (sp.bait === baitOf(g).id) w += 3.2;
  if (sp.lie === g.lie) w += 2.4;
  if (sp.season === g.season) w += 2.2;
  if (sp.season === -1) w += 0.6;
  if (baitOf(g).name.startsWith(seasonOf(g).hatch.split(' ')[0])) w += 0.8;
  return w;
}

export function pickFish(g) {
  const weights = SPECIES.map((sp) => speciesWeight(g, sp));
  let roll = g.rng() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

export function startCharge(g) {
  if (g.phase !== 'aim') return;
  g.phase = 'charge'; g.charge = 0; g.chargeDir = 1;
  g.message = 'Release in the green sweet spot!';
}

export function releaseCast(g) {
  if (g.phase !== 'charge') return;
  const sweet = hasGear(g, 'rod2') ? 0.16 : 0.11;
  const err = Math.abs(g.charge - 0.68);
  g.castQuality = err <= sweet ? 'PERFECT CAST' : err <= sweet * 2.2 ? 'Good cast' : g.charge < 0.4 ? 'Short cast' : 'Overpowered';
  g.lie = lieForCast(g.charge, g.aim);
  g.phase = 'cast';
  g.fly = { x: 0.24, y: 0.55, vx: 0.18 + g.charge * 0.35, vy: -0.55 - g.charge * 0.3 };
  g.message = `${g.castQuality} — the fly is heading for the ${LIES[g.lie].name}.`;
}

function landFly(g) {
  g.phase = 'drift'; g.driftT = 0;
  const match = speciesWeight(g, pickFishPreview(g));
  g.biteAt = Math.max(1.1, 3.6 - match * 0.32 - (g.castQuality === 'PERFECT CAST' ? 0.7 : 0));
  g.fish = pickFish(g);
  g.message = `Drifting the ${LIES[g.lie].name} (${LIES[g.lie].hint}). Watch the fly…`;
  addRipple(g, g.fly.x, g.fly.y, 26);
}

// A stable preview so bite timing reflects the presentation without consuming the fish roll twice.
function pickFishPreview(g) {
  let best = SPECIES[0], bestW = -1;
  for (const sp of SPECIES) { const w = speciesWeight(g, sp); if (w > bestW) { bestW = w; best = sp; } }
  return best;
}

export function addRipple(g, x, y, r) { g.ripples.push({ x, y, r: 4, max: r, a: 0.8 }); }
export function addSplash(g, x, y, n = 14) {
  for (let i = 0; i < n; i++) g.splash.push({ x, y, vx: (g.rng() - 0.5) * 0.35, vy: -0.25 - g.rng() * 0.4, life: 0.7 });
}

export function strike(g) {
  if (g.phase === 'bite') {
    g.phase = 'reel'; g.tension = 0.45; g.distance = 1; g.stamina = 1; g.surgeAt = 0.9;
    const sp = g.fish;
    g.fishCm = Math.round(sp.size[0] + g.rng() * (sp.size[1] - sp.size[0]));
    g.message = `HOOKED! A ${sp.name} runs for the current. Hold to reel, ease off in the red.`;
    addSplash(g, g.fly.x, g.fly.y, 22);
  } else if (g.phase === 'drift') {
    g.message = 'Too soon — you lifted the fly off the water. Cast again.';
    g.phase = 'aim';
  }
}

function landFish(g) {
  const sp = g.fish;
  const pay = Math.round(sp.value * (g.fishCm / sp.size[1]) * (hasGear(g, 'vest') ? 1.5 : 1)) + 6;
  g.catches += 1; g.seasonCatches += 1; g.coins += pay;
  g.bestCm = Math.max(g.bestCm, g.fishCm);
  g.log.unshift({ name: sp.name, cm: g.fishCm, coins: pay, season: seasonOf(g).name, bait: baitOf(g).name });
  g.log = g.log.slice(0, 6);
  g.phase = 'landed'; g.banner = `${sp.name} · ${g.fishCm} cm · +${pay} coins`;
  g.bannerT = 3.2;
  g.message = `Catch ${g.catches} counted. Press B for the bait shop, SPACE to cast again.`;
  if (g.seasonCatches >= CATCHES_PER_SEASON && g.catches < DAY_GOAL) {
    g.season = (g.season + 1) % SEASONS.length; g.seasonCatches = 0;
    g.banner += `  →  ${seasonOf(g).name}`;
    g.message = `${seasonOf(g).name}: ${seasonOf(g).note} Hatch: ${seasonOf(g).hatch}.`;
  }
  if (g.catches >= DAY_GOAL) { g.phase = 'done'; g.message = 'Sixteen fish, four seasons, one river. The day is yours.'; }
}

function loseFish(g, why) {
  g.escaped += 1; g.phase = 'aim'; g.fish = null;
  g.message = why;
}

export function chooseBait(g, index) {
  const bait = BAITS[index];
  if (!bait) return;
  if (!g.ownedBaits.includes(bait.id)) {
    g.message = `${bait.name} is in the shop (B) for ${bait.price} coins.`;
    return;
  }
  g.baitIndex = index;
  g.message = `${bait.name} tied on. ${bait.blurb}`;
}

export function shopItems(g) {
  const baits = BAITS.filter((b) => !g.ownedBaits.includes(b.id))
    .map((b) => ({ kind: 'bait', id: b.id, name: b.name, price: b.price, blurb: b.blurb }));
  const gear = GEAR.filter((x) => !g.ownedGear.includes(x.id))
    .map((x) => ({ kind: 'gear', id: x.id, name: x.name, price: x.price, blurb: x.blurb }));
  return [...baits, ...gear];
}

export function buyItem(g, item) {
  if (!item || g.coins < item.price) { g.message = 'Not enough coins yet — the river pays for patience.'; return false; }
  g.coins -= item.price;
  if (item.kind === 'bait') { g.ownedBaits.push(item.id); g.baitIndex = BAITS.findIndex((b) => b.id === item.id); }
  else g.ownedGear.push(item.id);
  g.message = `Bought ${item.name}. ${item.blurb}`;
  return true;
}

export function updateWorld(g, dt, input) {
  g.t += dt;
  if (g.bannerT > 0) g.bannerT -= dt;
  for (const r of g.ripples) { r.r += dt * 34; r.a -= dt * 0.9; }
  g.ripples = g.ripples.filter((r) => r.a > 0);
  for (const p of g.splash) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += dt * 1.4; p.life -= dt; }
  g.splash = g.splash.filter((p) => p.life > 0);

  if (g.phase === 'aim' || g.phase === 'charge') {
    if (input.left) g.aim = Math.max(0.1, g.aim - dt * 0.7);
    if (input.right) g.aim = Math.min(0.95, g.aim + dt * 0.7);
  }
  if (g.phase === 'charge') {
    g.charge += g.chargeDir * dt * 1.15;
    if (g.charge >= 1) { g.charge = 1; g.chargeDir = -1; }
    if (g.charge <= 0) { g.charge = 0; g.chargeDir = 1; }
  }
  if (g.phase === 'cast') {
    g.fly.x += g.fly.vx * dt; g.fly.y += g.fly.vy * dt; g.fly.vy += dt * 2.2;
    const waterY = 0.60 + baitOf(g).depth * 0.16;
    if (g.fly.vy > 0 && g.fly.y >= waterY) { g.fly.y = waterY; landFly(g); }
  }
  if (g.phase === 'drift') {
    g.driftT += dt;
    const speed = 0.028 * LIES[g.lie].drift * seasonOf(g).current;
    g.fly.x += speed * dt;
    g.fly.y += Math.sin(g.t * 3 + g.fly.x * 20) * dt * 0.006;
    if (g.rng() < dt * 2.2) addRipple(g, g.fly.x, g.fly.y, 18);
    if (g.driftT >= g.biteAt) {
      g.phase = 'bite'; g.biteWindow = 0.85;
      g.message = 'BITE! Press SPACE now to strike!';
      addSplash(g, g.fly.x, g.fly.y, 18); addRipple(g, g.fly.x, g.fly.y, 44);
    } else if (g.fly.x > 0.93) {
      g.phase = 'aim'; g.message = 'The drift ended past the pool. Cast again, a touch softer.';
    }
  }
  if (g.phase === 'bite') {
    g.biteWindow -= dt;
    if (g.biteWindow <= 0) loseFish(g, 'The fish felt the hook and spat the fly. Watch for the ring.');
  }
  if (g.phase === 'reel') {
    const sp = g.fish;
    g.surgeAt -= dt;
    if (g.surgeAt <= 0) { g.surge = 0.7 + g.rng() * 0.7; g.surgeAt = 1.1 + g.rng() * 1.3; addSplash(g, g.fly.x, g.fly.y, 10); }
    g.surge = Math.max(0, g.surge - dt * 1.4);
    const redAt = hasGear(g, 'line2') ? 0.92 : 0.84;
    if (input.reel) {
      g.tension += dt * (0.42 + g.surge * 0.35) * sp.fight;
      const tire = hasGear(g, 'net') && g.distance < 0.35 ? 1.25 : 1;
      if (g.tension < redAt) { g.distance -= dt * 0.16 * tire; g.stamina -= dt * 0.11 * tire; }
    } else {
      g.tension -= dt * 0.55;
      g.distance += dt * (0.03 + g.surge * 0.08);
      g.stamina -= dt * 0.02;
    }
    g.tension = Math.max(0.05, Math.min(1.05, g.tension));
    g.fly.x += Math.sin(g.t * 2.4) * dt * 0.05 * (1 + g.surge);
    g.fly.y = 0.60 + baitOf(g).depth * 0.10 + Math.sin(g.t * 5) * 0.012;
    if (g.tension >= 1) loseFish(g, 'SNAP! The line parted in the red. Ease off when the fish surges.');
    else if (g.distance <= 0.04 || g.stamina <= 0) landFish(g);
    else if (g.distance > 1.25) loseFish(g, 'The fish reached the fast water and shook free.');
  }
}
