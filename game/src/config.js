// Sunny Patch — configuration: crops, seasons, tools, economy.
// Every number here is a design choice of this game, not a copy of any other game.
export const VIEW = { width: 1280, height: 800 };

export const SEASONS = [
  { name: 'Spring', short: 'SPR', color: '#69b455', light: '#a8d88a', skyTop: '#8ec9ee', skyBot: '#e6f6d8', days: 7 },
  { name: 'Summer', short: 'SUM', color: '#e9a820', light: '#f7cf5e', skyTop: '#5fb2ec', skyBot: '#fdf3c0', days: 7 },
  { name: 'Autumn', short: 'AUT', color: '#d96a2b', light: '#eda06a', skyTop: '#e8a56b', skyBot: '#fbe3c2', days: 7 },
  { name: 'Winter', short: 'WIN', color: '#7fa8d0', light: '#bcd6ee', skyTop: '#a9bed6', skyBot: '#eef3f8', days: 7 },
];
export const DAYS_PER_SEASON = 7;
export const DAYS_PER_YEAR = 28;
export const WIN_COINS = 200;
export const WIN_DAY = 21; // end of Autumn

// A crop pays off on its own schedule: fast cheap radish vs slow valuable pumpkin.
// `days` is how many watered days it takes to mature. `seasons` lists where it thrives;
// outside them it grows at half speed, and in Winter only hardy crops grow at all.
export const CROPS = {
  radish:    { name: 'Radish',    cost: 2,  sell: 5,  days: 2, seasons: ['Spring', 'Summer', 'Autumn'],        leaf: '#3f9e4d', fruit: '#e2455a', shape: 'bulb',    blurb: 'Fast & cheap' },
  lettuce:   { name: 'Lettuce',   cost: 3,  sell: 8,  days: 3, seasons: ['Spring', 'Autumn'],                 leaf: '#57b25e', fruit: '#8fd07a', shape: 'leafy',   blurb: 'Crisp spring green' },
  carrot:    { name: 'Carrot',    cost: 4,  sell: 12, days: 4, seasons: ['Spring', 'Summer', 'Autumn', 'Winter'], leaf: '#2f8f46', fruit: '#f07f1f', shape: 'root',    blurb: 'Hardy all year', hardy: true },
  sunflower: { name: 'Sunflower', cost: 5,  sell: 14, days: 4, seasons: ['Spring', 'Summer'],                leaf: '#3f9e4d', fruit: '#f7c948', shape: 'flower',  blurb: 'Tall summer joy' },
  tomato:    { name: 'Tomato',    cost: 6,  sell: 20, days: 5, seasons: ['Summer', 'Spring'],                leaf: '#2f8f46', fruit: '#d9382b', shape: 'vine',    blurb: 'Summer favourite' },
  pumpkin:   { name: 'Pumpkin',   cost: 10, sell: 35, days: 7, seasons: ['Autumn', 'Summer'],                leaf: '#3f7d33', fruit: '#ef8f1f', shape: 'pumpkin', blurb: 'Autumn gold', bonusSeason: 'Autumn', bonusSell: 45 },
};
export const CROP_ORDER = ['radish', 'lettuce', 'carrot', 'sunflower', 'tomato', 'pumpkin'];

export const TOOLS = {
  CAN: 'can',
  HAND: 'hand',
  SHOVEL: 'shovel',
};
export const TOOL_NAMES = { can: 'Watering Can', hand: 'Harvest Hand', shovel: 'Shovel' };

// Garden geometry (logical 1280x800 canvas).
export const GARDEN = { x: 216, y: 84, cols: 4, rows: 3, plotW: 196, plotH: 178, gapX: 18, gapY: 16 };
export const SHOP = { x: 8, y: 84, w: 196, h: 628 };
export const PANEL = { x: 1072, y: 84, w: 200, h: 628 };
export const TOOLBAR = { x: 216, y: 726, w: 848, h: 66 };
export const TOPBAR = { x: 0, y: 0, w: 1280, h: 72 };

export const WEATHERS = ['sunny', 'cloudy', 'rainy'];
export const WEATHER_LABEL = { sunny: 'Sunny', cloudy: 'Cloudy', rainy: 'Rainy' };
