// Summit Current catalogue: 12 named mountain fish, 4 baits, 4 seasons, 4 river lies.
// Every species names the bait, lie and season it favours, so reading the water matters.

export const TITLE = 'Summit Current';
export const TAGLINE = '12 trout · 4 seasons · 1 mountain river';

export const SEASONS = [
  { name: 'Spring Runoff', sky: '#bfe6f5', peak: '#eef7fb', hill: '#5d9c6e', pine: '#2c6e4f',
    water: '#2e8fa3', deep: '#17647e', foam: '#eafcff', current: 1.35, hatch: 'Mayfly', note: 'Fast snowmelt. Fish hug the soft eddy.' },
  { name: 'Summer Hatch', sky: '#a8dcf2', peak: '#f4fbfc', hill: '#6fae5f', pine: '#256b45',
    water: '#35a3b5', deep: '#1b728c', foam: '#f2feff', current: 1.0, hatch: 'Hopper', note: 'Warm noon. Hoppers fall off the grass bank.' },
  { name: 'Autumn Gold', sky: '#cfe8ef', peak: '#fdf6e8', hill: '#b98a3e', pine: '#3f6b3a',
    water: '#2b8a9c', deep: '#155e78', foam: '#fff6df', current: 0.85, hatch: 'Caddis', note: 'Low clear water. Big browns leave the undercut.' },
  { name: 'Winter Sun', sky: '#d7ecf7', peak: '#ffffff', hill: '#dfe9e4', pine: '#2a5a4c',
    water: '#3d93ad', deep: '#1d6a88', foam: '#ffffff', current: 0.65, hatch: 'Stonefly Nymph', note: 'Bright cold noon. Nymphs drift deep and slow.' },
];

export const BAITS = [
  { id: 'mayfly', name: 'Mayfly Dun', key: '1', price: 0, depth: 0.15, color: '#f5d76e', blurb: 'Floats high. Spring trout rise to it.' },
  { id: 'caddis', name: 'Caddis Pupa', key: '2', price: 18, depth: 0.45, color: '#c98d4b', blurb: 'Swims mid water. Autumn favourite.' },
  { id: 'stonefly', name: 'Stonefly Nymph', key: '3', price: 30, depth: 0.85, color: '#5b4a3a', blurb: 'Sinks to the stones. Winter and deep pools.' },
  { id: 'hopper', name: 'Meadow Hopper', key: '4', price: 24, depth: 0.1, color: '#7fae3f', blurb: 'Lands with a plop by the grass bank.' },
];

// lie: 0 riffle, 1 eddy, 2 deep pool, 3 undercut bank. season: index or -1 for any.
export const SPECIES = [
  { name: 'Rainbow Trout', latin: 'Oncorhynchus mykiss', body: '#7fb069', flank: '#e88ca0', spots: '#33523a', band: '#e56b8c', size: [24, 46], value: 14, bait: 'mayfly', lie: 0, season: 0, fight: 0.8 },
  { name: 'Brown Trout', latin: 'Salmo trutta', body: '#a67c44', flank: '#d9b36c', spots: '#4a2f18', band: '#8a5a2b', size: [30, 62], value: 22, bait: 'caddis', lie: 3, season: 2, fight: 1.1 },
  { name: 'Brook Char', latin: 'Salvelinus fontinalis', body: '#4e7a5a', flank: '#e08a4c', spots: '#f2e3b3', band: '#c65b33', size: [20, 38], value: 16, bait: 'stonefly', lie: 1, season: 3, fight: 0.7 },
  { name: 'Cutthroat Trout', latin: 'Oncorhynchus clarkii', body: '#8aa86b', flank: '#e9c46a', spots: '#3d4a2a', band: '#d64545', size: [26, 50], value: 20, bait: 'hopper', lie: 0, season: 1, fight: 0.95 },
  { name: 'Golden Trout', latin: 'Oncorhynchus aguabonita', body: '#e9b44c', flank: '#f6d365', spots: '#7a4a12', band: '#d64545', size: [22, 40], value: 45, bait: 'mayfly', lie: 1, season: 1, fight: 1.0 },
  { name: 'Arctic Grayling', latin: 'Thymallus arcticus', body: '#7d9bb3', flank: '#b8d4e8', spots: '#2e4a63', band: '#5b8ab0', size: [28, 48], value: 26, bait: 'caddis', lie: 0, season: 0, fight: 0.9 },
  { name: 'Mountain Whitefish', latin: 'Prosopium williamsoni', body: '#b9c4c9', flank: '#e6edef', spots: '#7d8b91', band: '#9fb3ba', size: [26, 44], value: 12, bait: 'stonefly', lie: 2, season: -1, fight: 0.6 },
  { name: 'Bull Trout', latin: 'Salvelinus confluentus', body: '#5f7a68', flank: '#c9d6c0', spots: '#f0e6c8', band: '#46685a', size: [44, 82], value: 55, bait: 'stonefly', lie: 2, season: 2, fight: 1.5 },
  { name: 'Kokanee Salmon', latin: 'Oncorhynchus nerka', body: '#c94f4f', flank: '#e88a7a', spots: '#6e2a2a', band: '#8fbf6f', size: [30, 52], value: 32, bait: 'caddis', lie: 2, season: 2, fight: 1.2 },
  { name: 'Dolly Varden', latin: 'Salvelinus malma', body: '#6b8f71', flank: '#d9e6c8', spots: '#f5d0a9', band: '#e08a4c', size: [32, 58], value: 30, bait: 'hopper', lie: 3, season: 1, fight: 1.15 },
  { name: 'Arctic Char', latin: 'Salvelinus alpinus', body: '#546e7a', flank: '#e8a37c', spots: '#f2e3b3', band: '#c65b33', size: [34, 64], value: 38, bait: 'stonefly', lie: 2, season: 3, fight: 1.3 },
  { name: 'Marble Trout', latin: 'Salmo marmoratus', body: '#9aa578', flank: '#e3e0b8', spots: '#4a5230', band: '#6b7a45', size: [40, 76], value: 60, bait: 'mayfly', lie: 3, season: 0, fight: 1.45 },
];

export const LIES = [
  { name: 'Riffle', hint: 'fast, shallow, rising fish', drift: 1.5 },
  { name: 'Soft Eddy', hint: 'slow seam behind the boulder', drift: 0.45 },
  { name: 'Deep Pool', hint: 'big fish, nymphs sink here', drift: 0.7 },
  { name: 'Undercut Bank', hint: 'shade and roots, wary browns', drift: 0.55 },
];

export const GEAR = [
  { id: 'rod2', name: 'Split Cane Rod', price: 60, blurb: 'Wider cast sweet spot, softer landings.' },
  { id: 'line2', name: 'Braided Line', price: 45, blurb: 'Tension red zone shrinks when reeling.' },
  { id: 'net', name: 'Landing Net', price: 40, blurb: 'Fish tire 25% faster near the bank.' },
  { id: 'vest', name: 'Guide Vest', price: 80, blurb: 'Every catch pays 50% more coins.' },
];

export const CATCHES_PER_SEASON = 4;
export const DAY_GOAL = 16;
