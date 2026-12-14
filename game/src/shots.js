// Summit Current screenshot scenes: ?shot=cover|cast|bite|shop freezes a real game state.
// The cover carries the whole loop in one frame: river, line, leaping fish, log and shop strip.

import { SPECIES } from './config.js';
import { newGame } from './world.js';

function midDayLog() {
  return [
    { name: 'Golden Trout', cm: 38, coins: 48, season: 'Summer Hatch', bait: 'Mayfly Dun' },
    { name: 'Cutthroat Trout', cm: 44, coins: 21, season: 'Summer Hatch', bait: 'Meadow Hopper' },
    { name: 'Rainbow Trout', cm: 41, coins: 15, season: 'Spring Runoff', bait: 'Mayfly Dun' },
    { name: 'Arctic Grayling', cm: 45, coins: 27, season: 'Spring Runoff', bait: 'Caddis Pupa' },
    { name: 'Brook Char', cm: 33, coins: 14, season: 'Spring Runoff', bait: 'Stonefly Nymph' },
  ];
}

export function shotScene(name) {
  const g = newGame(11);
  g.t = 6.4;
  if (name === 'cast') {
    g.phase = 'charge'; g.charge = 0.62; g.aim = 0.62; g.season = 0;
    g.catches = 2; g.coins = 54; g.bestCm = 41; g.seasonCatches = 2;
    g.log = midDayLog().slice(2);
    g.message = 'Release in the green — the eddy seam holds the big rainbows.';
    return g;
  }
  if (name === 'bite') {
    g.phase = 'bite'; g.season = 2; g.lie = 3; g.baitIndex = 1;
    g.ownedBaits = ['mayfly', 'caddis', 'hopper'];
    g.fly = { x: 0.82, y: 0.665, vx: 0, vy: 0 };
    g.fish = SPECIES[1]; g.catches = 9; g.coins = 132; g.bestCm = 45; g.seasonCatches = 1;
    g.log = midDayLog();
    g.message = 'BITE! A brown trout took the Caddis Pupa under the bank. SPACE to strike!';
    return g;
  }
  if (name === 'shop') {
    g.phase = 'shop'; g.season = 2; g.shopCursor = 1;
    g.ownedBaits = ['mayfly', 'caddis'];
    g.catches = 11; g.coins = 148; g.bestCm = 58; g.seasonCatches = 3;
    g.log = [
      { name: 'Brown Trout', cm: 58, coins: 28, season: 'Autumn Gold', bait: 'Caddis Pupa' },
      { name: 'Bull Trout', cm: 71, coins: 54, season: 'Autumn Gold', bait: 'Stonefly Nymph' },
      ...midDayLog().slice(0, 3),
    ];
    g.message = 'The day so far: 11 fish. Spend it before Winter Sun.';
    return g;
  }
  // cover: reeling a leaping golden trout in summer, log and bait bar in frame
  g.phase = 'reel'; g.season = 1; g.lie = 1; g.baitIndex = 0;
  g.ownedBaits = ['mayfly', 'caddis', 'hopper'];
  g.fly = { x: 0.58, y: 0.645, vx: 0, vy: 0 };
  g.fish = SPECIES[4]; g.fishCm = 38; g.tension = 0.58; g.distance = 0.42; g.stamina = 0.5;
  g.catches = 7; g.coins = 126; g.bestCm = 45; g.seasonCatches = 3;
  g.log = midDayLog();
  g.banner = 'Golden Trout on the Mayfly Dun!';
  g.bannerT = 3;
  g.message = 'HOOKED! Hold SPACE to reel, ease off when tension hits the red.';
  return g;
}
